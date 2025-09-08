import { Request, Response } from 'express';
import httpStatusCodes from "http-status-codes";
import apiResponse from "../../../../utils/apiResponse";
import { getPagination } from '../../../../utils/pagination';
import { getDailySalesInsightsService, getWeeklySalesInsightsService, getStoreInsightsService, getFilterListService } from './insights.service';
import { getRoleWiseData } from "../../../../utils/HelperQuery";
import config from "../../../../config/global.constants";
const { ROLES } = config;
import db from "../../../../db";

export const getDailySalesInsights = async (req: Request, res: Response) => {
    try {
        const insights = await getDailySalesInsightsService(req);
        return apiResponse.result(res, insights?.data, httpStatusCodes.OK);
    } catch (error) {
        console.error('Error fetching insights:', error);
        return apiResponse.error(res, httpStatusCodes.INTERNAL_SERVER_ERROR, 'Failed to fetch insights');
    }
};

export const getWeeklySalesInsights = async (req: Request, res: Response) => {
    try {
        const insights = await getWeeklySalesInsightsService(req);
        return apiResponse.result(res, insights?.data, httpStatusCodes.OK);
    } catch (error) {
        console.error('Error fetching weekly insights:', error);
        return apiResponse.error(res, httpStatusCodes.INTERNAL_SERVER_ERROR, 'Failed to fetch weekly insights');
    }
};

export const getStoreInsights = async (req: any, res: any) => {
    try {
        const roleConfig = await getRoleWiseData(req.currentUser, db);
        const { limit, offset } = getPagination(req);
        const insights = await getStoreInsightsService(roleConfig, req.query, limit, offset);
        return apiResponse.result(res, insights?.data, httpStatusCodes.OK);
    } catch (error) {
        console.error('Error fetching store insights:', error);
        return apiResponse.error(res, httpStatusCodes.INTERNAL_SERVER_ERROR, 'Failed to fetch store insights');
    }
}

export const getFilterList = async (req: any, res: any) => {
    try {
        const roleConfig = await getRoleWiseData(req.currentUser, db);
        const filterList = await getFilterListService(req, roleConfig);
        return apiResponse.result(res, filterList?.data, httpStatusCodes.OK);
    } catch (error) {
        console.error('Error fetching filter list:', error);
        return apiResponse.error(res, httpStatusCodes.INTERNAL_SERVER_ERROR, 'Failed to fetch filter list');
    }
};