import express from "express";
import { processOrderSuggestionFile, submitOrderSuggestion, getSuggestionForBuyer, getSuggestionOrderDetails, changeStatus, exportOrderSuggestions, createTemplate } from "./orderSuggestion.controller";
import authenticate from "../../../../middlewares/authenticate";
import { celebrate } from "celebrate";
import validation from "./orderSuggestion.schema";
import upload from "../../../../middlewares/multerConfig";

const orderSuggestionRouter = express.Router();

orderSuggestionRouter.post("/process-file", authenticate, upload.single("file"), processOrderSuggestionFile);
orderSuggestionRouter.post("/submit-order-suggestion", authenticate, celebrate(validation.submitOrderSuggestions), submitOrderSuggestion);
orderSuggestionRouter.get("/get-suggestions-for-buyer", authenticate, celebrate(validation.soListing), getSuggestionForBuyer);
orderSuggestionRouter.get("/get-suggestions-order-details/:id", authenticate, celebrate(validation.id), getSuggestionOrderDetails);
orderSuggestionRouter.put("/change-status", authenticate, celebrate(validation.changeStatusValidation), changeStatus);
orderSuggestionRouter.get("/soExport", authenticate, celebrate(validation.soExport), exportOrderSuggestions);
orderSuggestionRouter.post("/createTemplate", authenticate, celebrate(validation.createTemplate), createTemplate);

export default orderSuggestionRouter;