import express from 'express';
import { celebrate } from 'celebrate';
import { registerUser, getUserDetails, getUserList, checkUniqueUsernameService, getInterfaceList, getJobList, executeDailyJobController, logsListController, readLogFileController } from './admin.controller';
import { registerUserSchema, idParamSchema, userListFilter, checkUniqueUsernameSchema, interfaceListValidation, logsListValidation, logFileStreamValidation } from './admin.schema';
import authenticate from '../../../../middlewares/authenticate';
const router = express.Router();

router.post(
  '/registerUser',
  authenticate,
  celebrate(registerUserSchema),
  registerUser,
);

router.get(
  '/getUserDetails/:id',
  authenticate,
  celebrate(idParamSchema),
  getUserDetails,
);

router.get(
  '/getUserList',
  authenticate,
  celebrate(userListFilter),
  getUserList,
);

router.post(
  '/checkUniqueUsername',
  authenticate,
  celebrate(checkUniqueUsernameSchema),
  checkUniqueUsernameService,
);

router.get(
  '/getInterfaceList',
  authenticate,
  celebrate(interfaceListValidation),
  getInterfaceList
);

router.get('/getJobList', authenticate, getJobList);

router.get('/executeDailyJob', authenticate, executeDailyJobController);

router.get('/getLogsList', authenticate, celebrate(logsListValidation), logsListController);

router.get('/readLogFile/:filename', authenticate, celebrate(logFileStreamValidation), readLogFileController);

export default router;
