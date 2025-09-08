import express from "express";
import authenticate from "../../../../middlewares/authenticate";
import SalesController from "./sales.controller";



const salesRoute = express.Router();

salesRoute.get("/sales-insights/:viewMode", authenticate, SalesController.getWeeklySalesInsights);

export default salesRoute;