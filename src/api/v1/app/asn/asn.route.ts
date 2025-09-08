import express from "express";
import authenticate from "../../../../middlewares/authenticate";
import { celebrate } from "celebrate";
import schemaSchema, { getAsnListSchema } from "./asn.schema";
// import upload from "../../../../middlewares/multerConfig";
import asnController, { getAsnList } from "./asn.controller";
const asnRouter = express.Router();

asnRouter.get(
  "/fetchAsn/:schId",
  authenticate,
  celebrate(schemaSchema.asnDetails),
  asnController.asnDetails
);


asnRouter.post(
  "/create-asn",
  authenticate,
  celebrate(schemaSchema.createAsn),
  asnController.createAsn
);

asnRouter.get('/asn_list', authenticate, celebrate(getAsnListSchema), getAsnList);

// asnRouter.post(
//   "/confirm-asn",
//   authenticate,
//   upload.single("file"),
//   asnController.confirmAsn
// );

asnRouter.get(
  "/asnHeading",
  authenticate,
  celebrate(schemaSchema.pohasnHedingLists),
  asnController.asnHeading
);

export default asnRouter;
