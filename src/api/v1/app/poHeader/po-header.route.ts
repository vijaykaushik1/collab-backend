import express from "express";
import authenticate from "../../../../middlewares/authenticate";
import { createNewOrderSchema, idParamSchema, poFilter, createReviewSchema, poNumberSchema } from "./po-header.schema";
import { celebrate } from "celebrate";
import { getAll, getById, confirmNewOrder, getPoTracking, exportPo, generatePdfFile, getMasterPoRating, addPoRating, getPoRating, confirmMultiPo, poDetails } from "./po-header.controller";

const poHeaderRouter = express.Router();

poHeaderRouter.put("/confirmMultiPo", authenticate, celebrate(poFilter), confirmMultiPo);
poHeaderRouter.get("/getMasterPoRating", authenticate, getMasterPoRating);
poHeaderRouter.get("/exportPo", authenticate, celebrate(poFilter), exportPo);

poHeaderRouter.get("/getall", authenticate, celebrate(poFilter), getAll);

poHeaderRouter.get("/generatePdfReview/:poNumber", authenticate, generatePdfFile);
poHeaderRouter.get("/:id", authenticate, getById);
poHeaderRouter.get("/poDetails/:id", authenticate, celebrate(idParamSchema), poDetails);
poHeaderRouter.put("/confirm-new-order", authenticate, celebrate(createNewOrderSchema), confirmNewOrder);
poHeaderRouter.get("/getPoTracking/:id", authenticate, celebrate(idParamSchema), getPoTracking);
poHeaderRouter.post("/addPoRating", authenticate, celebrate(createReviewSchema), addPoRating);
poHeaderRouter.get("/getPoRating/:poNumber", authenticate, celebrate(poNumberSchema), getPoRating);

export default poHeaderRouter;
