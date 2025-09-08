import express from "express";
import scheduleController from "./schedule.controller";
import authenticate from "../../../../middlewares/authenticate";
import { celebrate } from "celebrate";
import schemaSchema from "./schema.schema";
import upload from "../../../../middlewares/multerConfig";
const scheduleRouter = express.Router();

scheduleRouter.get("/", (req, res) => {
  res.status(200).json({
    status: "success",
    message: "Auth Healthy check completed successfully",
  });
});

scheduleRouter.get(
  "/getUsersSchedule/:poNum",
  authenticate,
  celebrate(schemaSchema.getScheduleLists),
  scheduleController.getUsersSchedule
);
scheduleRouter.post(
  "/create",
  authenticate,
  celebrate(schemaSchema.create),
  scheduleController.createSchedule
);
scheduleRouter.post(
  "/scheduleCreateUpload",
  authenticate,
  upload.single("file"),
  scheduleController.uploadScheduleCsvData
);

scheduleRouter.get(
  "/pohScheduleheaderList",
  authenticate,
  celebrate(schemaSchema.pohScheduleList),
  scheduleController.pohScheduleList
);
scheduleRouter.get("/:poNum", authenticate, scheduleController.getAll);

scheduleRouter.post("/createMultipleDeliverySchedule", authenticate, celebrate(schemaSchema.createDelivery), scheduleController.createMultipleDeliverySchedule);

scheduleRouter.put("/updateDeliverySchedule", authenticate, celebrate(schemaSchema.updateSchedule), scheduleController.updateDeliverySchedule);

scheduleRouter.put("/reScheduleDelivery", authenticate, celebrate(schemaSchema.reScheduleDelivery), scheduleController.reScheduleDelivery);


export default scheduleRouter;
