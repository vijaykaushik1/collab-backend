import db from "../../../../db";
import httpStatusCodes from "http-status-codes";
import apiResponse from "../../../../utils/apiResponse";
import { getEwtLogsListService, findDocumentService, downloadDocumentFileService, checkIfMultipleFilesAlreadyDownloaded, downloadMultipleS3FilesService } from "./ewt.service";
import { getPagination } from '../../../../utils/pagination';
import { generateExcelWorkbook } from "../../../../utils/apiUtils";
import { sendExcelFile } from "../../../../utils/apiResponse";
import { getRoleWiseData } from "../../../../utils/HelperQuery";
import config from "../../../../config/global.constants";
const { ROLES } = config;
import { EwtDownloadLogs } from "../../../../db/models";
import AdmZip from "adm-zip";

export const getEwtLogsList: any = async (req: any, res: any) => {
    try {
        const role = await getRoleWiseData(req.currentUser, db);
        const { limit, offset } = getPagination(req);
        const data: any = await getEwtLogsListService(
            limit,
            offset,
            req.query.size,
            parseInt(req.query.page as string),
            role,
            req,
        );
        if (req.query.isExporting) {
            if (data?.code === 0) {
                return apiResponse.error(res, httpStatusCodes.BAD_REQUEST, data?.message || 'No data found');
            }
            const sheetData = [
                {
                    sheetName: 'EWT Logs',
                    columns: [
                        { header: 'Log ID', key: 'logid', width: 15 },
                        { header: 'Po Number', key: 'po_number', width: 15 },
                        { header: 'Vendor Bill', key: 'venbill', width: 25 },
                        { header: 'Parsed Status', key: 'parsed_status', width: 20 },
                        { header: 'Date Created', key: 'date_created', width: 22 },
                        { header: 'Posting Period', key: 'posting_period', width: 18 },
                        { header: 'Supplier Code', key: 'supplier_code', width: 15 },
                        { header: 'Filename', key: 'filename', width: 30 },
                        { header: 'File Availability', key: 'file_availability', width: 18 },
                        { header: 'Status ID', key: 'status_id', width: 10 },
                        { header: 'Status', key: 'status', width: 15 },
                        { header: 'Date Updated', key: 'date_updated', width: 22 },
                        { header: 'Created By', key: 'created_by', width: 12 },
                        { header: 'Parsed Added Date', key: 'parsed_added_date', width: 22 },
                        { header: 'Parsed Log Date', key: 'parsed_log_date', width: 22 },
                        { header: 'Load Date', key: 'load_date', width: 22 },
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
                    { filterName: 'startDate', filterValue: req.query.startDate },
                    { filterName: 'endDate', filterValue: req.query.endDate },
                ],
            });

            const workbook = generateExcelWorkbook(sheetData);
            const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
            const filename = `EWT_Logs_Download_${timestamp}.xlsx`;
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
        console.log("🚀 ~ getEwtLogsList:error:", error)
        return apiResponse.error(res, 400, "Something went wrong");
    }
};

export const downloadEwtDocument: any = async (req: any, res: any) => {
    try {
        const userRole = await getRoleWiseData(req.currentUser, db);
        if (![ROLES.VENDOR, ROLES.ADMIN, ROLES.SUB_ADMIN].includes(userRole.role)) {
            return apiResponse.error(res, 400, "You are not authorized to download this document. Only vendor, admin and sub admin can download.");
        }
        const ewtDoc = await findDocumentService(req.params.ewtId, userRole);
        if (!ewtDoc) {
            return apiResponse.error(res, 400, "Document not found.");
        }
        const ewtSupplier: any = await EwtDownloadLogs.findOne({ where: { supplierCode: ewtDoc.supplier_code, filename: ewtDoc.filename } });

        if (userRole.role === ROLES.VENDOR && ewtSupplier) {
            return apiResponse.error(res, 400, "You have already downloaded this document & EWT file can be downloaded only once for regulatory purposes. Please connect with admin to get a duplicate copy.");
        }

        const data: any = await downloadDocumentFileService(ewtDoc.filename, userRole);
        if (!data) {
            return apiResponse.error(res, 400, "Failed to download document.");
        }
        if (userRole.role === ROLES.VENDOR) {
            await EwtDownloadLogs.create({
                supplierCode: ewtDoc.supplier_code, filename: ewtDoc.filename, downloadCount: 1
            });
        }
        res.setHeader('Content-Disposition', `attachment; filename="${ewtDoc.filename}"`);
        res.setHeader('Content-Type', data.contentType || 'application/octet-stream');
        data.pipe(res);
    } catch (error) {
        if (error.Code && error.Code === 'NoSuchKey') {
            return apiResponse.error(res, 404, "The file is not available to download.");
        }
        console.log("🚀 ~ constdownloadEwtDocument:any= ~ error:", error)
        return apiResponse.error(res, 400, "Something went wrong");
    }
}

export const downloadEwtMultiFiles: any = async (req: any, res: any) => {
    const ids: string[] = req.body.ids || [];
    try {
        const role = await getRoleWiseData(req.currentUser, db);

        if (!Array.isArray(ids) || ids.length === 0) {
            return apiResponse.error(res, 400, "No document ids provided.");
        }

        if (![ROLES.VENDOR, ROLES.ADMIN, ROLES.SUB_ADMIN].includes(role.role)) {
            return apiResponse.error(res, 400, "You are not authorized to download these documents. Only vendor, admin and sub admin can download.");
        }

        const { downloadedFileCounts, ewtLogs } = await checkIfMultipleFilesAlreadyDownloaded(ids, role);
        if (downloadedFileCounts > 0 && role.role === ROLES.VENDOR) {
            return apiResponse.error(
                res,
                400,
                `You have already downloaded the file(s) & EWT file can be downloaded only once for regulatory purposes. Please connect with admin to get a duplicate copy.`
            );
        }

        const fileNames = ewtLogs.map((log: { filename: any; }) => log.filename);
        if (fileNames.length === 0) {
            return apiResponse.error(res, 400, `No files found for the given ids.`);
        }

        if (fileNames.length === 1) {
            // Single file download
            const data: any = await downloadDocumentFileService(fileNames[0], role);
            // Extract content type from the response headers
            let contentType = 'application/octet-stream';
            if (data.headers && data.headers['content-type']) {
                contentType = data.headers['content-type'];
            } else if (data.rawHeaders) {
                // Find content-type in rawHeaders array
                const contentTypeIndex = data.rawHeaders.findIndex((header: string) =>
                    header.toLowerCase() === 'content-type'
                );
                if (contentTypeIndex !== -1 && data.rawHeaders[contentTypeIndex + 1]) {
                    contentType = data.rawHeaders[contentTypeIndex + 1];
                }
            } else {
                console.warn("Content-Type not found in response headers, defaulting to application/octet-stream");
            }

            // Set response headers
            res.setHeader('Content-Disposition', `attachment; filename="${fileNames[0]}"`);
            res.setHeader('Content-Type', contentType);

            // Insert download log for vendor
            if (role.role === ROLES.VENDOR) {
                await EwtDownloadLogs.create({
                    supplierCode: ewtLogs[0].supplier_code,
                    filename: fileNames[0],
                    downloadCount: 1
                });
            }
            if (data.Body) {
                data.Body.pipe(res);  // AWS SDK v3
            } else if (data.pipe && typeof data.pipe === 'function') {
                data.pipe(res);       // Stream (most likely your case)
            } else {
                res.send(data);       // Buffer or other data
            }
        } else {
            // Multiple files: download and zip
            const downloadedFiles: any[] = await downloadMultipleS3FilesService(fileNames, role);
            const zip = new AdmZip();

            for (let i = 0; i < downloadedFiles.length; i++) {
                const file = downloadedFiles[i];
                let buffer: Buffer;
                if (Buffer.isBuffer(file.fileContent)) {
                    buffer = file.fileContent;
                } else if (typeof file.fileContent?.getReader === 'function') {
                    const reader = file.fileContent.getReader();
                    const chunks: Uint8Array[] = [];
                    let done = false;
                    while (!done) {
                        const { value, done: doneReading } = await reader.read();
                        if (value) chunks.push(value);
                        done = doneReading;
                    }
                    buffer = Buffer.concat(chunks);
                } else if (typeof file.fileContent?.pipe === 'function') {
                    buffer = await new Promise<Buffer>((resolve, reject) => {
                        const chunks: Buffer[] = [];
                        file.fileContent.on('data', (chunk: Buffer) => chunks.push(chunk));
                        file.fileContent.on('end', () => resolve(Buffer.concat(chunks as Uint8Array[])));
                        file.fileContent.on('error', reject);
                    });
                } else if (typeof file.fileContent?.arrayBuffer === 'function') {
                    buffer = Buffer.from(await file.fileContent.arrayBuffer());
                } else {
                    buffer = Buffer.from([]);
                }
                zip.addFile(file.fileName, buffer, "EWT Document");
            }

            const zipBuffer = zip.toBuffer();
            res.set({
                'Access-Control-Expose-Headers': 'Content-Disposition',
                "Content-Type": "application/zip",
                "Content-Disposition": `attachment; filename="EWT_Documents.zip"`,
            });
            res.send(zipBuffer);

            // Insert download logs for vendor
            if (role.role === ROLES.VENDOR) {
                const logsToInsert = ewtLogs.map((log: any) => ({
                    supplierCode: log.supplier_code,
                    filename: log.filename,
                    downloadCount: 1
                }));
                await EwtDownloadLogs.bulkCreate(logsToInsert);
            }
        }
    } catch (error) {
        if (error.Code && error.Code === 'NoSuchKey') {
            if (ids.length === 1) {
                return apiResponse.error(res, 404, "The file is not available to download.");
            } else {
                return apiResponse.error(res, 404, "One or more documents are not available to download. Please chose available files only.");
            }
        }
        console.error("Error downloading EWT files:", error);
        return apiResponse.error(res, 400, "Something went wrong");
    }
};