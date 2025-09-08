import httpStatusCodes from "http-status-codes";
import apiResponse from "../../../../utils/apiResponse";
import scheduleService, { updateDeliveryScheduleService, createMultiPoDeliveryScheduleService, pohScheduleListService, reScheduleDeliveryService } from "./schedule.service";
import IController from "../../../../middlewares/currentUserHandler";
import csvParser from "csv-parser";
import fs from "fs";
import db from '../../../../db/index';
import { getRoleWiseData } from '../../../../utils/HelperQuery';
import { getPagination } from "../../../../utils/pagination";
import { generateExcelWorkbook } from "../../../../utils/apiUtils";
import { sendExcelFile } from "../../../../utils/apiResponse";
import config from "../../../../config/global.constants";
const { ROLES } = config;
import { deleteFileFromS3 } from "../../../../middlewares/multerConfig";

const getAll: IController = async (req, res) => {
  try {
    const poHeaders = await scheduleService.getSchedule(
      req.params.poNum,
      req.currentUser
    );
    apiResponse.result(res, poHeaders, httpStatusCodes.OK);
  } catch (error) {
    console.log({ error });
    apiResponse.error(res, httpStatusCodes.BAD_REQUEST, error);
  }
};

const getUsersSchedule: any = async (
  req: Express.Request | any,
  res: Express.Response | any
) => {
  try {
    const { poNum } = req.params;

    const data = await scheduleService.getUsersSchedule(req.currentUser, poNum);
    apiResponse.result(res, data, httpStatusCodes.OK);
  } catch (error) {
    console.log({ error });
    apiResponse.error(res, httpStatusCodes.BAD_REQUEST, error);
  }
};

const createSchedule: any = async (
  req: Express.Request | any,
  res: Express.Response | any
) => {
  try {
    const {
      scheduleType,
      deliveryDate,
      scheduleDetails,
      poNum,
      remark = "",
    } = req.body;
    const data: any = await scheduleService.create(
      req.currentUser,
      scheduleType,
      deliveryDate,
      scheduleDetails,
      poNum,
      remark
    );
    apiResponse.result(res, data, httpStatusCodes.OK);
  } catch (error) {
    apiResponse.error(res, httpStatusCodes.BAD_REQUEST, error);
  }
};

const uploadScheduleCsvData: any = async (
  req: Express.Request | any,
  res: Express.Response | any
) => {
  try {
    const csvData: any = await new Promise((resolve, reject) => {
      const results: any = [];
      fs.createReadStream(req.file.location)
        .pipe(csvParser())
        .on("data", (data) => results.push(data))
        .on("end", () => resolve(results))
        .on("error", (err) => {
          reject(err);
        });
    });

    const result = {
      poNum: csvData[0].poNum,
      scheduleType: csvData[0].scheduleType,
      deliveryDate: csvData[0].deliveryDate,
      remark: csvData[0].remark,
      scheduleDetails: csvData.map((item: any) => ({
        productCode: item.productCode,
        deliveryQuantity: parseInt(item.deliveryQuantity, 10),
      })),
    };

    const data: any = await scheduleService.create(
      req.currentUser,
      result?.scheduleType,
      result?.deliveryDate,
      result?.scheduleDetails,
      result?.poNum,
      result?.remark
    );
    apiResponse.result(res, data, httpStatusCodes.OK);

    //remove files from temp storage

    // fs.access(req.file.path, (err) => {
    //   console.log({ err });

    //   if (err) throw err;
    //   fs.unlinkSync(req.file.path);
    // });
    await deleteFileFromS3(req.file.location);
  } catch (error) {
    // fs.access(req.file.path, (err) => {
    //   console.log({ err });

    //   if (err) throw err;
    //   fs.unlinkSync(req.file.path);
    // });
    await deleteFileFromS3(req.file.location);
    apiResponse.error(res, 400, error || "invalid format of file");
  }
};

export const pohScheduleList: any = async (
  req: Express.Request | any,
  res: Express.Response | any
) => {
  try {
    const role = await getRoleWiseData(req.currentUser, db);
    const { limit, offset } = getPagination(req);
    const data: any = await pohScheduleListService({
      userId: req.currentUser,
      page: req.query.page,
      limit,
      offset,
    }, req.query, role);

    if (req.query.isExporting) {
      const { list_type } = req.query;
      if (data?.code === 0) {
        return apiResponse.error(res, httpStatusCodes.BAD_REQUEST, data?.message || 'No data found');
      }
      const sheetData = [
        {
          sheetName: 'Schedules',
          columns: [
            { header: 'Schedule ID', key: 'schedule_id', width: 15 },
            { header: 'PO Number', key: 'po_number', width: 20 },
            { header: 'PO Date', key: 'po_date', width: 20 },
            { header: 'Release Date', key: 'release_date', width: 20 },
            { header: 'DS Creation Date', key: 'created_at', width: 20 },
            ...(list_type === 'review' ? [{ header: 'Approved Date', key: 'approved_on', width: 20 }] : []),
            { header: 'Store Code', key: 'store_code', width: 15 },
            { header: 'Store Description', key: 'store_description', width: 30 },
            { header: 'Delivery To', key: 'delivery_to', width: 35 },
            { header: 'Vendor Code', key: 'supplier_code', width: 15 },
            { header: 'Vendor Name', key: 'supplier_company_name', width: 30 },
            { header: 'Proposed Delivery Date', key: 'propose_delivery_date', width: 20 },
            { header: 'Store Address Line 1', key: 'store_address1', width: 30 },
            { header: 'Store Address Line 2', key: 'store_address2', width: 30 },
            { header: 'Store Address Line 3', key: 'store_address3', width: 30 },
            { header: 'Store Address Line 4', key: 'store_address4', width: 30 },
            { header: 'Store City', key: 'store_city', width: 20 },
            { header: 'Store ZIP', key: 'store_zip', width: 15 },
            { header: 'Store State', key: 'store_state', width: 20 },
            { header: 'Store Country', key: 'store_country', width: 20 },
            { header: 'Delivery Task Status', key: 'delivery_task_status', width: 20 },
            { header: 'Elapse Time Supplier', key: 'elapse_time_supplier', width: 20 },
            ...(list_type === 'review' ? [{ header: 'Elapse Time Store', key: 'elapse_time_store', width: 20 }] : []),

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
          { filterName: 'scheduleIds', filterValue: req.query.scheduleIds },
          { filterName: 'poNumbers', filterValue: req.query.poNumbers?.join(', ') },
          { filterName: 'vendorCodes', filterValue: req.query.vendorCodes?.join(', ') },
          { filterName: 'storeCodes', filterValue: req.query.storeCodes?.join(', ') },
          { filterName: 'startDate', filterValue: req.query.startDate },
          { filterName: 'endDate', filterValue: req.query.endDate },
        ],
      });

      const workbook = generateExcelWorkbook(sheetData);
      const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
      const filename = `Schedules_Download_${timestamp}.xlsx`;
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
    apiResponse.result(res, data || [], httpStatusCodes.OK);
  } catch (error) {
    console.log({ error });
    apiResponse.error(res, httpStatusCodes.BAD_REQUEST, error);
  }
};

export const createMultipleDeliverySchedule = async (
  req: Express.Request | any,
  res: Express.Response | any
) => {
  try {
    const role = await getRoleWiseData(req.currentUser, db);
    if (role.role !== ROLES.VENDOR) {
      return apiResponse.error(res, 400, "You are not authorized to perform this action, Please login as vendor");
    }
    const data: any = await createMultiPoDeliveryScheduleService(req.body, role);
    if (data.code === 0) {
      return apiResponse.error(res, httpStatusCodes.BAD_REQUEST, data.message);
    }
    return apiResponse.result(res, data || [], httpStatusCodes.OK);
  } catch (error) {
    return apiResponse.error(res, httpStatusCodes.BAD_REQUEST, "Something went wrong.");
  }
}

export const updateDeliverySchedule = async (req: any, res: any) => {
  try {
    req.body.user = req.currentUser;
    const role = await getRoleWiseData(req.currentUser, db);
    if (req.body.status === 'pending' && role?.role !== ROLES.VENDOR) {
      return apiResponse.error(res, 400, "You are not authorized to perform this action, Please login as supplier");
    }
    if ((req.body.status === 'approved' || req.body.status === 'resubmitted') && ![ROLES.STORE_MANAGER].includes(role?.role)) {
      return apiResponse.error(res, 400, "You are not authorized to perform this action, Please login as store");
    }
    if ((req.body.status === 'resubmitted') && ![ROLES.VENDOR, ROLES.STORE_MANAGER].includes(role?.role)) {
      return apiResponse.error(res, 400, "You are not authorized to perform this action, Please login as store or supplier");
    }
    const data: any = await updateDeliveryScheduleService(req.body, role);
    if (data.code === 0) {
      return apiResponse.error(res, httpStatusCodes.BAD_REQUEST, data.message);
    }
    return apiResponse.result(res, data || [], httpStatusCodes.OK);
  } catch (error) {
    apiResponse.error(res, httpStatusCodes.BAD_REQUEST, `Something went wrong`);
  }
}

export const reScheduleDelivery = async (req: any, res: any) => {
  try {
    const role = await getRoleWiseData(req.currentUser, db);
    if (role.role !== ROLES.VENDOR) {
      return apiResponse.error(res, 400, "You are not authorized to perform this action, Please login as vendor");
    }
    const data: any = await reScheduleDeliveryService(req.body, role);
    apiResponse.result(res, data || [], httpStatusCodes.OK);
  } catch (error) {
    apiResponse.error(res, httpStatusCodes.BAD_REQUEST, 'Something went wrong');
  }
}

// export const resubmitDeliverySchedule = async (req: any, res: any) => {
//   try {
//     const data: any = await scheduleService.resubmitDeliveryScheduleService(req.body, req.currentUser);
//     apiResponse.result(res, data || [], httpStatusCodes.OK);
//   } catch (error) {
//     apiResponse.error(res, httpStatusCodes.BAD_REQUEST, error.message || error);
//   }
// }

export default {
  getAll,
  getUsersSchedule,
  createSchedule,
  uploadScheduleCsvData,
  pohScheduleList,
  createMultipleDeliverySchedule,
  updateDeliverySchedule,
  // resubmitDeliverySchedule
  reScheduleDelivery
};
