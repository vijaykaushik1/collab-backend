import httpStatusCodes from "http-status-codes";
import apiResponse from "../../../utils/apiResponse";
import userService, { loginUser } from "../services/user.service";
import { generateCookie } from "../../../utils/encryptionUtils";
import IController from "../../../middlewares/currentUserHandler";
import { User } from "../../../db/models";
import { sanitizeUser } from "../../../utils/apiUtils";
import logger from '../../../logging/log';
import config from '../../../config/global.constants';
const { DEFAULT_INDEX_PREFIX } = config;
import { forgotPassword, resetPassword } from "./auth.service";

const login: IController = async (req, res) => {
  try {
    const user = await loginUser(req.body.username, req.body.password);
    // console.log([user]);
    const { code, message, data } = user;
    if (code === 1 && data) {
      const cookie = await generateUserCookie(data.id);
      logger.info(`User ${req?.body?.username} logged in successfully`, { current_timestamp: new Date(), data }, DEFAULT_INDEX_PREFIX);
      apiResponse.result(
        res,
        { ...data, token: cookie.value },
        httpStatusCodes.OK,
        cookie
      );
    } else {
      logger.error(`User ${req?.body?.username} logged in failed`, { current_timestamp: new Date(), username: req?.body?.username }, DEFAULT_INDEX_PREFIX);
      apiResponse.error(
        res,
        httpStatusCodes.BAD_REQUEST,
        message
      );
    }
  } catch (error) {
    logger.error(`User ${req?.body?.username} logged in failed`, { current_timestamp: new Date(), username: req?.body?.emausernameil, error }, DEFAULT_INDEX_PREFIX);
    console.log("🚀 ~ constlogin:IController= ~ error:", error)
    apiResponse.error(
      res,
      httpStatusCodes.BAD_REQUEST,
      "Error in authentication"
    );
  }

};

const register: IController = async (req, res) => {
  let user: User;
  try {
    user = await userService.createUser(
      req.body.email,
      req.body.password,
      req.body.firstName,
      req.body.middleName,
      req.body.lastName,
      req.body.active,
      req.body.role
    );
    console.log({ user });
  } catch (e) {
    if (e.original.code === "ER_DUP_ENTRY") {
      apiResponse.error(
        res,
        httpStatusCodes.BAD_REQUEST,
        "Email already exists. Please login to continue."
      );
      return;
    }
  }
  console.log({ user });

  if (user) {
    const cookie = await generateUserCookie(user.id);
    apiResponse.result(
      res,
      sanitizeUser(user),
      httpStatusCodes.CREATED,
      cookie
    );
  } else {
    apiResponse.error(res, httpStatusCodes.BAD_REQUEST);
  }
};

const self: IController = async (req, res) => {
  const cookie = await generateUserCookie(req.currentUser.id);
  apiResponse.result(res, req.currentUser, httpStatusCodes.OK, cookie);
};

const generateUserCookie = async (userId: string | number) => {
  return {
    key: "currentUser",
    value: await generateCookie("userId", userId.toString()),
  };
};

export const forgotPasswordController: IController = async (req, res) => {
  try {
    const response = await forgotPassword(req);
    if (response.code === 0) {
      return apiResponse.error(res, httpStatusCodes.BAD_REQUEST, response.message);
    }
    return apiResponse.result(res, response, httpStatusCodes.OK);
  } catch (error) {
    apiResponse.error(res, httpStatusCodes.BAD_REQUEST, error.message);
  }
};

export const resetPasswordController: IController = async (req, res) => {
  try {
    const response = await resetPassword(req);
    if (response.code === 0) {
      return apiResponse.error(res, httpStatusCodes.BAD_REQUEST, response.message);
    }
    return apiResponse.result(res, response, httpStatusCodes.OK);
  } catch (error) {
    apiResponse.error(res, httpStatusCodes.BAD_REQUEST, error.message);
  }
};

export default {
  login,
  register,
  self,
};
