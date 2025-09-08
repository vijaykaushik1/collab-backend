import express from "express";
import { getCheckList, getPoList, getDeductionList, getDeductionDetail } from "./payment.controller";
import authenticate from "../../../../middlewares/authenticate";
import { celebrate } from "celebrate";
import { checkListFilter, poListFilter, deductionListFilter, deductionDetailsFilter } from "./payment.schema";


const paymentRouter = express.Router();

paymentRouter.get("/getCheckList", authenticate, celebrate(checkListFilter), getCheckList);
paymentRouter.get("/getPoList", authenticate, celebrate(poListFilter), getPoList);
paymentRouter.get("/getDeductionDetail", authenticate, celebrate(deductionDetailsFilter), getDeductionDetail);
paymentRouter.get("/getDeductionList", authenticate, celebrate(deductionListFilter), getDeductionList);

export default paymentRouter;