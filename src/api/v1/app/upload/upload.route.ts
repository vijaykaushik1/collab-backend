import express from "express";
import authenticate from "../../../../middlewares/authenticate";
import { getConfigList, processFileController, retrieveConfigController, getModuleConfig } from "./upload.controller";
// import { celebrate } from "celebrate";
// import schemaSchema from "./upload.schema";
// import upload from "../../../../middlewares/multerConfig";
import bodyParser from 'body-parser';
const uploadRoute = express.Router();

uploadRoute.get(
  "/get-config-list",
  authenticate,
  getConfigList
)

uploadRoute.post(
  "/po-s3-event-listener",
  bodyParser.text({ type: 'text/plain' }),
  processFileController
);

uploadRoute.get(
  "/retrieve-config",
  authenticate,
  retrieveConfigController
);

uploadRoute.get('/get-config', getModuleConfig);

export default uploadRoute;
