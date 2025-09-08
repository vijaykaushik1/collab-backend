import { getRoleWiseData } from '../../../../utils/HelperQuery';
import httpStatusCodes from "http-status-codes";
import apiResponse from "../../../../utils/apiResponse";
import { getCheckListService, getPoListService, getDeductionListService, getDeductionDetailsService } from "./payment.service";
import db from "../../../../db";
import { getPagination } from "../../../../utils/pagination";
import IController from "../../../../middlewares/currentUserHandler";
import { generateExcelWorkbook } from "../../../../utils/apiUtils";
import { sendExcelFile } from "../../../../utils/apiResponse";

export const getCheckList: IController = async (req: any, res: any) => {
    try {
        const { limit, offset } = getPagination(req);
        const data: any = await getCheckListService(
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
                    sheetName: 'Check List',
                    columns: [
                        { header: 'Check Number', key: 'check_no', width: 20 },
                        { header: 'PO Number', key: 'po_number', width: 20 },
                        { header: 'Invoice Number', key: 'invoice_number', width: 20 },
                        { header: 'Vendor Bill Number', key: 'vendor_bill_number', width: 30 },
                        { header: 'Supplier Code', key: 'supplier_code', width: 15 },
                        { header: 'Supplier Company Name', key: 'supplier_company_name', width: 30 },
                        { header: 'Name on Print', key: 'name_on_print', width: 30 },
                        { header: 'Store Code', key: 'store_code', width: 15 },
                        { header: 'Store Description', key: 'store_description', width: 30 },
                        { header: 'PRG Company Name', key: 'prg_company_name', width: 30 },
                        { header: 'Collection Site', key: 'collection_site', width: 30 },
                        { header: 'Delivery Date', key: 'delivery_date', width: 20 },
                        { header: 'Date Transmitted', key: 'date_transmitted', width: 20 },
                        { header: 'Date Released to Supplier', key: 'date_released_to_supplier', width: 30 },
                        { header: 'Payment Status', key: 'payment_status', width: 20 },
                        { header: 'Received By', key: 'received_by', width: 30 },
                        { header: 'Bill Total Amount', key: 'bill_total_amount', width: 20 },
                        { header: 'Received Amount', key: 'received_amount', width: 20 },
                        { header: 'Purchase Price Variance VAT In', key: 'purchase_price_variance_vat_in', width: 30 },
                        { header: 'Withholding Tax', key: 'withholding_tax', width: 20 },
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
                    { filterName: 'Check Numbers', filterValue: req.query.scheduleIds },
                    { filterName: 'PO Numbers', filterValue: req.query.poNumbers?.join(', ') },
                    { filterName: 'Supplier Codes', filterValue: req.query.supplierCodes?.join(', ') },
                    { filterName: 'Store Codes', filterValue: req.query.storeCodes?.join(', ') },
                    { filterName: 'Start Date', filterValue: req.query.startDate },
                    { filterName: 'End Date', filterValue: req.query.endDate },
                ],
            });

            const workbook = generateExcelWorkbook(sheetData);
            const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
            const filename = `Checks_Download_${timestamp}.xlsx`;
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
        console.log("🚀 ~ getCheckList:IController= ~ error:", error)
        return apiResponse.error(res, 400, "Something went wrong");
    }
};

export const getPoList: IController = async (req: any, res: any) => {
    try {
        const { limit, offset } = getPagination(req);
        const data: any = await getPoListService(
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
                    sheetName: 'PO List',
                    columns: [
                        { header: 'PO Number', key: 'po_number', width: 20 },
                        { header: 'Supplier Company Name', key: 'supplier_company_name', width: 30 },
                        { header: 'Invoice Number', key: 'invoice_number', width: 30 },
                        { header: 'Vendor Bill Number', key: 'vendor_bill_number', width: 30 },
                        { header: 'Other Invoice Number', key: 'other_invoice_number', width: 30 },
                        { header: 'Store Code', key: 'store_code', width: 15 },
                        { header: 'Store Description', key: 'store_description', width: 30 },
                        { header: 'Supplier Code', key: 'supplier_code', width: 15 },
                        { header: 'PRG Company Name', key: 'prg_company_name', width: 30 },
                        { header: 'Check Number', key: 'check_no', width: 20 },
                        { header: 'Name on Print', key: 'name_on_print', width: 30 },
                        { header: 'Date Transmitted', key: 'date_transmitted', width: 20 },
                        { header: 'Received Date', key: 'received_date', width: 20 },
                        { header: 'Payment Status', key: 'payment_status', width: 20 },
                        { header: 'Collection Site', key: 'collection_site', width: 30 },
                        { header: 'Received By', key: 'received_by', width: 30 },
                        { header: 'Bill Total Amount', key: 'bill_total_amount', width: 20 },
                        { header: 'Received Amount', key: 'received_amount', width: 20 },
                        { header: 'Purchase Price Variance VAT In', key: 'purchase_price_variance_vat_in', width: 30 },
                        { header: 'Withholding Tax', key: 'withholding_tax', width: 20 },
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
                    { filterName: 'PO Numbers', filterValue: req.query.poNumbers?.join(', ') },
                    { filterName: 'Supplier Codes', filterValue: req.query.supplierCodes?.join(', ') },
                    { filterName: 'Store Codes', filterValue: req.query.storeCodes?.join(', ') },
                    { filterName: 'Start Date', filterValue: req.query.startDate },
                    { filterName: 'End Date', filterValue: req.query.endDate },
                ],
            });

            const workbook = generateExcelWorkbook(sheetData);
            const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
            const filename = `POs_Download_${timestamp}.xlsx`;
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
        console.log("🚀 ~ getPoList:IController= ~ error:", error)
        return apiResponse.error(res, 400, "Something went wrong");
    }
};


export const getDeductionList: IController = async (req: any, res: any) => {
    try {
        const { limit, offset } = getPagination(req);
        const data: any = await getDeductionListService(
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
                    sheetName: 'Deduction list',
                    columns: [
                        { header: 'Deduction Type', key: 'deduction_type', width: 25 },
                        { header: 'Reference Number', key: 'reference_number', width: 30 },
                        { header: 'PO NUMBER', key: 'po_number', width: 30 },
                        { header: 'Invoice Number', key: 'invoice_number', width: 20 },
                        { header: 'Vendor Bill Number', key: 'vendor_bill_number', width: 30 },
                        { header: 'Check Number', key: 'check_no', width: 20 },
                        { header: 'Bill Total Amount', key: 'bill_total_amount', width: 20 },
                        { header: 'Deduction', key: 'deduction', width: 15 },
                        { header: 'VAT 12 Percent', key: 'vat12_percent', width: 20 },
                        { header: 'Deduction Withholding Tax', key: 'deduction_withholding_tax', width: 25 },
                        { header: 'Received Amount', key: 'received_amount', width: 20 },
                        { header: 'Purchase Price Variance VAT In', key: 'purchase_price_variance_vat_in', width: 30 },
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
                    { filterName: 'checkNumbers', filterValue: req.query.checkNumbers?.join(', ') },
                    { filterName: 'poNumbers', filterValue: req.query.poNumbers?.join(', ') },
                    { filterName: 'supplierCodes', filterValue: req.query.supplierCodes?.join(', ') },
                    { filterName: 'storeCodes', filterValue: req.query.storeCodes?.join(', ') },
                    { filterName: 'startDate', filterValue: req.query.startDate },
                    { filterName: 'endDate', filterValue: req.query.endDate },
                ],
            });

            const workbook = generateExcelWorkbook(sheetData);
            const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
            const filename = `Deductions_Download_${timestamp}.xlsx`;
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
        console.log("🚀 ~ getDeductionList:IController= ~ error:", error)
        return apiResponse.error(res, 400, "Something went wrong");
    }
};


export const getDeductionDetail: IController = async (req: any, res: any) => {
    try {
        const { limit, offset } = getPagination(req);
        const data: any = await getDeductionDetailsService(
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
                    sheetName: 'Deduction Details',
                    columns: [
                        { header: 'Check Number', key: 'check_no', width: 20 },
                        { header: 'PO Number', key: 'po_number', width: 30 },
                        { header: 'Invoice Number', key: 'invoice_number', width: 20 },
                        { header: 'Paid Amount', key: 'paid_amount', width: 20 },
                        { header: 'Vendor Bill Number', key: 'vendor_bill_number', width: 30 },
                        { header: 'Bill Total Amount', key: 'bill_total_amount', width: 20 },
                        { header: 'Received Amount', key: 'received_amount', width: 20 },
                        { header: 'Purchase Price Variance VAT In', key: 'purchase_price_variance_vat_in', width: 30 },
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
                    { filterName: 'checkNumbers', filterValue: req.query.checkNumbers?.join(', ') },
                    { filterName: 'poNumbers', filterValue: req.query.poNumbers?.join(', ') },
                    { filterName: 'supplierCodes', filterValue: req.query.supplierCodes?.join(', ') },
                    { filterName: 'storeCodes', filterValue: req.query.storeCodes?.join(', ') },
                    { filterName: 'startDate', filterValue: req.query.startDate },
                    { filterName: 'endDate', filterValue: req.query.endDate },
                ],
            });

            const workbook = generateExcelWorkbook(sheetData);
            const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
            const filename = `Deduction_Details_Download_${timestamp}.xlsx`;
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
        console.log("🚀 ~ getDeductionDetail:IController= ~ error:", error)
        return apiResponse.error(res, 400, "Something went wrong");
    }
};