import express from "express";
import authenticate from "../../../../middlewares/authenticate";
import { celebrate } from "celebrate";
import { documentDetailValidation, documentLineDetailValidation, getDeductionAtHeaderLevelSchema, getDeductionAtLineLevelSchema } from "./machineGeneratedDoc.schema";
// import upload from "../../../../middlewares/multerConfig";
import { downloadDebitMemoFile, downloadRTVFile, getDeductionAtHeaderLevel, getDeductionAtLineLevel } from "./machineGeneratedDoc.controller";

const machineGeneratedDoc = express.Router();

machineGeneratedDoc.post("/downloadDebitMemoFile", authenticate, celebrate(documentDetailValidation), downloadDebitMemoFile);

machineGeneratedDoc.post("/downloadRTVFile", authenticate, celebrate(documentLineDetailValidation), downloadRTVFile);

machineGeneratedDoc.get(
    "/getDeductionAtHeaderLevel",
    authenticate,
    celebrate(getDeductionAtHeaderLevelSchema),
    getDeductionAtHeaderLevel
);

machineGeneratedDoc.get(
    "/getDeductionAtLineLevel",
    authenticate,
    celebrate(getDeductionAtLineLevelSchema),
    getDeductionAtLineLevel
);


export default machineGeneratedDoc;
