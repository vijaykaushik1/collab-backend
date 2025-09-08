import express from "express";
import { getFilterData, getAllRolesList, getUserDetailsById, getScheduleDeliverToValues, getDeductionTypes } from "./common.controller";
import authenticate from "../../../../middlewares/authenticate";
// import { celebrate } from "celebrate";
// import commonSchema from "./common.schema";

const commonRouter = express.Router();

commonRouter.get("/filters", authenticate, getFilterData);
commonRouter.get("/allRoles", authenticate, getAllRolesList);
commonRouter.get("/getUserDetails", authenticate, getUserDetailsById);
commonRouter.get("/getScheduleDeliverToValues", authenticate, getScheduleDeliverToValues);
commonRouter.get("/getDeductionTypes", authenticate, getDeductionTypes);

export default commonRouter;