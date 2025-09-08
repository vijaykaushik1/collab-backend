import httpStatusCodes from "http-status-codes";
import apiResponse from "../../../../utils/apiResponse";
// import csvParser from "csv-parser";
// import fs from "fs";
import { getPagination } from "../../../../utils/pagination";
import { getBillAppliedDataService, getBillAppliedLineDataService, getDeductionAtHeaderLevelService, getDeductionAtLineLevelService } from "./machineGeneratedDoc.service";
import { generateExcelWorkbook } from "../../../../utils/apiUtils";
import { sendExcelFile } from "../../../../utils/apiResponse";
import db from '../../../../db/index';
import { getRoleWiseData } from '../../../../utils/HelperQuery';
import config from '../../../../config/global.constants';
import * as puppeteer from "puppeteer";
import AdmZip from "adm-zip";
import { debitMemoPDF } from "../../../../views/PdfTemplates/debitMemo";
import { getRtvTemplate } from "../../../../views/PdfTemplates/rtvTemplate";

const { ROLES } = config;

export const downloadDebitMemoFile = async (req: any, res: any) => {
  try {
    const role = await getRoleWiseData(req.currentUser, db);
    if (![ROLES.VENDOR, ROLES.ADMIN, ROLES.BUYER, ROLES.STORE_MANAGER].includes(role?.role)) {
      return apiResponse.error(res, 400, "You are not authorized to perform this action");
    }
    const ids: any = req.body.ids;
    const zip = new AdmZip();
    const billAppliedData: any = [];
    for (let i = 0; i < ids.length; i++) {
      const data = await getBillAppliedDataService(ids[i], role);
      if (data.code === 0) {
        return apiResponse.error(res, 400, data.message);
      }
      billAppliedData.push(data.data);
    }

    if (billAppliedData.length) {
      let browser: any = await puppeteer.launch({
        headless: true,
        args: ["--no-sandbox", "--disable-setuid-sandbox"],
        ignoreDefaultArgs: ["--disable-extensions"],
      });

      try {
        // Launch Puppeteer browser instance with additional options
        if (ids.length > 1) {
          await Promise.all(
            billAppliedData.map(async (item: any) => {
              const page = await browser.newPage();
              await page.setContent(
                debitMemoPDF({
                  billCreditApplied: item.billCreditApplied,
                  billReferences: item.billReferences,
                  billCreditNote: item.billCreditNote,
                  supplier: item.supplier,
                  store: item.store,
                })
              );
              const pdfBuffer = await page.pdf({ format: "A4" });
              await page.close();
              const fileName = `Deduction-${item.billCreditNote?.debitMemoNo ?? "Unknown"}.pdf`;
              zip.addFile(fileName, pdfBuffer, "Debit Memo pdf");
            })
          );
          await browser.disconnect();
          res.set({
            'Access-Control-Expose-Headers': 'Content-Disposition',
            "Content-Type": "application/zip",
            "Content-Disposition": `attachment; filename="Debit_Memo.zip"`,
          });
          res.send(zip.toBuffer());
        } else {
          let page: any = await browser.newPage();

          await page.setContent(
            debitMemoPDF({
              billCreditApplied: billAppliedData[0].billCreditApplied,
              billReferences: billAppliedData[0].billReferences,
              billCreditNote: billAppliedData[0].billCreditNote,
              supplier: billAppliedData[0].supplier,
              store: billAppliedData[0].store,
            })
          );

          let pdfBuffer: any = await page.pdf({ format: "A4" });
          await browser.disconnect();
          res.set({
            'Access-Control-Expose-Headers': 'Content-Disposition',
            "Content-Type": "application/pdf",
            "Content-Disposition": `attachment; filename="Deduction-${billAppliedData?.[0]?.billCreditNote?.debitMemoNo || ''}.pdf"`,
          });
          res.send(pdfBuffer);
        }
      } catch (error) {
        console.error("Error generating PDF:", error);
        res.status(400).send("Error generating PDF");
      }
    }

  } catch (error) {
    console.log("🚀 ~ downloadDocumentFile:IController= ~ error:", error);
    return apiResponse.error(res, 400, "Something went wrong");
  }
}

export const downloadRTVFile = async (req: any, res: any) => {
  try {
    const role = await getRoleWiseData(req.currentUser, db);
    if (![ROLES.VENDOR, ROLES.ADMIN, ROLES.BUYER, ROLES.STORE_MANAGER].includes(role?.role)) {
      return apiResponse.error(res, 400, "You are not authorized to perform this action");
    }
    const ids: any = req.body.debit_memo_nums;
    const zip = new AdmZip();
    const billAppliedData: any = [];
    for (let i = 0; i < ids.length; i++) {
      const data = await getBillAppliedLineDataService(ids[i], role);
      if (data.code === 0) {
        return apiResponse.error(res, 400, data.message);
      }
      billAppliedData.push(data.data);
    }

    if (billAppliedData.length) {
      let browser: any = await puppeteer.launch({
        headless: true,
        args: ["--no-sandbox", "--disable-setuid-sandbox"],
        ignoreDefaultArgs: ["--disable-extensions"],
      });

      try {
        // Launch Puppeteer browser instance with additional options
        if (ids.length > 1) {
          await Promise.all(
            billAppliedData.map(async (item: any) => {
              const page = await browser.newPage();
              await page.setContent(
                getRtvTemplate({
                  billCreditApplied: item.billCreditApplied,
                  billReferences: item.billReferences,
                  billCreditNote: item.billCreditNote,
                  supplier: item.supplier,
                  store: item.store,
                  items: item.items,
                })
              );
              const pdfBuffer = await page.pdf({ format: "A4" });
              await page.close();
              const fileName = `Deduction-${item.billCreditNote?.debitMemoNo ?? "Unknown"}.pdf`;
              zip.addFile(fileName, pdfBuffer, "RTV pdf");
            })
          );

          await browser.disconnect();
          res.set({
            'Access-Control-Expose-Headers': 'Content-Disposition',
            "Content-Type": "application/zip",
            "Content-Disposition": `attachment; filename="Debit_Memo.zip"`,
          });
          res.send(zip.toBuffer());
        } else {
          let page: any = await browser.newPage();

          await page.setContent(
            getRtvTemplate({
              billCreditApplied: billAppliedData[0]?.billCreditApplied,
              billReferences: billAppliedData[0]?.billReferences,
              billCreditNote: billAppliedData[0]?.billCreditNote,
              supplier: billAppliedData[0]?.supplier,
              store: billAppliedData[0]?.store,
              items: billAppliedData[0]?.items,
            })
          );

          let pdfBuffer: any = await page.pdf({ format: "A4" });
          await browser.disconnect();
          res.set({
            'Access-Control-Expose-Headers': 'Content-Disposition',
            "Content-Type": "application/pdf",
            "Content-Disposition": `attachment; filename="Deduction-${billAppliedData?.[0]?.billCreditNote?.debitMemoNo || ''}.pdf"`,
          });
          res.send(pdfBuffer);
        }
      } catch (error) {
        console.error("Error generating PDF:", error);
        res.status(400).send("Error generating PDF");
      }
    }

  } catch (error) {
    console.log("🚀 ~ downloadRTVFile ~ error:", error)
    return apiResponse.error(res, 400, "Something went wrong");
  }
}

export const getDeductionAtHeaderLevel = async (req: any, res: any) => {
  try {
    const { limit, offset } = getPagination(req);
    const data: any = await getDeductionAtHeaderLevelService(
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
          sheetName: 'Bill Credit Note',
          columns: [
            { header: 'Vendor Code', key: 'vendor_code', width: 20 },
            { header: 'Vendor Name', key: 'vendor_name', width: 30 },
            { header: 'Store Code', key: 'store_code', width: 20 },
            { header: 'Store Description', key: 'store_description', width: 30 },
            { header: 'Internal ID', key: 'internal_id', width: 20 },
            { header: 'Debit Memo Number', key: 'debit_memo_number', width: 30 },
            { header: 'Bill Number', key: 'bill_number', width: 20 },
            { header: 'Created Date', key: 'created_date', width: 20 },
            { header: 'VAT', key: 'vat', width: 20 },
            { header: 'WTAX', key: 'wtax', width: 20 },
            { header: 'Net Amount', key: 'net_amount', width: 20 },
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
          { filterName: 'supplierCodes', filterValue: req.query.supplierCodes?.join(', ') },
          { filterName: 'storeCodes', filterValue: req.query.storeCodes?.join(', ') },
          { filterName: 'startDate', filterValue: req.query.startDate },
          { filterName: 'endDate', filterValue: req.query.endDate },
        ],
      });

      const workbook = generateExcelWorkbook(sheetData);
      const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
      const filename = `Bill_Credit_Notes_Download_${timestamp}.xlsx`;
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

export const getDeductionAtLineLevel = async (req: any, res: any) => {
  try {
    const { limit, offset } = getPagination(req);
    const data: any = await getDeductionAtLineLevelService(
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
          sheetName: 'Bill Credit Note',
          columns: [
            { header: 'Vendor Code', key: 'vendor_code', width: 20 },
            { header: 'Vendor Name', key: 'vendor_name', width: 30 },
            { header: 'Store Code', key: 'store_code', width: 20 },
            { header: 'Store Description', key: 'store_description', width: 30 },
            { header: 'Internal ID', key: 'internal_id', width: 20 },
            { header: 'Debit Memo Number', key: 'debit_memo_number', width: 30 },
            { header: 'Bill Number', key: 'bill_number', width: 20 },
            { header: 'Created Date', key: 'created_date', width: 20 },
            { header: 'VAT', key: 'vat', width: 20 },
            { header: 'WTAX', key: 'wtax', width: 20 },
            { header: 'Net Amount', key: 'net_amount', width: 20 },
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
          { filterName: 'supplierCodes', filterValue: req.query.supplierCodes?.join(', ') },
          { filterName: 'storeCodes', filterValue: req.query.storeCodes?.join(', ') },
          { filterName: 'startDate', filterValue: req.query.startDate },
          { filterName: 'endDate', filterValue: req.query.endDate },
        ],
      });

      const workbook = generateExcelWorkbook(sheetData);
      const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
      const filename = `Bill_Credit_Notes_Download_${timestamp}.xlsx`;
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