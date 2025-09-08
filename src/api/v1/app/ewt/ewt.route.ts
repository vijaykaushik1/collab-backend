import express from "express";
import { getEwtLogsList, downloadEwtDocument, downloadEwtMultiFiles } from "./ewt.controller";
import authenticate from "../../../../middlewares/authenticate";
import { celebrate } from "celebrate";
import { ewtListSchema, downloadDocSchema, downloadMultiDocSchema } from "./ewt.schema";

const router = express.Router();

router.get("/getEwtLogsList", authenticate, celebrate(ewtListSchema), getEwtLogsList);

router.get("/downloadEwtDocument/:ewtId", authenticate, celebrate(downloadDocSchema), downloadEwtDocument);

router.post("/downloadEwtMultiFiles", authenticate, celebrate(downloadMultiDocSchema), downloadEwtMultiFiles);


export default router;