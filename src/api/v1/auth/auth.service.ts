import { User } from "../../../db/models";
import { Request } from "express";
import jwt from "jsonwebtoken";
import config from "../../../config/global.constants";
const { JWT_FORGOT_PASSWORD_TIME, EMAIL_S3_TEMPLATE, FRONTEND_URL } = config;
import { sendEmailWithCsv } from "../../../utils/apiUtils";
import moment from "moment";
import { generateHash } from "../../../utils/encryptionUtils";
import { forgotPasswordEmail } from "../../../views/emailTemplates/auth/forgotPassword";
export const forgotPassword = async (req: Request) => {
    try {
        const { username } = req.body;
        const user = await User.findByPk(username);
        if (!user) {
            return { code: 0, message: 'User not found.' };
        }
        const forgotToken = jwt.sign({ username: user.username }, process.env.TOKEN_SECRET_KEY, { expiresIn: JWT_FORGOT_PASSWORD_TIME });

        const forgotTokenValidTill = moment().add(JWT_FORGOT_PASSWORD_TIME, 'hours').toDate();
        User.update({ forgotTokenValidTill, forgotToken }, { where: { id: user.id } });
        const url = `${process.env.FRONTEND_URL || FRONTEND_URL}account/reset-password?token=${forgotToken}`;
        const emailSubject = 'Reset Your Password';
        sendEmailWithCsv(user.email, emailSubject, forgotPasswordEmail({ firstName: user.firstName, forgotUrl: url }, {
            'prince_logo': `${EMAIL_S3_TEMPLATE}/prince-logo.png`,
            'et_banner': `${EMAIL_S3_TEMPLATE}/et-banner.jpg`,
            'check_circle': `${EMAIL_S3_TEMPLATE}/check_circle.jpg`
        }));
        return { code: 1, message: 'Password reset link sent to your email.' };
    } catch (error) {
        throw error;
    }
}

export const resetPassword = async (req: Request) => {
    try {
        const { token, password } = req.body;
        const jwtData: any = jwt.verify(token, process.env.TOKEN_SECRET_KEY);
        const user = await User.findByPk(jwtData?.username);
        if (!user) {
            return { code: 0, message: 'User not found.' };
        }
        if (user.forgotToken !== token) {
            return { code: 0, message: 'Invalid or expired token.' };
        }
        if (user.forgotTokenValidTill > new Date()) {
            return { code: 0, message: 'Token expired please try forgot password.' };
        }

        const hash = await generateHash(password, 10);
        User.update({ password: hash, forgotToken: null, forgotTokenValidTill: null }, { where: { id: user.id } });
        return { code: 1, message: 'Password reset successfully, Please login with new password' };
    } catch (error) {
        throw error;
    }
}