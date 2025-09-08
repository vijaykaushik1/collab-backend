
import IController from "../../../../middlewares/currentUserHandler";
import apiResponse from "../../../../utils/apiResponse";
import httpStatusCodes from "http-status-codes";
import { weeklySalesInsights } from "./sales.service";

const tableMap = {
  daily: 'sales_line_insights_daily',
  weekly: 'sales_line_insights_weekly',
  monthly: 'sales_line_insights_monthly',
  yearly: 'sales_line_insights_yearly',
};


export const getWeeklySalesInsights: IController = async (req: any, res) => {
  try {
    const { fromDate, toDate } = req.query;
    const { viewMode } = req.params;

     const tableName = tableMap[viewMode as keyof typeof tableMap];
    if (!tableName) {
        return res.status(400).json({ message: 'Invalid view mode' });
    }
  
    const rtvHeaders = await weeklySalesInsights(
      tableName,fromDate, toDate
    );

    apiResponse.result(res, rtvHeaders, httpStatusCodes.OK);
  } catch (error) {
    console.error("Error in getWeeklySalesInsights:", error);
    return apiResponse.error(res, 400, "Something went wrong");
  }
};

export default {
 getWeeklySalesInsights
};
