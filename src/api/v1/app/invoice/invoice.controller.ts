import httpStatusCodes from "http-status-codes";
import AdmZip from "adm-zip";
import apiResponse from "../../../../utils/apiResponse";
import { getPagination, getFilterData } from "../../../../utils/pagination";
import db from '../../../../db/index';
import invoiceService, { getInvoiceListService, getInvoiceDocumentService, createMultiPoDeliveryInvoiceService, getAllFilesListOfInvoiceService, getAllInvoiceDocService } from "./invoice.service";
import { generateExcelWorkbook, uploadMultiFilesService, getDocService, streamToBuffer } from "../../../../utils/apiUtils";
import { sendExcelFile } from "../../../../utils/apiResponse";
import { getRoleWiseData } from '../../../../utils/HelperQuery';
import config from '../../../../config/global.constants';
const { ROLES, PO_INVOICES_FOLDER } = config;

const getInvoiceDetails = async (
  req: Express.Request | any,
  res: Express.Response | any
) => {
  try {
    const { poNumber } = req.params;
    const data = await invoiceService.getInvoiceDetails(
      poNumber,
      req.currentUser
    );
    apiResponse.result(res, data, httpStatusCodes.OK);
  } catch (error) {
    apiResponse.error(res, 400, error || "Something went wrong");
  }
};

export const createMultiPoDeliveryInvoice = async (
  req: any,
  res: any
) => {
  try {
    const role = await getRoleWiseData(req.currentUser, db);
    if (![ROLES.VENDOR].includes(role?.role)) {
      return apiResponse.error(res, 400, "You are not authorized to perform this action, Please login as vendor/supplier");
    }
    const data: any = await createMultiPoDeliveryInvoiceService(req.body.invoices, req.currentUser, role);
    apiResponse.result(res, data, httpStatusCodes.OK);
  } catch (error) {
    console.log("🚀 ~ error:", error);
    if (['PO_SCHEDULE_NOT_FOUND', 'DELIVERY_TASK_NOT_APPROVED', 'INVOICE_ALREADY_EXISTS', 'GRN_ALREADY_EXISTS'].includes(error?.type)) {
      apiResponse.error(res, 400, error.message);
    } else {
      apiResponse.error(res, 400, "Something went wrong");
    }
  }
}

export const uploadMultipleDocumentFiles = async (req: any, res: any) => {
  try {
    const data = await uploadMultiFilesService(req, PO_INVOICES_FOLDER);
    apiResponse.result(res, data, httpStatusCodes.OK);
  } catch (error) {
    apiResponse.error(res, 400, error.message || "Something went wrong");
  }
}

export const getInvoiceList = async (req: any, res: any) => {
  try {
    const { limit, offset } = getPagination(req);
    const filters = getFilterData(req);
    const data: any = await getInvoiceListService(
      filters,
      limit,
      offset,
      parseInt(req.query.page as string),
      await getRoleWiseData(req.currentUser, db),
      req
    );
    if (req.query.isExporting) {
      if (data?.code === 0) {
        return apiResponse.error(res, httpStatusCodes.BAD_REQUEST, data?.message || 'No data found');
      }
      const sheetData = [
        {
          sheetName: 'Invoices',
          columns: [
            { header: 'ID', key: 'id', width: 15 },
            { header: 'PO Number', key: 'po_number', width: 20 },
            { header: 'PO Creation Date', key: 'created_at', width: 20 },
            { header: 'Supplier Code', key: 'supplier_code', width: 15 },
            { header: 'Store Code', key: 'store_code', width: 15 },
            { header: 'Store Description', key: 'store_description', width: 30 },
            { header: 'No. Of Documents', key: 'total_files', width: 20 },
            { header: 'Supplier Company Name', key: 'supplier_company_name', width: 30 },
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
      const filename = `Invoices_Download_${timestamp}.xlsx`;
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
    return apiResponse.error(res, 400, error.message);
  }
}

export const downloadDocumentFile = async (req: any, res: any) => {
  try {
    const role = await getRoleWiseData(req.currentUser, db);
    if (![ROLES.VENDOR, ROLES.ADMIN, ROLES.BUYER, ROLES.STORE_MANAGER].includes(role?.role)) {
      return apiResponse.error(res, 400, "You are not authorized to perform this action");
    }
    const documentData = await getInvoiceDocumentService(req.params.fileName, role);
    if (!documentData) {
      return apiResponse.error(res, httpStatusCodes.BAD_REQUEST, 'Document not found');
    }
    const fileData: any = await getDocService(PO_INVOICES_FOLDER, documentData.unique_document_name);
    if (!fileData) {
      return apiResponse.error(res, httpStatusCodes.BAD_REQUEST, 'Failed to download document');
    }
    res.setHeader('Content-Disposition', `attachment; filename="${documentData.invoice_document}"`);
    res.setHeader('Content-Type', fileData.contentType || 'application/pdf');
    res.setHeader('Access-Control-Expose-Headers', 'Content-Disposition');
    fileData?.Body?.pipe(res);
  } catch (error) {
    console.log("🚀 ~ downloadDocumentFile:IController= ~ error:", error);
    return apiResponse.error(res, 400, "Something went wrong");
  }
}

export const getAllFilesListOfInvoice: any = async (req: any, res: any) => {
  try {
    const role = await getRoleWiseData(req.currentUser, db);
    if (![ROLES.VENDOR, ROLES.ADMIN, ROLES.BUYER, ROLES.STORE_MANAGER].includes(role?.role)) {
      return apiResponse.error(res, 400, "You are not authorized to perform this action");
    }
    const { invoiceId } = req.params;
    const files = await getAllFilesListOfInvoiceService(role, invoiceId);
    if (files.code === 0) {
      return apiResponse.error(res, 400, files.message);
    }
    return apiResponse.result(res, files?.data, httpStatusCodes.OK);
  } catch (error) {
    return apiResponse.error(res, 400, "Something went wrong");
  }
}

export const downloadAllInvoiceDocuments = async (req: any, res: any) => {
  try {
    const role = await getRoleWiseData(req.currentUser, db);
    if (![ROLES.VENDOR, ROLES.ADMIN, ROLES.BUYER, ROLES.STORE_MANAGER].includes(role?.role)) {
      return apiResponse.error(res, 400, "You are not authorized to perform this action");
    }
    const { invoiceId } = req.params;
    const files = await getAllInvoiceDocService(invoiceId, role);
    if (!files) {
      return apiResponse.error(res, 400, 'No documents found');
    }
    const zip = new AdmZip();
    await Promise.all(files.map(async (file: any) => {
      const fileData = await getDocService(PO_INVOICES_FOLDER, file.unique_document_name);
      if (fileData && fileData.Body) {
        const buffer = await streamToBuffer(fileData.Body as any);
        zip.addFile(file.invoice_document, buffer);
      }
    }));
    const zipContent = zip.toBuffer();
    res.setHeader('Content-Disposition', `attachment; filename="Invoices_Download_${new Date().toISOString()}.zip"`);
    res.setHeader('Content-Type', 'application/zip');
    res.send(zipContent);
  } catch (error) {
    return apiResponse.error(res, 400, "Something went wrong");
  }
}

export default {
  getInvoiceDetails,
  uploadMultipleDocumentFiles,
  createMultiPoDeliveryInvoice,
  getInvoiceList,
};
