import express from "express";
import authenticate from "../../../../middlewares/authenticate";
import { getDailySalesInsights, getWeeklySalesInsights, getStoreInsights, getFilterList } from "./insights.controller";
import { getDailySalesInsightsSchema, getWeeklySalesInsightsSchema, getStoreInsightsSchema, getFilterValidator } from './insights.schema';
import { celebrate } from "celebrate";

const insightsRoute = express.Router();

insightsRoute.get("/getDailySalesInsights", authenticate, celebrate(getDailySalesInsightsSchema), getDailySalesInsights);

insightsRoute.get("/getWeeklySalesInsights", authenticate, celebrate(getWeeklySalesInsightsSchema), getWeeklySalesInsights);

insightsRoute.get("/getStoreInsights", authenticate, celebrate(getStoreInsightsSchema), getStoreInsights);

insightsRoute.get("/getFilterList", authenticate, celebrate(getFilterValidator), getFilterList);

insightsRoute.get('/healthCheck', (req, res) => {
    res.status(200).json({ message: "Health check successful" });
});

export default insightsRoute;
