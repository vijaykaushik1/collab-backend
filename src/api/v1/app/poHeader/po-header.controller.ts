import httpStatusCodes from "http-status-codes";
import * as puppeteer from "puppeteer";
import apiResponse from "../../../../utils/apiResponse";
import { getPoTrackingByPoNumber } from "./po-header.service";
import IController from "../../../../middlewares/currentUserHandler";
import { getPagination, getFilterData } from "../../../../utils/pagination";
import { Views } from "../../../../views";
import AdmZip from "adm-zip";
import { getRoleWiseData } from "../../../../utils/HelperQuery";
import db from "../../../../db";
import { generateExcelWorkbook } from "../../../../utils/apiUtils";
import { sendExcelFile } from "../../../../utils/apiResponse";
import poHeaderService, { getAllService, exportPoService, getMasterPoRatingService, addPoRatingService, getPoRatingService, confirmMultiPoService, poDetailsService } from "./po-header.service";
import config from "../../../../config/global.constants";
const { ROLES } = config;

export const getAll: IController = async (req: any, res: any) => {
  try {
    const role = await getRoleWiseData(req.currentUser, db);

    const { limit, offset } = getPagination(req);
    const data = await getAllService(
      getFilterData(req),
      limit,
      offset,
      parseInt(req.query.page as string),
      role,
      req,
    );
    apiResponse.result(res, data, httpStatusCodes.OK);
  } catch (error) {
    console.log("🚀 ~ constgetAll:IController= ~ error:", error)
    return apiResponse.error(res, 400, "Something went wrong");
  }
};

export const confirmMultiPo: IController = async (req: any, res: any) => {
  try {
    const data = await confirmMultiPoService(
      getFilterData(req),
      await getRoleWiseData(req.currentUser, db),
      req,
    );
    apiResponse.result(res, data, httpStatusCodes.OK);
  } catch (error) {
    console.log("🚀 ~ confirmMultiPo:IController= ~ error:", error)
    return apiResponse.error(res, 400, "Something went wrong");
  }
};

export const getById: IController = async (req: any, res: any) => {
  try {
    const role = await getRoleWiseData(req.currentUser, db);
    const poHeaders: any = await poHeaderService.getById(
      req.params.id,
      req.currentUser
    );

    poHeaders.poTracking = await getPoTrackingByPoNumber(req.params.id, role);
    apiResponse.result(res, poHeaders, httpStatusCodes.OK);
  } catch (error) {
    console.log("🚀 ~ constgetById:IController= ~ error:", error)
    return apiResponse.error(res, 400, "Something went wrong");
  }
};

export const poDetails: IController = async (req: any, res: any) => {
  try {
    const role = await getRoleWiseData(req.currentUser, db);
    const poHeaders: any = await poDetailsService(
      req.params.id,
      req.currentUser,
      role
    );
    apiResponse.result(res, poHeaders, httpStatusCodes.OK);
  } catch (error) {
    console.log("🚀 ~ constgetById:IController= ~ error:", error)
    return apiResponse.error(res, 400, "Something went wrong");
  }
};

export const generatePdfFile: IController = async (req, res) => {
  let browser: any
  try {
    const poNumbers = req.params.poNumber.split(",");
    const zip = new AdmZip();

    // const browserWSEndpoint = await browser.wsEndpoint();
    const poHeaders = [];
    for (let i = 0; i < poNumbers.length; i++) {
      poHeaders.push(
        await poHeaderService.getById(poNumbers[i], req.currentUser)
      );
    }


    if (poHeaders) {
      browser = await puppeteer.launch({
        headless: true,
        args: ["--no-sandbox", "--disable-setuid-sandbox"],
        ignoreDefaultArgs: ["--disable-extensions"],
      });

      try {
        // Launch Puppeteer browser instance with additional options
        if (poHeaders.length > 1) {
          const pdfBuffers = await Promise.all(
            poHeaders.map(async (poHeader, j) => {
              const page = await browser.newPage();
              await page.setContent(
                Views.reviewPoPdf(poHeader?.po[0], poHeader?.units),
                { waitUntil: 'networkidle0' }
              );
              const pdfBuffer = await page.pdf({ format: "A4" });
              await page.close();
              return { name: `${poNumbers[j]}.pdf`, buffer: pdfBuffer };
            })
          );

          // Add all PDFs to the zip
          pdfBuffers.forEach(({ name, buffer }) => {
            zip.addFile(name, buffer, "po pdf");
          });
          res.set({
            'Access-Control-Expose-Headers': 'Content-Disposition',
            "Content-Type": "application/zip",
            "Content-Disposition": `attachment; filename="PO.zip"`,
          });
          res.send(zip.toBuffer());
        } else {
          let page: any = await browser.newPage();

          await page.setContent(
            Views.reviewPoPdf(poHeaders?.[0]?.po[0], poHeaders?.[0]?.units), { waitUntil: 'networkidle0' }
          );

          let pdfBuffer: any = await page.pdf({ format: "A4" });
          // await browser.disconnect();
          res.set({
            'Access-Control-Expose-Headers': 'Content-Disposition',
            "Content-Type": "application/pdf",
            "Content-Disposition": `attachment; filename="PO-${poNumbers[0]}.pdf"`,
          });
          res.send(pdfBuffer);
        }
      } catch (error) {
        console.error("Error generating PDF:", error);
        res.status(400).send("Error generating PDF");
      } finally {
        if (browser) await browser.close();
      }
    }
  } catch (error) {
    console.log({ error });
    res.status(400).send("Error generating PDF");
  }
};

export const confirmNewOrder = async (req: any, res: any) => {
  try {
    const role = await getRoleWiseData(req.currentUser, db);
    if (role?.role !== ROLES.VENDOR) {
      return apiResponse.error(res, 400, "You are not authorized to confirm the order, please login as vendor/supplier");
    }
    const confirmation: any = await poHeaderService.confirmNewOrderService(req);
    if (confirmation.code === 1) {
      apiResponse.result(res, confirmation, httpStatusCodes.OK);
    } else {
      apiResponse.error(res, httpStatusCodes.BAD_REQUEST, confirmation.message);
    }
  } catch (error) {
    console.error(error);
    return apiResponse.error(res, 400, "Something went wrong");
  }
}


export const getPoTracking: IController = async (req: any, res: any) => {
  try {
    const role = await getRoleWiseData(req.currentUser, db);
    const poTracking = await getPoTrackingByPoNumber(
      req.params.id, role
    );
    apiResponse.result(res, poTracking, httpStatusCodes.OK);
  } catch (error) {
    console.error(error);
    return apiResponse.error(res, 400, "Something went wrong");
  }
};

export const exportPo = async (req: any, res: any) => {
  try {
    const poHeaders = await exportPoService(getFilterData(req), await getRoleWiseData(req.currentUser, db),
      req);
    if (poHeaders?.code === 0) {
      return apiResponse.error(res, 400, poHeaders.message);
    }
    const sheetData = [
      {
        sheetName: 'PO Header',
        columns: [
          { header: 'PO Number', key: 'poNumber', width: 20 },
          { header: 'PO Creation Date', key: 'poCreationDate', width: 20 },
          { header: 'Store Code', key: 'storeCode', width: 15 },
          { header: 'Store Description', key: 'storeDescription', width: 30 },
          { header: 'Vendor Code', key: 'supplierCode', width: 15 },
          { header: 'Vendor Name', key: 'supplierName', width: 30 },
          { header: 'PO Released Date', key: 'poReleasedDate', width: 20 },
          { header: 'PO Total Qty', key: 'poTotalQty', width: 15 },
          { header: 'PO Value Cost Incl Taxes', key: 'poValueCostInclTaxes', width: 25 },
          { header: 'PO Status', key: 'poStatus', width: 15 },
          { header: 'PO Notes1', key: 'poNotes1', width: 30 },
          { header: 'PO Notes2', key: 'poNotes2', width: 30 },
        ],
        rows: poHeaders.data.poHeaders || [],
      },
    ];


    if (req.query.isHeaderOnly === false || req.query.isHeaderOnly === undefined) {
      sheetData.push({
        sheetName: 'PO Line',
        columns: [
          { header: 'PO Number', key: 'poNumber', width: 20 },
          { header: 'PO Creation Date', key: 'poCreationDate', width: 20 },
          { header: 'Product Code', key: 'productCode', width: 20 },
          { header: 'Barcode', key: 'unique_product_code', width: 20 },
          { header: 'Product Description', key: 'productDescription', width: 30 },
          { header: 'Store Code', key: 'storeCode', width: 15 },
          { header: 'Store Description', key: 'storeDescription', width: 30 },
          { header: 'Expected Delivery Date', key: 'expectedDeliveryDate', width: 20 },
          { header: 'Buying UOM', key: 'buyingUom', width: 15 },
          { header: 'PO Case Qty', key: 'poCaseQty', width: 15 },
          { header: 'Selling UOM', key: 'sellingUom', width: 15 },
          { header: 'PO QTY', key: 'poQty', width: 15 },
          { header: 'Buying Cost', key: 'buyingCost', width: 15 },
          { header: 'PO Discount Value', key: 'poDiscountValue', width: 20 },
          { header: 'PO Cost', key: 'poCost', width: 15 },
        ],
        rows: poHeaders.data.poLines || [],
      });
    }

    sheetData.push({
      sheetName: 'Filters',
      columns: [
        { header: 'Filter Name', key: 'filterName', width: 20 },
        { header: 'Filter Value', key: 'filterValue', width: 30 },
      ],
      rows: [
        { filterName: 'list_type', filterValue: req.query.list_type },
        { filterName: 'search', filterValue: req.query.search },
        { filterName: 'poNumbers', filterValue: req.query.poNumbers?.join(', ') },
        { filterName: 'vendorCodes', filterValue: req.query.vendorCodes?.join(', ') },
        { filterName: 'storeCodes', filterValue: req.query.storeCodes?.join(', ') },
        { filterName: 'startDate', filterValue: req.query.startDate },
        { filterName: 'endDate', filterValue: req.query.endDate },
      ],
    });

    const workbook = generateExcelWorkbook(sheetData);
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
    const filename = `PO_Download_${timestamp}.xlsx`;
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
    await sendExcelFile(res, workbook, filename);
    // apiResponse.result(res, poHeaders, httpStatusCodes.OK);
  } catch (error) {
    console.error("🚀 ~ exportPo ~ error:", error)
    return apiResponse.error(res, 400, error);
  }
}
export const getMasterPoRating: IController = async (req: any, res: any) => {
  try {
    const ratingData = await getMasterPoRatingService();
    apiResponse.result(res, ratingData, httpStatusCodes.OK);
  } catch (error) {
    console.error("Error fetching master PO rating:", error);
    return apiResponse.error(res, 400, "Something went wrong");
  }
};
export const addPoRating: IController = async (req: any, res: any) => {
  try {
    req.body.userId = req.currentUser.id;
    const role = await getRoleWiseData(req.currentUser, db);
    const ratingData = await addPoRatingService(req, role);
    apiResponse.result(res, ratingData, httpStatusCodes.OK);
  } catch (error) {
    console.error("Error adding PO rating:", error);
    return apiResponse.error(res, 400, "Something went wrong");
  }
};
export const getPoRating: IController = async (req: any, res: any) => {
  try {
    const poRating = await getPoRatingService(req.params.poNumber);
    apiResponse.result(res, poRating, httpStatusCodes.OK);
  } catch (error) {
    console.error("Error fetching PO rating by PO number:", error);
    return apiResponse.error(res, 400, "Something went wrong");
  }
};