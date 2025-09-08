import httpStatusCodes from "http-status-codes";
import apiResponse from "../../../../utils/apiResponse";
import rtvHeaderService, { getRtvHeadersList } from "./rtv-header.service";
import IController from "../../../../middlewares/currentUserHandler";
import { getPagination } from "../../../../utils/pagination";
import { downloadRtvListService } from "./rtv-header.service";
import { generateExcelWorkbook } from "../../../../utils/apiUtils";
import { sendExcelFile } from "../../../../utils/apiResponse";
import { getRoleWiseData } from "../../../../utils/HelperQuery";
import db from "../../../../db/index";

export const getAll: IController = async (req: any, res) => {
  try {
    const { limit, offset } = getPagination(req);
    const rtvHeaders = await getRtvHeadersList(
      req.currentUser,
      req,
      limit,
      offset,
      parseInt(req.query.page as string),
      await getRoleWiseData(req.currentUser, db),
    );

    apiResponse.result(res, rtvHeaders, httpStatusCodes.OK);
  } catch (error) {
    return apiResponse.error(res, 400, "Something went wrong");
  }
};
const getKpiValues: IController = async (req: any, res) => {
  try {
    const kpiValue = await rtvHeaderService.getKpiValue(
      req.currentUser,
      req.query.fromDate,
      req.query.toDate,
      await getRoleWiseData(req.currentUser, db),
    );

    apiResponse.result(res, kpiValue, httpStatusCodes.OK);
  } catch (error) {
    return apiResponse.error(res, 400, "Something went wrong");
  }
};
const getFilterValues: IController = async (req: any, res) => {
  try {
    const pageId = Number(req.query.pageId);
    const kpiValue = await rtvHeaderService.getFilterValue(
      req.currentUser,
      pageId
    );

    apiResponse.result(res, kpiValue, httpStatusCodes.OK);
  } catch (error) {
    return apiResponse.error(res, 400, "Something went wrong");
  }
};

const getRtvStatusCount: IController = async (req: any, res) => {
  try {
    const role = await getRoleWiseData(req.currentUser, db);
    const rtvStatusCount = await rtvHeaderService.getRtvCount(req.currentUser, role);
    apiResponse.result(res, rtvStatusCount, httpStatusCodes.OK);
  } catch (error) {
    return apiResponse.error(res, 400, "Something went wrong");
  }
};

const rtvDetails: IController = async (req: any, res) => {
  try {
    const role = await getRoleWiseData(req.currentUser, db);
    const rtvDetails = await rtvHeaderService.rtvDetails(
      req.currentUser,
      req.params.rtvId,
      role
    );
    apiResponse.result(res, rtvDetails, httpStatusCodes.OK);
  } catch (error) {
    return apiResponse.error(res, 400, "Something went wrong");
  }
};

const rtvSchedule: IController = async (req: any, res) => {
  try {
    const rtvDetails = await rtvHeaderService.rtvSchedule(
      req.currentUser,
      req.params.rtvId
    );
    apiResponse.result(res, rtvDetails, httpStatusCodes.OK);
  } catch (error) {
    return apiResponse.error(res, 400, "Something went wrong");
  }
};

// rtvHeaders - RTV Number,	RTV Created Date,	Store Code,	Store Description,	Vendor Code,	Vendor Name,	RTV Quantity, RTV Total Cost,	RTV Cancel Date,	Return Reason Desc,
// rtvLines - RTV Number,	RTV Created Date,	Store Code,	Store Description, Product Code,	Product Description,	Barcode,	RTV Quantity,	Shipment Quantity,	RTV Unit Cost,	RTV Total Cost,

export const downloadRtvList: IController = async (req: any, res: any) => {
  try {
    const role = await getRoleWiseData(req.currentUser, db);
    const { is_header_only } = req.query;
    let filter = {};
    filter = {
      ...(req.query.rtvNumbers && { rtvNumbers: req.query.rtvNumbers }),
      ...(req.query.search && { search: decodeURIComponent(req.query.search) }),
      ...(req.query.storeCodes && { storeCodes: req.query.storeCodes }),
      ...(req.query.vendorCodes && { vendorCodes: req.query.vendorCodes }),
      ...(req.query.rtvStatus && { rtvStatus: req.query.rtvStatus }),
      ...(req.query.startDate && { startDate: req.query.startDate }),
      ...(req.query.endDate && { endDate: req.query.endDate }),
      ...(req.query.is_header_only && { is_header_only: req.query.is_header_only }),
    }
    const rtvData = await downloadRtvListService(role, filter);
    if (rtvData.code === 0) {
      return apiResponse.error(res, 400, rtvData.message);
    }
    const sheetData = [
      {
        sheetName: 'RTV Header',
        columns: [
          { header: 'RTV Number', key: 'rtvNumber', width: 20 },
          { header: 'RTV Created Date', key: 'rtvCreatedDate', width: 20 },
          { header: 'Store Code', key: 'storeCode', width: 15 },
          { header: 'Store Description', key: 'storeDescription', width: 30 },
          { header: 'Vendor Code', key: 'vendorCode', width: 15 },
          { header: 'Vendor Name', key: 'vendorName', width: 30 },
          { header: 'Return Reason Desc', key: 'returnReasonDesc', width: 30 },
        ],
        rows: rtvData.data.rtvHeaders || [],
      },
    ];


    if (is_header_only === false || is_header_only === undefined) {
      sheetData.push({
        sheetName: 'RTV Line',
        columns: [
          { header: 'RTV Number', key: 'rtvNumber', width: 20 },
          { header: 'RTV Created Date', key: 'rtvCreatedDate', width: 20 },
          { header: 'Store Code', key: 'storeCode', width: 15 },
          { header: 'Store Description', key: 'storeDescription', width: 30 },
          { header: 'Product Code', key: 'productCode', width: 20 },
          { header: 'Product Description', key: 'productDescription', width: 30 },
          { header: 'Barcode', key: 'barcode', width: 20 },
          { header: 'RTV Quantity', key: 'rtvQuantity', width: 15 },
          { header: 'Shipment Quantity', key: 'shipmentQty', width: 20 },
          { header: 'RTV Unit Cost', key: 'rtvUnitCost', width: 15 },
          { header: 'RTV Total Cost', key: 'rtvTotalCost', width: 20 },
        ],
        rows: rtvData.data.rtvLines || [],
      })
    }
    sheetData.push({
      sheetName: 'Filters',
      columns: [
        { header: 'Filter Name', key: 'filterName', width: 20 },
        { header: 'Filter Value', key: 'filterValue', width: 30 },
      ],
      rows: [
        { filterName: 'is_exporting_all', filterValue: req.query.is_exporting_all },
        { filterName: 'rtv_status', filterValue: req.query.rtv_status },
        { filterName: 'is_header_only', filterValue: req.query.is_header_only },
        { filterName: 'search', filterValue: req.query.search },
        { filterName: 'rtvNumbers', filterValue: req.query.rtvNumbers?.join(', ') },
        { filterName: 'vendorCodes', filterValue: req.query.vendorCodes?.join(', ') },
        { filterName: 'storeCodes', filterValue: req.query.storeCodes?.join(', ') },
        { filterName: 'startDate', filterValue: req.query.startDate },
        { filterName: 'endDate', filterValue: req.query.endDate },
      ],
    });

    const workbook = await generateExcelWorkbook(sheetData);
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
    const filename = `RTV_Download_${timestamp}.xlsx`;
    sheetData.forEach((sheet, index) => {
      const worksheet = workbook.getWorksheet(index + 1);
      const headerRow = worksheet.getRow(1);

      headerRow.eachCell((cell) => {
        // Set the background color to sky blue
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: '000080' }, // Sky blue color
        };

        // Set font color to white and make it bold
        cell.font = {
          bold: true,              // Make text bold
          color: { argb: 'FFFFFF' }, // White text
        };

        // Optionally center-align the header text
        cell.alignment = {
          horizontal: 'center',
          vertical: 'middle',
        };
      });

      headerRow.commit(); // Commit the changes to the row
    });
    await sendExcelFile(res, workbook, filename);
  } catch (error) {
    console.log("🚀 ~ constdownloadRtvList:IController= ~ error:", error)
    return apiResponse.error(res, 400, "Something went wrong");
  }
}

export default {
  getAll,
  rtvDetails,
  rtvSchedule,
  getRtvStatusCount,
  getKpiValues,
  getFilterValues,
};
