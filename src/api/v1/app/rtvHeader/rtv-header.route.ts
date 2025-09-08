import express from "express";
import rtvHeaderController, { getAll } from "./rtv-header.controller";
import authenticate from "../../../../middlewares/authenticate";
import { downloadRtvList } from "./rtv-header.controller";
import { downloadList, rtvFilter } from "./rtv-header.schema";
import { celebrate } from "celebrate";

const rtvHeaderRouter = express.Router();

rtvHeaderRouter.get("/", (req, res) => {
  res.status(200).json({
    status: "success",
    message: "Auht Healthy check completed successfully",
  });
});

rtvHeaderRouter.get("/getall", authenticate, celebrate(rtvFilter), getAll);
rtvHeaderRouter.get("/getRtvStatusCount", authenticate, rtvHeaderController.getRtvStatusCount);
rtvHeaderRouter.get(
  "/getRtvDetails/:rtvId",
  authenticate,
  rtvHeaderController.rtvDetails
);
rtvHeaderRouter.get(
  "/rtvSchedule/:rtvId",
  authenticate,
  rtvHeaderController.rtvSchedule
);
rtvHeaderRouter.get(
  "/getKpiValues",
  authenticate,
  rtvHeaderController.getKpiValues
);
rtvHeaderRouter.get(
  "/getRtvFilterOptions",
  authenticate,
  rtvHeaderController.getFilterValues
);

rtvHeaderRouter.get('/download-rtv-list', authenticate, celebrate(downloadList), downloadRtvList);

export default rtvHeaderRouter;
