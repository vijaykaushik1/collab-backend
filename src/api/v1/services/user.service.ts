import { User, UserLock } from "../../../db/models";
import { sanitizeUser, getCommonConfig } from "../../../utils/apiUtils";
import { generateHash, verifyHash } from "../../../utils/encryptionUtils";
import config from './../../../config/global.constants';
const { INVALID_LOGIN_ATTEMPT_COUNT_KEY, INVALID_LOGIN_ATTEMPT_ALLOW_KEY } = config;
import moment from "moment";

const getUserById = async (userId: number) => {
  try {
    return await sanitizeUser(await User.findOne({ where: { id: userId } }));
  } catch (e) {
    return null;
  }
};

const createUser = async (
  email: string,
  password: string,
  firstName: string,
  middleName: string = "",
  lastName: string,
  active: boolean = false,
  role: string = ""
) => {
  const hashPassqord = await generateHash(password, 10);
  const user: any = await User.create(
    {
      email,
      password: hashPassqord,
      firstName,
      middleName,
      lastName,
      active,
      role,
    },
    { raw: true }
  );
  console.log({ user }, "dere?");
  return user?.dataValues;
  // return getUserByEmail(user!.email);
};

export const loginUser = async (username: string, password: string) => {
  const user = await User.findByPk(username);
  if (!user) {
    return { code: 0, message: 'Invalid login credentials.', data: null };
  }
  if (user.active === false) {
    return { code: 0, message: 'Your account is inactive.', data: null };
  }

  let isUserLockDestroyed: boolean = false;

  const [commonCountConfig, commonAllowAfterConfig, foundUserLock, hashResult]: any[] = await Promise.all([
    getCommonConfig(INVALID_LOGIN_ATTEMPT_COUNT_KEY),
    getCommonConfig(INVALID_LOGIN_ATTEMPT_ALLOW_KEY),
    UserLock.findOne({ where: { username } }),
    verifyHash(password, user.password)
  ]);

  let lockDuration: string | undefined;
  if (commonAllowAfterConfig?.value) {
    const duration = parseInt(commonAllowAfterConfig.value);
    const unit = commonAllowAfterConfig.value.replace(duration, '');
    if (unit === 'h') {
      lockDuration = `${duration} hour${duration > 1 ? 's' : ''}`;
    } else if (unit === 'm') {
      lockDuration = `${duration} minute${duration > 1 ? 's' : ''}`;
    }
  }

  if (foundUserLock?.tillLocked && foundUserLock?.tillLocked > new Date()) {
    return { code: 0, message: `Your account has been locked for next ${lockDuration}.`, data: null };
  }

  if (foundUserLock?.tillLocked && foundUserLock?.tillLocked < new Date()) {
    await foundUserLock.destroy();
    isUserLockDestroyed = true;
  }

  if (!hashResult) {
    if (foundUserLock && !isUserLockDestroyed) {
      let tillLocked: Date | undefined;
      if ((foundUserLock?.totalAttempt + 1) === parseInt(commonCountConfig?.value)) {
        const duration = parseInt(commonAllowAfterConfig?.value); // Extracts the number (e.g., 1 from "1h" or 30 from "30m")
        const unit = commonAllowAfterConfig.value.replace(duration, ''); // Extracts the unit (e.g., "h" or "m")
        if (isNaN(duration) || (unit !== "h" && unit !== "m")) {
          throw new Error("Invalid duration format. Use something like '1h' or '30m'.");
        }
        tillLocked = moment().add(duration, unit).toDate(); // Add time dynamically
      }
      await foundUserLock.update({ totalAttempt: foundUserLock.totalAttempt + 1, ...(tillLocked && { tillLocked }), });
      if (tillLocked) {
        return { code: 0, message: `Your account has been locked for next ${lockDuration}.`, data: null };
      }
    } else {
      await UserLock.create({ username, totalAttempt: 1 });
    }
    return { code: 0, message: `Invalid login credentials.`, data: null };
  }
  if (hashResult) {
    if (foundUserLock) {
      await foundUserLock.destroy();
    }
    return { code: 1, message: 'Logged in successfully.', data: sanitizeUser(user) };
  }
};

export default {
  createUser,
  loginUser,
  getUserById,
};
