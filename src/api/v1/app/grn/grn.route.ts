import express from "express";
import { getDeliveredList, getDeliveredDetails, getPendingList } from "./grn.controller";
import authenticate from "../../../../middlewares/authenticate";
import { celebrate } from "celebrate";
import { deliveredListValidation, DetailsListValidation, getPendingListValidation } from "./grn.schema";

const grnRouter = express.Router();

grnRouter.get("/getDeliveredList", authenticate, celebrate(deliveredListValidation), getDeliveredList);

grnRouter.get("/getDeliveredDetails", authenticate, celebrate(DetailsListValidation), getDeliveredDetails);

grnRouter.get("/getPendingList", authenticate, celebrate(getPendingListValidation), getPendingList);

export default grnRouter;