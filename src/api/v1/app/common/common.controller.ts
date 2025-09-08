import httpStatusCodes from "http-status-codes";
import apiResponse from "../../../../utils/apiResponse";
import { getFilterDataService, getAllRolesListService, getUserDetailsByIdService } from "./common.service";
import logger from '../../../../logging/log';
import config from '../../../../config/global.constants';
const { S3_EVENT_INDEX_PREFIX, SCHEDULE_DELIVERY_TO, DEDUCTION_TYPES_AT_HEADER_LEVEL } = config;
// getFilterDataService
export const getFilterData: any = async (req: any, res: any) => {
    try {
        const filters = await getFilterDataService(req.currentUser);
        return apiResponse.result(res, filters, httpStatusCodes.OK);
    } catch (error) {// NOSONAR
        return apiResponse.error(res, 400, "Something went wrong");
    }
};

export const getAllRolesList: any = async (req: any, res: any) => {
    try {
        const roles = await getAllRolesListService();
        apiResponse.result(res, roles, httpStatusCodes.OK);
    } catch (error) {// NOSONAR
        return apiResponse.error(res, 400, "Something went wrong");
    }
};

export const getUserDetailsById: any = async (req: any, res: any) => {
    try {
        const user = await getUserDetailsByIdService(req.currentUser.id);
        if (user.code === 0) {
            return apiResponse.error(res, httpStatusCodes.NOT_FOUND, user.message);
        }
        return apiResponse.result(res, user?.data, httpStatusCodes.OK);
    } catch (error) {
        logger.error('Error occurred while fetching user details:', error, S3_EVENT_INDEX_PREFIX);
        return apiResponse.error(res, 400, "Something went wrong");
    }
}

export const getScheduleDeliverToValues: any = async (req: any, res: any) => {
    try {
        return apiResponse.result(res, Object.values(SCHEDULE_DELIVERY_TO), httpStatusCodes.OK);
    } catch (error) {
        logger.error('Error occurred while fetching getScheduleDeliverToValues details:', error, S3_EVENT_INDEX_PREFIX);
        return apiResponse.error(res, 400, "Something went wrong");
    }
}

export const getDeductionTypes: any = (req: any, res: any) => {
    try {
        return apiResponse.result(res, Object.values(DEDUCTION_TYPES_AT_HEADER_LEVEL), httpStatusCodes.OK);
    } catch (error) {// NOSONAR
        return apiResponse.error(res, 400, "Something went wrong");
    }
}