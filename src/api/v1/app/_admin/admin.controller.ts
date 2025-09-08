import httpStatusCodes from "http-status-codes";
import apiResponse from "../../../../utils/apiResponse";
import db from "../../../../db";
import logger from '../../../../logging/log';
import config from '../../../../config/global.constants';
const { ROLES, FILE_INTEGRATION_PROCESSING_ORDER, S3_EVENT_INDEX_PREFIX, DAILY_EXTRACT_S3_FOLDER } = config;
import { getRoleWiseData } from '../../../../utils/HelperQuery';
import { getPagination } from "../../../../utils/pagination";
import { registerUserService, getUserDetailsById, getUserListService, checkUniqueUsername } from "./admin.service";
import { getInterfaceListService } from './interface.service';
import { logsListService, readLogFileService } from './logs.service';
import { generateExcelWorkbook } from "../../../../utils/apiUtils";
import { sendExcelFile } from "../../../../utils/apiResponse";
import { processFolderWithCron } from '../upload/upload.controller';
import { LogsListResponse } from './admin.interface';

export const registerUser: any = async (req: any, res: any) => {
    try {
        const role: any = await getRoleWiseData(req.currentUser, db);
        if (![ROLES.ADMIN, ROLES.SUB_ADMIN].includes(role.role)) {
            return apiResponse.error(res, httpStatusCodes.BAD_REQUEST, 'You are not authorized to perform this action, Please login as admin.');
        }

        if (req.currentUser?.role !== 1 && req.body?.role === 1) {
            return apiResponse.error(res, httpStatusCodes.BAD_REQUEST, 'You are not authorized to perform this action, Only admin can update admin details.');
        }
        const user: any = await registerUserService(req.body);
        if (user.code === 0) {
            return apiResponse.error(res, httpStatusCodes.BAD_REQUEST, user.message);
        }
        const { createdAt, updatedAt, username, email, firstName, middleName, lastName, countryCode, mobileNumber, active, id } = user.data;
        const sanitizedUser = { id, username, email, firstName, middleName, lastName, countryCode, mobileNumber, active, createdAt, updatedAt };
        return apiResponse.result(res, sanitizedUser, httpStatusCodes.CREATED);
    } catch (error) {
        logger.error('Error occurred while registering user:', error);
        return apiResponse.error(res, httpStatusCodes.INTERNAL_SERVER_ERROR, 'Error occurred while registering user');
    }
}

export const getUserDetails: any = async (req: any, res: any) => {
    try {
        const role: any = await getRoleWiseData(req.currentUser, db);
        if (![ROLES.ADMIN, ROLES.SUB_ADMIN].includes(role.role)) {
            return apiResponse.error(res, httpStatusCodes.BAD_REQUEST, 'You are not authorized to perform this action, Please login as admin.');
        }
        const user: any = await getUserDetailsById(req.params.id);
        if (!user) {
            return apiResponse.error(res, httpStatusCodes.NOT_FOUND, 'User not found');
        }
        return apiResponse.result(res, user, httpStatusCodes.OK);
    } catch (error) {
        // console.log("🚀 ~ constgetUserDetails:any= ~ error:", error)
        logger.error('Error occurred while fetching user details:', error);
        return apiResponse.error(res, httpStatusCodes.INTERNAL_SERVER_ERROR, 'Error occurred while fetching user details');
    }
}

export const getUserList: any = async (req: any, res: any) => {
    try {
        const role: any = await getRoleWiseData(req.currentUser, db);
        if (![ROLES.ADMIN, ROLES.SUB_ADMIN].includes(role.role)) {
            return apiResponse.error(res, httpStatusCodes.BAD_REQUEST, 'You are not authorized to perform this action, Please login as admin.');
        }
        const { limit, offset } = getPagination(req);
        const data: any = await getUserListService(
            limit,
            offset,
            req.query.size,
            parseInt(req.query.page as string),
            req
        );
        if (req.query.isExporting) {
            if (data?.code === 0) {
                return apiResponse.error(res, httpStatusCodes.BAD_REQUEST, data?.message || 'No data found');
            }
            const sheetData = [
                {
                    sheetName: 'User List',
                    columns: [
                        { header: 'ID', key: 'id', width: 10 },
                        { header: 'First Name', key: 'first_name', width: 20 },
                        { header: 'Middle Name', key: 'middle_name', width: 20 },
                        { header: 'Last Name', key: 'last_name', width: 20 },
                        { header: 'Username', key: 'username', width: 20 },
                        { header: 'Email', key: 'email', width: 30 },
                        { header: 'Phone', key: 'phone', width: 20 },
                        { header: 'Status', key: 'status', width: 15 },
                        { header: 'Role', key: 'role', width: 15 },
                        { header: 'Created At', key: 'created_at', width: 20 },
                        { header: 'Updated At', key: 'updated_at', width: 20 },
                    ],
                    rows: data?.data || [],
                },
            ];

            sheetData.push({
                sheetName: 'Filters',
                columns: [
                    { header: 'Filter Name', key: 'filterName', width: 20 },
                    { header: 'Filter Value', key: 'filterValue', width: 30 },
                ],
                rows: [
                    { filterName: 'search', filterValue: req.query.search || '' },
                    { filterName: 'Status', filterValue: req.query.status || '' },
                    { filterName: 'User Ids', filterValue: req.query.userIds?.join(', ') },
                    { filterName: 'Start Date', filterValue: req.query.startDate || '' },
                    { filterName: 'End Date', filterValue: req.query.endDate || '' },
                    { filterName: 'Sort', filterValue: req.query.sort || '' },
                    { filterName: 'Order', filterValue: req.query.order || '' },
                ],
            });

            const workbook = generateExcelWorkbook(sheetData);
            const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
            const filename = `User_Download_${timestamp}.xlsx`;
            sheetData.forEach((sheet, index) => {
                const worksheet = workbook.getWorksheet(index + 1);
                const headerRow = worksheet.getRow(1);
                headerRow.eachCell((cell) => {
                    cell.fill = {
                        type: 'pattern',
                        pattern: 'solid',
                        fgColor: { argb: '000080' },
                    };
                    cell.font = {
                        bold: true,
                        color: { argb: 'FFFFFF' },
                    };
                    cell.alignment = {
                        horizontal: 'center',
                        vertical: 'middle',
                    };
                });
                headerRow.commit();
            });
            return await sendExcelFile(res, workbook, filename);
        }
        return apiResponse.result(res, data, httpStatusCodes.OK);
    } catch (error) {
        // console.log("🚀 ~ constgetUserList:any= ~ error:", error)
        logger.error('Error occurred while fetching user list:', error);
        return apiResponse.error(res, httpStatusCodes.INTERNAL_SERVER_ERROR, 'Error occurred while fetching user list');
    }
}

export const checkUniqueUsernameService: any = async (req: any, res: any) => {
    try {
        const role: any = await getRoleWiseData(req.currentUser, db);
        if (![ROLES.ADMIN, ROLES.SUB_ADMIN].includes(role.role)) {
            return apiResponse.error(res, httpStatusCodes.BAD_REQUEST, 'You are not authorized to perform this action, Please login as admin.');
        }
        const user: any = await checkUniqueUsername(req.body.username, req?.body?.userId);
        if (!user) {
            return apiResponse.error(res, httpStatusCodes.NOT_FOUND, user.message);
        }
        return apiResponse.result(res, user, httpStatusCodes.OK);
    } catch (error) {
        logger.error('Error occurred while checking unique user:', error);
        return apiResponse.error(res, httpStatusCodes.INTERNAL_SERVER_ERROR, 'Error occurred while fetching user details');
    }
}

export const getInterfaceList: any = async (req: any, res: any) => {
    try {
        const role: any = await getRoleWiseData(req.currentUser, db);
        if (![ROLES.ADMIN, ROLES.SUB_ADMIN].includes(role.role)) {
            return apiResponse.error(res, httpStatusCodes.BAD_REQUEST, 'You are not authorized to perform this action, Please login as admin.');
        }
        const { limit, offset } = getPagination(req);
        const data: any = await getInterfaceListService(
            limit,
            offset,
            req.query.size,
            parseInt(req.query.page as string),
            role,
            req
        );
        if (req.query.isExporting) {
            console.log("🚀 ~ constgetInterfaceList:any= ~ req.query.isExporting:", req.query.isExporting)
            if (data?.code === 0) {
                return apiResponse.error(res, httpStatusCodes.BAD_REQUEST, data?.message || 'No data found');
            }
            const sheetData = [
                {
                    sheetName: 'Interface logs',
                    columns: [
                        { header: 'ID', key: 'id', width: 10 },
                        { header: 'File Name', key: 'file_name', width: 40 },
                        { header: 'Job Name', key: 'job_name', width: 20 },
                        { header: 'Interface Type', key: 'interface_type', width: 15 },
                        { header: 'File Processing Date Time', key: 'file_processing_date_time', width: 25 },
                        { header: 'File Completion Date Time', key: 'file_completion_date_time', width: 25 },
                        { header: 'No. of Rows Read', key: 'no_of_rows_read', width: 20 },
                        { header: 'No. of Rows Processed', key: 'no_of_rows_processed', width: 20 },
                        { header: 'No. of Rows Rejected', key: 'no_of_rows_rejected', width: 20 },
                        { header: 'Compared File Name', key: 'compared_file_name', width: 40 },
                        { header: 'Is File Identical', key: 'is_file_identical', width: 20 },
                        { header: 'Created At', key: 'created_at', width: 25 },
                    ],
                    rows: data?.data || [],
                },
            ];

            sheetData.push({
                sheetName: 'Filters',
                columns: [
                    { header: 'Filter Name', key: 'filterName', width: 20 },
                    { header: 'Filter Value', key: 'filterValue', width: 30 },
                ],
                rows: [
                    { filterName: 'Search', filterValue: req.query.search },
                    { filterName: 'Job Name', filterValue: req.query.jobName?.join(', ') },
                    { filterName: 'Start Date', filterValue: req.query.startDate },
                    { filterName: 'End Date', filterValue: req.query.endDate },
                ],
            });

            const workbook = generateExcelWorkbook(sheetData);
            const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
            const filename = `Interface_Download_${timestamp}.xlsx`;
            sheetData.forEach((sheet, index) => {
                const worksheet = workbook.getWorksheet(index + 1);
                const headerRow = worksheet.getRow(1);

                headerRow.eachCell((cell) => {
                    cell.fill = {
                        type: 'pattern',
                        pattern: 'solid',
                        fgColor: { argb: '000080' },
                    };
                    cell.font = {
                        bold: true,
                        color: { argb: 'FFFFFF' },
                    };
                    cell.alignment = {
                        horizontal: 'center',
                        vertical: 'middle',
                    };
                });

                headerRow.commit();
            });
            return await sendExcelFile(res, workbook, filename);
        }
        return apiResponse.result(res, data, httpStatusCodes.OK);
    } catch (error) {
        console.log("🚀 ~ constgetInterfaceList:any= ~ error:", error)
        logger.error('Error occurred while fetching interface list:', error);
        return apiResponse.error(res, httpStatusCodes.INTERNAL_SERVER_ERROR, 'Error occurred while fetching interface list');
    }
}

export const getJobList: any = async (req: any, res: any) => {
    try {
        return apiResponse.result(res, FILE_INTEGRATION_PROCESSING_ORDER, httpStatusCodes.OK)
    } catch (error) {
        logger.error('Error occurred while job list:', error);
        return apiResponse.error(res, httpStatusCodes.INTERNAL_SERVER_ERROR, 'Error occurred while fetching interface list');
    }
}

export const executeDailyJobController: any = async (req: any, res: any) => {
    try {
        if (req.currentUser?.role !== 1) {
            return apiResponse.error(res, httpStatusCodes.BAD_REQUEST, 'You are not authorized to perform this action, Only admin can update admin details.');
        }
        logger.info(`ℹ️ dailyJobController job started.`, { cronJobExecutionTime: new Date() }, S3_EVENT_INDEX_PREFIX)
        await processFolderWithCron(process.env.AWS_S3_BUCKET_NAME, DAILY_EXTRACT_S3_FOLDER);
        logger.info(`✅ dailyJobController job Daily Integration completed successfully.`, { cronJobExecutionTime: new Date() }, S3_EVENT_INDEX_PREFIX);
        return apiResponse.result(res, {}, httpStatusCodes.OK);
    } catch (error) {
        logger.error('❌ Error in cron job: ', error);
        return apiResponse.error(res, httpStatusCodes.INTERNAL_SERVER_ERROR, 'Error occurred while fetching interface list');
    }
}

export const logsListController: any = async (req: any, res: any) => {
    try {
        const role = await getRoleWiseData(req.currentUser, db);
        const logs: LogsListResponse = await logsListService(role, req);
        if (logs.code === 0) {
            return apiResponse.error(res, httpStatusCodes.FORBIDDEN, logs.message);
        }
        return apiResponse.result(res, logs, httpStatusCodes.OK);
    } catch (error) {
        console.log("🚀 ~ logsListController ~ error:", error)
        logger.error('Error occurred while fetching logs list:', error);
        return apiResponse.error(res, httpStatusCodes.INTERNAL_SERVER_ERROR, 'Error occurred while fetching logs list');
    }
}

export const readLogFileController: any = async (req: any, res: any) => {
    try {
        const role = await getRoleWiseData(req.currentUser, db);
        const logStream = await readLogFileService(role, req);
        if (logStream.code === 0) {
            return apiResponse.error(res, httpStatusCodes.FORBIDDEN, logStream.message);
        }
        return apiResponse.result(res, logStream, httpStatusCodes.OK);
    } catch (error) {
        logger.error('Error occurred while streaming log file:', error);
        return apiResponse.error(res, httpStatusCodes.INTERNAL_SERVER_ERROR, 'Error occurred while streaming log file');
    }
}