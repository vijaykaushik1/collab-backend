import { Response } from "express";
import httpStatusCodes from "http-status-codes";
import logger from '../logging/log';
import ExcelJS from 'exceljs';
export interface IOverrideRequest {
  code: number;
  message: string;
  positive: string;
  negative: string;
}

export interface ICookie {
  key: string;
  value: string;
}
export default class ApiResponse {
  static result = (
    res: Response,
    data: object,
    status: number = 200,
    cookie: ICookie = null,
    attachment: { filename: string; content: string, contentType: any } = null
  ) => {
    // logger.info(`Success API Response : `, data)
    res.status(status);
    if (cookie) {
      res.cookie(cookie.key, cookie.value);
    }
    if (attachment) {
      res.setHeader('Content-Disposition', `attachment; filename=${attachment.filename}`);
      res.setHeader('Content-Type', attachment.contentType);
      res.send(Buffer.from(attachment.content, 'utf-8'));
    } else {
      res.json({
        data,
        success: true,
      });
    }
  };

  static error = (
    res: Response,
    status: number = 400,
    error: string = httpStatusCodes.getStatusText(status),
    override: IOverrideRequest = null
  ) => {
    console.log({ error });
    logger.error(`Error: `, error)
    res.status(status).json({
      override,
      error: {
        message: error,
      },
      success: false,
    });
  };

  static setCookie = (res: Response, key: string, value: string) => {
    res.cookie(key, value);
  };
}

/**
 * Helper function to send an Excel file as a response.
 * @param {Response} res - Express response object.
 * @param {ExcelJS.Workbook} workbook - The workbook to send.
 * @param {string} filename - The filename for the download.
 */
export const sendExcelFile = async (res: Response, workbook: ExcelJS.Workbook, filename: string): Promise<void> => {
  res.setHeader(
    'Content-Type',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  );
  res.setHeader('Access-Control-Expose-Headers', 'Content-Disposition');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  await workbook.xlsx.write(res);
  res.end();
};