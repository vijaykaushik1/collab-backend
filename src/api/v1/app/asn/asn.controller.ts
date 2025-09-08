import httpStatusCodes from "http-status-codes";
import apiResponse from "../../../../utils/apiResponse";
// import IController from "../../../../middlewares/currentUserHandler";
// import csvParser from "csv-parser";
// import fs from "fs";
import asnService, { getAsnListService, createAsnService } from "./asn.service";
import { getPagination } from "../../../../utils/pagination";
import { generateExcelWorkbook } from "../../../../utils/apiUtils";
import { sendExcelFile } from "../../../../utils/apiResponse";
import config from '../../../../config/global.constants';
const { COMMON_PAGE_NO, COMMON_PAGE_SIZE } = config;
import { getRoleWiseData } from '../../../../utils/HelperQuery';
import db from "../../../../db";

const asnDetails = async (
  req: Express.Request | any,
  res: Express.Response | any
) => {
  try {
    const result = await asnService.getAsnDetails(
      req.params.schId,
      req.currentUser
    );
    apiResponse.result(res, result, httpStatusCodes.OK);
  } catch (error) {
    apiResponse.error(res, httpStatusCodes.BAD_REQUEST, error);
  }
};

const asnHeading = async (
  req: Express.Request | any,
  res: Express.Response | any
) => {
  try {
    const { page, limit } = req.query;
    const role: any = await getRoleWiseData(req.currentUser, db);
    const result = await asnService.asnHeading({
      userId: req.currentUser,
      page,
      limit,
    }, role);
    apiResponse.result(res, result, httpStatusCodes.OK);
  } catch (error) {
    apiResponse.error(res, httpStatusCodes.BAD_REQUEST, error);
  }
};
// createAsnService
const createAsn = async (
  req: Express.Request | any,
  res: Express.Response | any
) => {
  try {
    req.body.userId = req.currentUser.id;
    const result = await createAsnService(req.body, await getRoleWiseData(req.currentUser, db));
    return apiResponse.result(res, result, httpStatusCodes.OK);
  } catch (error) {
    return apiResponse.error(res, httpStatusCodes.BAD_REQUEST, error.message || error);
  }
};

export const getAsnList = async (
  req: Express.Request | any,
  res: Express.Response | any
) => {
  try {
    const { page, size } = req.query;
    const { limit, offset } = getPagination(req.query);
    const data: any = await getAsnListService({
      userId: req.currentUser,
      limit,
      offset,
      page: page ? page : COMMON_PAGE_NO,
      size: size ? size : COMMON_PAGE_SIZE,
      isExporting: req.query.isExporting,
    }, req, await getRoleWiseData(req.currentUser, db));
    if (req.query.isExporting) {
      if (data?.code === 0) {
        return apiResponse.error(res, httpStatusCodes.BAD_REQUEST, data?.message || 'No data found');
      }
      const sheetData = [
        {
          sheetName: 'ASN List',
          columns: [
            { header: 'ASN No', key: 'asn_no', width: 15 },
            { header: 'PO Number', key: 'po_number', width: 20 },
            { header: 'PO Date', key: 'po_date', width: 20 },
            { header: 'Store Code', key: 'store_code', width: 15 },
            { header: 'Supplier Code', key: 'supplier_code', width: 15 },
            { header: 'PO Expected Delivery Date', key: 'po_expected_delivery_date', width: 25 },
            { header: 'Confirm Delivery Date', key: 'confirm_delivery_date', width: 25 },
            { header: 'Release Date', key: 'release_date', width: 25 },
            { header: 'PO Net Value', key: 'po_net_value', width: 20 },
            { header: 'PO Total Quantity', key: 'po_total_qty', width: 20 },
            { header: 'Store Description', key: 'store_description', width: 30 },
            { header: 'Supplier Company Name', key: 'supplier_company_name', width: 30 },
            { header: 'Delivery Schedule ID', key: 'delivery_schedule_id', width: 20 },
            { header: 'Invoice ID', key: 'invoice_id', width: 15 },
            { header: 'Invoice Uploaded Date', key: 'invoice_uploaded_date', width: 25 },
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
          { filterName: 'asnIds', filterValue: req.query.asnIds },
          { filterName: 'poNumbers', filterValue: req.query.poNumbers?.join(', ') },
          { filterName: 'supplierCodes', filterValue: req.query.supplierCodes?.join(', ') },
          { filterName: 'storeCodes', filterValue: req.query.storeCodes?.join(', ') },
          { filterName: 'startDate', filterValue: req.query.startDate },
          { filterName: 'endDate', filterValue: req.query.endDate },
        ],
      });

      const workbook = generateExcelWorkbook(sheetData);
      const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
      const filename = `ASN_Download_${timestamp}.xlsx`;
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
    apiResponse.error(res, httpStatusCodes.BAD_REQUEST, error);
  }
}

// export const confirmAsn = async (
//   req: Express.Request | any,
//   res: Express.Response | any
// ) => {
//   try {
//     const result = await asnService.confirmAsnService(req.body);
//     apiResponse.result(res, result, httpStatusCodes.OK);
//   } catch (error) {
//     apiResponse.error(res, httpStatusCodes.BAD_REQUEST, error);
//   }
// }
export default {
  asnDetails,
  asnHeading,
  createAsn,
  getAsnList,
  // confirmAsn
};
