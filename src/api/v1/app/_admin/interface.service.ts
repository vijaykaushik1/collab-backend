import config from './../../../../config/global.constants';
import { getPagingData } from "../../../../utils/pagination";
import db from "../../../../db";
const { COMMON_PAGE_SIZE, COMMON_PAGE_NO, MAX_EXPORT_LIMIT_ROWS } = config;
export const getInterfaceListService = async (
    limit: number,
    offset = 10,
    size = COMMON_PAGE_SIZE,
    page = COMMON_PAGE_NO,
    role?: any,
    req?: any,
) => {
    // const { role: userRole, supplier_codes } = role;

    const { search, sort, order, startDate, endDate, isExporting, jobName, ids } = req?.query;
    const columnMappings: { [key: string]: string } = {
        id: 'ilog.id',
        file_name: 'ilog.file_name',
        job_name: 'ilog.interface_file_name',
        interface_type: 'ilog.interface_type',
        file_processing_date_time: 'ilog.file_processing_date_time',
        file_completion_date_time: 'ilog.file_completion_date_time',
        no_of_rows_read: 'ilog.no_of_rows_read',
        no_of_rows_processed: 'ilog.no_of_rows_processed',
        no_of_rows_rejected: 'ilog.no_of_rows_rejected',
        s3_po_path: 'ilog.s3_po_path',
        compared_file_name: 'ilog.compared_file_name',
        is_file_identical: 'ilog.is_file_identical',
        created_at: 'ilog.created_at',
    };

    const orderColumn = columnMappings[sort] || 'ilog.created_at';
    const orderDirection = order?.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

    let whereFilter = " WHERE 1=1 ";
    if (search) {
        whereFilter += ` AND (
            ilog.id LIKE :search OR
            ilog.file_name LIKE :search OR 
            ilog.interface_file_name LIKE :search OR 
            ilog.interface_type LIKE :search OR 
            ilog.file_processing_date_time LIKE :search OR 
            ilog.file_completion_date_time LIKE :search OR 
            ilog.no_of_rows_read LIKE :search OR 
            ilog.no_of_rows_processed LIKE :search OR 
            ilog.no_of_rows_rejected LIKE :search OR          
            ilog.compared_file_name LIKE :search OR 
            ilog.is_file_identical LIKE :search OR 
            ilog.created_at LIKE :search
        ) `;
    }

    (startDate && endDate) && (whereFilter += ` AND DATE(ilog.created_at) BETWEEN :startDate AND :endDate `);
    (jobName) && (whereFilter += `AND ilog.interface_file_name IN (:jobName)`);
    (ids) && (whereFilter += `AND ilog.id IN (:ids)`)
    let countQuery = `SELECT COUNT(*) as total
        FROM interface_logs as ilog `;

    countQuery += ` ${whereFilter !== "" ? whereFilter : ""}`;

    const totalResult = await db.sequelize.query(countQuery, {
        type: db.sequelize.QueryTypes.SELECT,
        replacements: {
            search: `%${search}%`, startDate, endDate, jobName, ids
        }
    });
    if (isExporting && totalResult[0]?.total > MAX_EXPORT_LIMIT_ROWS) {
        return { code: 0, message: `Please narrow down your filters as number of rows exceeded beyond downloadable limit ${MAX_EXPORT_LIMIT_ROWS}` };
    }

    let query = `
        SELECT ilog.id, ilog.file_name, ilog.interface_file_name as job_name, ilog.interface_type, DATE_FORMAT(ilog.file_processing_date_time, '%Y-%m-%d') as file_processing_date_time, DATE_FORMAT(ilog.file_completion_date_time, '%Y-%m-%d') as file_completion_date_time, ilog.no_of_rows_read, ilog.no_of_rows_processed, ilog.no_of_rows_rejected, ilog.compared_file_name,  ilog.is_file_identical, DATE_FORMAT(ilog.created_at, '%Y-%m-%d') as created_at
        FROM interface_logs as ilog
    `;
    query += ` ${whereFilter !== "" ? whereFilter : ""} `;
    query += ` ORDER BY ${orderColumn} ${orderDirection}`;
    if (!isExporting) {
        query += ` LIMIT :limit OFFSET :offset`;
    }

    const result = await db.sequelize.query(query, {
        type: db.sequelize.QueryTypes.SELECT,
        replacements: {
            limit, offset, search: `%${search}%`, startDate, endDate, jobName, ids
        }
    });

    if (isExporting) {
        return { code: 1, message: `Data found successfully.`, data: result };
    }

    return getPagingData(result, totalResult, page, size);

}