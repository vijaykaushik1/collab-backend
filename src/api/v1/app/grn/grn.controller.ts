import { getRoleWiseData } from '../../../../utils/HelperQuery';
import httpStatusCodes from "http-status-codes";
import apiResponse from "../../../../utils/apiResponse";
import { getDeliveredListService, getDeliveredDetailsService, getPendingListService } from "./grn.service";
import db from "../../../../db";
import { getPagination } from "../../../../utils/pagination";
import IController from "../../../../middlewares/currentUserHandler";
import { generateExcelWorkbook } from "../../../../utils/apiUtils";
import { sendExcelFile } from "../../../../utils/apiResponse";


export const getDeliveredList: IController = async (req: any, res: any) => {
    try {
        const { limit, offset } = getPagination(req);
        const data: any = await getDeliveredListService(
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
                    sheetName: 'Delivered List',
                    columns: [
                        { header: 'VO Transaction Number', key: 'vo_trans_no', width: 25 },
                        { header: 'PO Transaction Number', key: 'po_trans_no', width: 25 },
                        { header: 'Supplier Code', key: 'supplier_code', width: 15 },
                        { header: 'Supplier Company Name', key: 'supplier_company_name', width: 30 },
                        { header: 'Store Code', key: 'store_code', width: 15 },
                        { header: 'Store Description', key: 'store_description', width: 30 },
                        { header: 'PO Number', key: 'po_number', width: 20 },
                        { header: 'PO Creation Date', key: 'po_creation_date', width: 25 },
                        { header: 'GR Date', key: 'gr_date', width: 25 },
                        { header: 'Days Taken to Deliver', key: 'days_taken_to_deliver', width: 25 },
                        { header: 'PO Quantity', key: 'po_qty', width: 20 },
                        { header: 'Received Quantity', key: 'received_qty', width: 20 },
                        { header: 'PO Value', key: 'po_value', width: 20 },
                        { header: 'Received Total Cost', key: 'received_total_cost', width: 25 },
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
                    { filterName: 'InvoicesIds', filterValue: req.query.InvoicesIds },
                    { filterName: 'poNumbers', filterValue: req.query.poNumbers?.join(', ') },
                    { filterName: 'supplierCodes', filterValue: req.query.supplierCodes?.join(', ') },
                    { filterName: 'storeCodes', filterValue: req.query.storeCodes?.join(', ') },
                    { filterName: 'startDate', filterValue: req.query.startDate },
                    { filterName: 'endDate', filterValue: req.query.endDate },
                ],
            });

            const workbook = generateExcelWorkbook(sheetData);
            const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
            const filename = `GRN_Delivered_Download_${timestamp}.xlsx`;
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
        console.log("🚀 ~ getDeliveredList:IController= ~ error:", error)
        return apiResponse.error(res, 400, "Something went wrong");
    }
};

export const getDeliveredDetails: IController = async (req: any, res: any) => {
    try {
        const { limit, offset } = getPagination(req);
        const data: any = await getDeliveredDetailsService(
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
                    sheetName: 'Delivered Details',
                    columns: [
                        { header: 'VO Transaction Number', key: 'vo_trans_no', width: 25 },
                        { header: 'Product Code', key: 'product_code', width: 20 },
                        { header: 'PO Total Quantity', key: 'po_total_qty', width: 20 },
                        { header: 'GR Quantity', key: 'gr_quantity', width: 20 },
                        { header: 'PO Total Cost', key: 'po_total_cost', width: 20 },
                        { header: 'GR Total Cost', key: 'gr_total_cost', width: 20 },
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
                    { filterName: 'InvoicesIds', filterValue: req.query.scheduleIds },
                    { filterName: 'poNumbers', filterValue: req.query.poNumbers?.join(', ') },
                    { filterName: 'supplierCodes', filterValue: req.query.supplierCodes?.join(', ') },
                    { filterName: 'storeCodes', filterValue: req.query.storeCodes?.join(', ') },
                    { filterName: 'startDate', filterValue: req.query.startDate },
                    { filterName: 'endDate', filterValue: req.query.endDate },
                ],
            });

            const workbook = generateExcelWorkbook(sheetData);
            const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
            const filename = `GRN_Delivered_Details_Download_${timestamp}.xlsx`;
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
        console.log("🚀 ~ getDeliveredDetails:IController= ~ error:", error)
        return apiResponse.error(res, 400, "Something went wrong");
    }
}

export const getPendingList: IController = async (req: any, res: any) => {
    try {
        const { limit, offset } = getPagination(req);
        const data: any = await getPendingListService(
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
                    sheetName: 'Pending List',
                    columns: [
                        { header: 'PO Number', key: 'po_number', width: 20 },
                        { header: 'PO Date', key: 'po_date', width: 20 },
                        { header: 'Supplier Code', key: 'supplier_code', width: 15 },
                        { header: 'Supplier Company Name', key: 'supplier_company_name', width: 30 },
                        { header: 'Store Code', key: 'store_code', width: 15 },
                        { header: 'Store Description', key: 'store_description', width: 30 },
                        { header: 'PO Quantity', key: 'po_qty', width: 20 },
                        { header: 'PO Value', key: 'po_value', width: 20 },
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
                    { filterName: 'InvoicesIds', filterValue: req.query.scheduleIds },
                    { filterName: 'poNumbers', filterValue: req.query.poNumbers?.join(', ') },
                    { filterName: 'supplierCodes', filterValue: req.query.supplierCodes?.join(', ') },
                    { filterName: 'storeCodes', filterValue: req.query.storeCodes?.join(', ') },
                    { filterName: 'startDate', filterValue: req.query.startDate },
                    { filterName: 'endDate', filterValue: req.query.endDate },
                ],
            });

            const workbook = generateExcelWorkbook(sheetData);
            const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
            const filename = `GRN_Pending_Download_${timestamp}.xlsx`;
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
        console.log("🚀 ~ getPendingList:IController= ~ error:", error)
        return apiResponse.error(res, 400, "Something went wrong");
    }
};