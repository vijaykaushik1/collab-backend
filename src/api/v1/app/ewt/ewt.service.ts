import db from "../../../../db";
// import HelperQuery from "../../../../utils/HelperQuery";
import config from './../../../../config/global.constants';
import { getPagingData } from "../../../../utils/pagination";
import { S3Client, GetObjectCommand } from "@aws-sdk/client-s3";
import { EwtDownloadLogs } from "../../../../db/models";

const { COMMON_PAGE_SIZE, COMMON_PAGE_NO, MAX_EXPORT_LIMIT_ROWS, EWT_PDF_FILE_FOLDER } = config;
const s3Client = new S3Client({
    region: process.env.AWS_REGION,
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    },
});

export const getEwtLogsListService = async (
    limit: number,
    offset = 10,
    size = COMMON_PAGE_SIZE,
    page = COMMON_PAGE_NO,
    role?: any,
    req?: any,
) => {
    const { supplier_codes } = role;

    const { search, sort, order, startDate, endDate, isExporting, logid, vendorBillNumbers, supplierCodes, ids, status, listType } = req?.query;
    const columnMappings: { [key: string]: string } = {
        id: 'ewt.id',
        logid: 'ewt.logid',
        venbill: 'ewt.venbill',
        supplier_name: 'sm.supplier_company_name',
        parsed_status: 'ewt.parsed_status',
        date_created: 'ewt.date_created',
        posting_period: 'ewt.posting_period',
        supplier_code: 'ewt.supplier_code',
        filename: 'ewt.filename',
        file_availability: 'ewt.file_availability',
        is_downloaded: 'IF(edl.id IS NOT NULL, "Yes", "No")',
        status_id: 'ewt.status_id',
        status: 'ewt.status',
        date_updated: 'ewt.date_updated',
        created_by: 'ewt.created_by',
        parsed_added_date: 'ewt.parsed_added_date',
        parsed_log_date: 'ewt.parsed_log_date',
        load_date: 'ewt.load_date',
        po_number: 'vbp.po_number',
        created_at: 'ewt.created_at',
        updated_at: 'ewt.updated_at',
    };

    const orderColumn = columnMappings[sort] || 'ewt.created_at';
    const orderDirection = order?.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    let whereFilter = " WHERE 1=1 ";
    if (search) {
        whereFilter += ` AND (
            ewt.id LIKE :search OR
            ewt.logid LIKE :search OR
            ewt.venbill LIKE :search OR
            sm.supplier_company_name LIKE :search OR
            ewt.parsed_status LIKE :search OR
            ewt.date_created LIKE :search OR
            ewt.posting_period LIKE :search OR
            ewt.supplier_code LIKE :search OR
            ewt.filename LIKE :search OR
            ewt.file_availability LIKE :search OR
            ewt.status_id LIKE :search OR
            ewt.status LIKE :search OR
            ewt.date_updated LIKE :search OR
            ewt.created_by LIKE :search OR
            ewt.parsed_added_date LIKE :search OR
            ewt.parsed_log_date LIKE :search OR
            ewt.load_date LIKE :search OR
            ewt.created_at LIKE :search OR
            ewt.updated_at LIKE :search OR
            IF(edl.id IS NOT NULL, 'Yes', 'No') LIKE :search OR
            vbp.po_number LIKE :search
        ) `;
    }

    if (startDate && endDate) {
        whereFilter += ` AND DATE(ewt.created_at) BETWEEN :startDate AND :endDate `;
    }
    if (logid) {
        whereFilter += ` AND ewt.logid = :logid `;
    }
    if (supplierCodes) {
        whereFilter += ` AND ewt.supplier_code = :supplierCodes `;
    }
    if (supplier_codes) {
        whereFilter += ` AND ewt.supplier_code IN (${supplier_codes}) `;
    }
    if (ids) {
        whereFilter += ` AND ewt.id IN (:ids) `;
    }

    if (status) {
        whereFilter += ` AND ewt.status IN (:status) `;
    }

    if (vendorBillNumbers && vendorBillNumbers.length > 0) {
        whereFilter += ` AND ewt.venbill IN (:vendorBillNumbers) `;
    }

    // 'AVAILABLE'-(File Available-Y,Downloaded-N),'DOWNLOADED'-(File Available-Y,Downloaded-Y),'IN_PROGRESS'-(File Available-N,Downloaded-N)
    whereFilter += listType === 'AVAILABLE' ? ` AND (ewt.file_availability = 'Y' AND edl.id IS NULL) ` : ``;
    whereFilter += listType === 'DOWNLOADED' ? ` AND (ewt.file_availability = 'Y' AND edl.id IS NOT NULL) ` : ``;
    whereFilter += listType === 'IN_PROGRESS' ? ` AND (ewt.file_availability = 'N' AND edl.id IS NULL) ` : ``;

    let countQuery = `SELECT COUNT(*) as total 
    FROM ewt_logs as ewt 
    LEFT JOIN supplier_masters as sm ON sm.supplier_code = ewt.supplier_code
    LEFT JOIN ewt_download_logs as edl ON edl.filename = ewt.filename AND edl.supplier_code = ewt.supplier_code 
    LEFT JOIN vendor_bills_payments as vbp ON vbp.vendor_bill_number = ewt.venbill
    `;
    countQuery += whereFilter;

    const totalResult = await db.sequelize.query(countQuery, {
        type: db.sequelize.QueryTypes.SELECT,
        replacements: {
            search: `%${search}%`, startDate, endDate, logid, vendorBillNumbers, supplierCodes, ids, status
        }
    });

    if (isExporting && totalResult[0]?.total > MAX_EXPORT_LIMIT_ROWS) {
        return { code: 0, message: `Please narrow down your filters as number of rows exceeded beyond downloadable limit ${MAX_EXPORT_LIMIT_ROWS}` };
    }

    let query = `
        SELECT 
            ewt.id, 
            ewt.logid, 
            ewt.venbill, 
            ewt.parsed_status, 
            DATE_FORMAT(ewt.date_created, '%Y-%m-%d %H:%i:%s') as date_created,
            ewt.posting_period, 
            ewt.supplier_code, 
            ewt.filename, 
            ewt.file_availability, 
            (IF(edl.id IS NOT NULL, 'Yes', 'No')) as is_downloaded,
            ewt.status_id, 
            ewt.status,  
            DATE_FORMAT(ewt.date_updated, '%Y-%m-%d %H:%i:%s') as date_updated,
            ewt.created_by, 
            DATE_FORMAT(ewt.parsed_added_date, '%Y-%m-%d %H:%i:%s') as parsed_added_date,
            DATE_FORMAT(ewt.parsed_log_date, '%Y-%m-%d %H:%i:%s') as parsed_log_date,
            DATE_FORMAT(ewt.load_date, '%Y-%m-%d %H:%i:%s') as load_date,
            sm.supplier_company_name as supplier_name,
            vbp.po_number,
            DATE_FORMAT(ewt.created_at, '%Y-%m-%d %H:%i:%s') as created_at,
            DATE_FORMAT(ewt.updated_at, '%Y-%m-%d %H:%i:%s') as updated_at
        FROM ewt_logs as ewt
        LEFT JOIN supplier_masters as sm ON sm.supplier_code = ewt.supplier_code
        LEFT JOIN ewt_download_logs as edl ON edl.filename = ewt.filename AND edl.supplier_code = ewt.supplier_code
        LEFT JOIN vendor_bills_payments as vbp ON vbp.vendor_bill_number = ewt.venbill
    `;
    query += whereFilter;
    query += ` GROUP BY ewt.id, ewt.logid, ewt.venbill, ewt.parsed_status, ewt.date_created, ewt.posting_period, ewt.supplier_code, ewt.filename, ewt.file_availability, edl.id, ewt.status_id, ewt.status, ewt.date_updated, ewt.created_by, ewt.parsed_added_date, ewt.parsed_log_date, ewt.load_date, sm.supplier_company_name, vbp.po_number, ewt.created_at, ewt.updated_at`;
    query += ` ORDER BY ${orderColumn} ${orderDirection}`;
    if (!isExporting) {
        query += ` LIMIT :limit OFFSET :offset`;
    }

    const result = await db.sequelize.query(query, {
        type: db.sequelize.QueryTypes.SELECT,
        replacements: {
            limit, offset, search: `%${search}%`, startDate, endDate, logid, vendorBillNumbers, supplierCodes, ids, status
        }
    });

    if (isExporting) {
        return { code: 1, message: `Data found successfully.`, data: result };
    }

    return getPagingData(result, totalResult, page, size);
};

export const findDocumentService: any = async (ewtId: any, user: any) => {
    const { supplier_codes } = user;
    let where = ` id = :ewtId `;
    supplier_codes ? where += ` AND supplier_code IN (${supplier_codes}) ` : null;
    let query = `SELECT filename, supplier_code FROM ewt_logs WHERE ${where} `
    const result = await db.sequelize.query(query, {
        type: db.sequelize.QueryTypes.SELECT,
        replacements: {
            ewtId
        }
    });
    return result?.length > 0 ? result?.[0] : false;
}


export const downloadDocumentFileService = async (fileName: string, role: any) => {
    const downloadParams = {
        Bucket: process.env.AWS_S3_BUCKET_NAME,
        Key: `${EWT_PDF_FILE_FOLDER}extracted/${fileName}`,
    };

    const { Body } = await s3Client.send(new GetObjectCommand(downloadParams));
    return Body;
}

export const checkIfMultipleFilesAlreadyDownloaded = async (ids: string[], role: any) => {
    const { supplier_codes } = role;
    let downloadedFileCounts: number = 0;
    // get the filenames for the given ids
    // Use raw query to get the filenames for the given ids
    let where = `id IN (:ids)`;
    if (supplier_codes) {
        where += ` AND supplier_code IN (${supplier_codes})`;
    }
    const query = `SELECT id, filename, supplier_code FROM ewt_logs WHERE ${where}`;
    const ewtLogs = await db.sequelize.query(query, {
        type: db.sequelize.QueryTypes.SELECT,
        replacements: { ids }
    });

    // check if ids already exists in ewt_download_logs table
    for (const log of ewtLogs) {
        const existingLog = await EwtDownloadLogs.findOne({
            where: {
                filename: log.filename,
                supplierCode: log.supplier_code
            }
        });
        if (existingLog) {
            downloadedFileCounts++;
        }
    }
    return { downloadedFileCounts, ewtLogs };
}

export const downloadMultipleS3FilesService = async (fileNames: string[], role: any) => {
    const downloadedFiles: any[] = [];
    for (const fileName of fileNames) {
        const downloadParams = {
            Bucket: process.env.AWS_S3_BUCKET_NAME,
            Key: `${EWT_PDF_FILE_FOLDER}extracted/${fileName}`,
        };
        const { Body } = await s3Client.send(new GetObjectCommand(downloadParams));
        downloadedFiles.push({ fileName, fileContent: Body });
    }
    return downloadedFiles;
}
