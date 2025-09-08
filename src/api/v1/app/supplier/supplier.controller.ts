import { getRoleWiseData } from '../../../../utils/HelperQuery';
import httpStatusCodes from "http-status-codes";
import apiResponse from "../../../../utils/apiResponse";
import db from "../../../../db";
import { getPagination } from "../../../../utils/pagination";
import IController from "../../../../middlewares/currentUserHandler";
import { getSupplierListService, supplierDetailService, addEditSupplierService, uploadDocumentFilesService, supplierDashboardService, downloadDocumentFileService, getSupplierDocumentDetails } from "./supplier.service";
import { generateExcelWorkbook } from "../../../../utils/apiUtils";
import { sendExcelFile } from "../../../../utils/apiResponse";
import config from '../../../../config/global.constants';
const { ROLES } = config;

export const getSupplierList: IController = async (req: any, res: any) => {
    try {
        const { limit, offset } = getPagination(req);
        const data: any = await getSupplierListService(
            limit,
            offset,
            req.query.size,
            parseInt(req.query.page as string),
            await getRoleWiseData(req.currentUser, db),
            req,
        );
        if (req.query.isExporting) {
            if (data?.code === 0) {
                return apiResponse.error(res, httpStatusCodes.BAD_REQUEST, data?.message || 'No data found');
            }
            const sheetData = [
                {
                    sheetName: 'Supplier List',
                    columns: [
                        { header: 'Supplier Code', key: 'supplier_code', width: 20 },
                        { header: 'Supplier Company Name', key: 'supplier_company_name', width: 30 },
                        { header: 'Buyer Code', key: 'buyer_code', width: 20 },
                        { header: 'Buyer Name', key: 'buyer_name', width: 30 },
                        { header: 'Address', key: 'address', width: 100 },
                        { header: 'Supplier Email', key: 'supplier_email', width: 30 },
                        { header: 'Supplier Type', key: 'supplier_type', width: 20 },
                        { header: 'Status', key: 'status', width: 20 },
                        // { header: 'Created At', key: 'created_at', width: 20 },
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
                    { filterName: 'search', filterValue: req.query.search },
                    { filterName: 'supplierStatus', filterValue: req.query.supplierStatus },
                    { filterName: 'supplierCodes', filterValue: req.query.supplierCodes?.join(', ') },
                    { filterName: 'startDate', filterValue: req.query.startDate },
                    { filterName: 'endDate', filterValue: req.query.endDate },
                ],
            });

            const workbook = generateExcelWorkbook(sheetData);
            const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
            const filename = `Supplier_Download_${timestamp}.xlsx`;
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
        apiResponse.result(res, data, httpStatusCodes.OK);
    } catch (error) {
        console.log("🚀 ~ getSupplierList:IController= ~ error:", error)
        return apiResponse.error(res, 400, "Something went wrong");
    }
};

export const getSupplierDetail: IController = async (req: any, res: any) => {
    try {
        const data: any = await supplierDetailService(req.params.supplierCode, await getRoleWiseData(req.currentUser, db));
        if (data?.code === 0) {
            return apiResponse.error(res, httpStatusCodes.BAD_REQUEST, data?.message || 'Supplier details not found');
        }
        apiResponse.result(res, data?.data, httpStatusCodes.OK);
    } catch (error) {
        console.log("🚀 ~ getSupplierDetail:IController= ~ error:", error);
        return apiResponse.error(res, 400, "Something went wrong");
    }
};

export const addEditSupplier: IController = async (req: any, res: any) => {
    try {
        const role = await getRoleWiseData(req.currentUser, db);
        if (role?.role !== ROLES.VENDOR) {
            return apiResponse.error(res, httpStatusCodes.BAD_REQUEST, 'You are not authorized to perform this action, Please login as vendor');
        }

        const data: any = await addEditSupplierService(req.body, role);
        if (data?.code === 0) {
            return apiResponse.error(res, httpStatusCodes.BAD_REQUEST, data?.message || 'Failed to add/edit supplier');
        }
        apiResponse.result(res, data?.data, httpStatusCodes.OK);
    } catch (error) {
        console.log("🚀 ~ addEditSupplier:IController= ~ error:", error);
        return apiResponse.error(res, 400, "Something went wrong");
    }
};

export const uploadDocumentFiles: IController = async (req: any, res: any) => {
    try {
        const role = await getRoleWiseData(req.currentUser, db);
        if (role?.role !== ROLES.VENDOR) {
            return apiResponse.error(res, httpStatusCodes.BAD_REQUEST, 'You are not authorized to perform this action, Please login as vendor');
        }

        // Assuming you have a service to handle file uploads
        const data: any = await uploadDocumentFilesService(req);
        if (data?.code === 0) {
            return apiResponse.error(res, httpStatusCodes.BAD_REQUEST, data?.message || 'Failed to upload documents');
        }
        apiResponse.result(res, data?.data, httpStatusCodes.OK);
    } catch (error) {
        console.log("🚀 ~ uploadDocumentFiles:IController= ~ error:", error);
        return apiResponse.error(res, 400, "Something went wrong");
    }
};

export const getSupplierDashboard: IController = async (req: any, res: any) => {
    try {
        const role = await getRoleWiseData(req.currentUser, db);
        const data: any = await supplierDashboardService(role);
        if (data?.code === 0) {
            return apiResponse.error(res, httpStatusCodes.BAD_REQUEST, data?.message || 'Failed to fetch dashboard data');
        }
        apiResponse.result(res, data?.data, httpStatusCodes.OK);
    } catch (error) {
        console.log("🚀 ~ getSupplierDashboard:IController= ~ error:", error);
        return apiResponse.error(res, 400, "Something went wrong");
    }
};

export const downloadDocumentFile: IController = async (req: any, res: any) => {
    try {
        const role = await getRoleWiseData(req.currentUser, db);

        if (![ROLES.VENDOR, ROLES.ADMIN, ROLES.BUYER, ROLES.STORE_MANAGER].includes(role?.role)) {
            return apiResponse.error(res, 400, "You are not authorized to perform this action");
        }

        const documentData = await getSupplierDocumentDetails(req.params.fileName);

        let supplierCodes = role?.supplier_codes?.split(',');

        if (role?.role === ROLES.VENDOR && !supplierCodes.includes(documentData?.supplier_code)) {
            return apiResponse.error(res, 400, "This document is not associated with your account");
        }
        const data: any = await downloadDocumentFileService(req.params.fileName, role);
        if (!data) {
            return apiResponse.error(res, httpStatusCodes.BAD_REQUEST, 'Failed to download document');
        }
        res.setHeader('Content-Disposition', `attachment; filename="${req.params.fileName}"`);
        res.setHeader('Content-Type', data.contentType || 'application/octet-stream');
        data.pipe(res);
    } catch (error) {
        console.log("🚀 ~ downloadDocumentFile:IController= ~ error:", error);
        return apiResponse.error(res, 400, "Something went wrong");
    }
};