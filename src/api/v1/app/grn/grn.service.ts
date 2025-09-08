import db from "../../../../db";
import { getPagingData } from "../../../../utils/pagination";
import config from "../../../../config/global.constants";
const { COMMON_PAGE_SIZE, COMMON_PAGE_NO, MAX_EXPORT_LIMIT_ROWS } = config;
export const getDeliveredListService = async (
    limit: number,
    offset = 10,
    size = COMMON_PAGE_SIZE,
    page = COMMON_PAGE_NO,
    role?: any,
    req?: any,
) => {
    try {
        const { store_codes, supplier_codes, department_codes } = role;

        const { search, sort, order, supplierCodes, storeCodes, poNumbers, startDate, endDate, grnIds, isExporting } = req?.query;
        const columnMappings: { [key: string]: string } = {
            vo_trans_no: 'phgrn.vo_trans_no',
            po_trans_no: 'phgrn.po_trans_no',
            supplier_code: 'phgrn.supplier_code',
            supplier_company_name: 'sp.supplier_company_name',
            store_code: 'phgrn.store_code',
            store_description: 'sm.store_description',
            po_number: 'phgrn.po_trans_no',
            po_creation_date: 'phgrn.po_date',
            gr_date: 'phgrn.vo_trans_date',
            days_taken_to_deliver: '(DATEDIFF(phgrn.vo_trans_date, phgrn.po_date))',
            po_qty: 'SUM(pol.po_total_qty)',
            received_qty: 'phgrn.sum_of_vo_tot_qty',
            po_value: 'SUM(pol.po_tot_val_at_cp)',
            received_total_cost: 'phgrn.sum_of_vo_net_val'
        };

        const orderColumn = columnMappings[sort] || 'phgrn.vo_trans_date';
        const orderDirection = order?.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

        let whereFilter = " WHERE 1=1 ";
        if (search) {
            const searchColumns = [
                'phgrn.vo_trans_no', 'phgrn.po_trans_no', 'phgrn.supplier_code', 'sp.supplier_company_name',
                'phgrn.store_code', 'sm.store_description', 'phgrn.po_trans_no', 'phgrn.po_date',
                'phgrn.vo_trans_date'
            ];
            const searchConditions = searchColumns.map(column => `${column} LIKE :search`).join(' OR ');
            whereFilter += ` AND (${searchConditions}) `;
        }

        if (supplierCodes) whereFilter += ` AND phgrn.supplier_code IN (:supplierCodes) `;

        if (storeCodes) whereFilter += ` AND phgrn.store_code IN (:storeCodes) `;

        if (poNumbers) whereFilter += ` AND phgrn.po_trans_no IN (:poNumbers) `;

        if (startDate && endDate) whereFilter += ` AND phgrn.po_date BETWEEN :startDate AND :endDate `;

        if (grnIds) whereFilter += ` AND phgrn.vo_trans_no IN (:grnIds) `;

        whereFilter += supplier_codes ? ` AND phgrn.supplier_code IN (${supplier_codes}) ` : ``;
        whereFilter += store_codes ? ` AND phgrn.store_code IN (${store_codes}) ` : ``;
        whereFilter += department_codes ? ` AND poh.po_department IN (${department_codes}) ` : ``;

        let countQuery = `
            SELECT COUNT(*) as total 
                FROM poh_grn as phgrn
                LEFT JOIN store_masters as sm on sm.store_code = phgrn.store_code
                LEFT JOIN supplier_masters as sp on sp.supplier_code = phgrn.supplier_code
                LEFT JOIN po_lines as pol on pol.po_number = phgrn.po_trans_no
                LEFT JOIN po_headers as poh on poh.po_number = phgrn.po_trans_no
                ${whereFilter}               
        `;

        const totalResult = await db.sequelize.query(countQuery, {
            type: db.sequelize.QueryTypes.SELECT,
            replacements: {
                search: `%${search}%`, supplierCodes, storeCodes, poNumbers, startDate, endDate, grnIds
            }
        });
        // console.log("🚀 ~ totalResult:", totalResult)
        if (isExporting && totalResult[0]?.total > MAX_EXPORT_LIMIT_ROWS) {
            return { code: 0, message: `Please narrow down your filters as number of rows exceeded beyond downloadable limit ${MAX_EXPORT_LIMIT_ROWS}` };
        }

        let query = `
            SELECT 
                phgrn.vo_trans_no, 
                phgrn.po_trans_no, 
                phgrn.supplier_code, 
                sp.supplier_company_name, 
                phgrn.store_code, 
                sm.store_description, 
                phgrn.po_trans_no as po_number, 
                phgrn.vo_trans_date,
                phgrn.po_date,
                DATE_FORMAT(phgrn.po_date, '%Y-%m-%d') as po_creation_date, 
                DATE_FORMAT(phgrn.vo_trans_date, '%Y-%m-%d') as gr_date, 
                (DATEDIFF(phgrn.vo_trans_date, phgrn.po_date)) as days_taken_to_deliver, 
                SUM(pol.po_total_qty) as po_qty, 
                phgrn.sum_of_vo_tot_qty as received_qty, 
                ROUND(SUM(pol.po_tot_val_at_cp), 2) as po_value,
                phgrn.sum_of_vo_net_val as received_total_cost
            FROM poh_grn as phgrn 
            LEFT JOIN store_masters as sm on sm.store_code = phgrn.store_code
            LEFT JOIN supplier_masters as sp on sp.supplier_code = phgrn.supplier_code 
            LEFT JOIN po_lines as pol on pol.po_number = phgrn.po_trans_no
            LEFT JOIN po_headers as poh on poh.po_number = phgrn.po_trans_no
        `;
        query += ` ${whereFilter !== "" ? whereFilter : ""} `;
        query += ` GROUP BY phgrn.vo_trans_no, phgrn.po_trans_no, phgrn.supplier_code,  phgrn.store_code, phgrn.po_date, phgrn.vo_trans_date`;
        query += ` ORDER BY ${orderColumn} ${orderDirection}`;
        if (!isExporting) {
            query += ` LIMIT :limit OFFSET :offset`;
        }

        const result = await db.sequelize.query(query, {
            type: db.sequelize.QueryTypes.SELECT,
            replacements: {
                limit, offset, search: `%${search}%`, orderColumn, orderDirection, supplierCodes, storeCodes, poNumbers, startDate, endDate, grnIds
            }
        });
        if (isExporting) {
            return { code: 1, message: `Data found successfully.`, data: result };
        }
        return getPagingData(result, totalResult, page, size);
    } catch (error) {
        throw error;
    }
};


export const getDeliveredDetailsService = async (
    limit: number,
    offset = 10,
    size = COMMON_PAGE_SIZE,
    page = COMMON_PAGE_NO,
    role?: any,
    req?: any,
) => {
    try {
        const { role: userRole, store_codes, supplier_codes, department_codes } = role;

        const { search, sort, order, grnIds, supplierCodes, storeCodes, poNumbers, startDate, endDate, isExporting } = req?.query;
        const columnMappings: { [key: string]: string } = {
            vo_trans_no: 'plg.vo_trans_no',
            product_code: 'pol.product_code',
            po_total_qty: 'pol.po_total_qty',
            gr_quantity: 'plg.vo_tot_qty',
            po_total_cost: 'pol.po_tot_val_at_cp',
            gr_total_cost: 'plg.vo_net_val'
        };

        const orderColumn = columnMappings[sort] || 'plg.vo_trans_date';
        const orderDirection = order?.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

        let whereFilter = " WHERE 1=1 ";
        if (search) {
            const searchColumns = [
                'plg.vo_trans_no', 'pol.product_code', 'pol.po_total_qty', 'plg.vo_tot_qty',
                'pol.po_tot_val_at_cp', 'plg.vo_net_val'
            ];
            const searchConditions = searchColumns.map(column => `${column} LIKE :search`).join(' OR ');
            whereFilter += ` AND (${searchConditions}) `;
        }

        if (supplierCodes) whereFilter += ` AND plg.supplier_code IN (:supplierCodes) `;

        if (storeCodes) whereFilter += ` AND plg.store_code IN (:storeCodes) `;

        if (poNumbers) whereFilter += ` AND plg.po_trans_no IN (:poNumbers) `;

        if (grnIds) whereFilter += ` AND plg.vo_trans_no IN (:grnIds) `;

        if (startDate && endDate) whereFilter += ` AND plg.vo_trans_date BETWEEN :startDate AND :endDate `;

        whereFilter += supplier_codes ? ` AND plg.supplier_code IN (${supplier_codes}) ` : ``;

        whereFilter += store_codes ? ` AND plg.store_code IN (${store_codes}) ` : ``;

        whereFilter += department_codes ? ` AND poh.po_department IN (${department_codes}) ` : ``;

        whereFilter += ` AND pol.product_code = plg.product_code `;

        let countQuery = `SELECT COUNT(DISTINCT pol.product_code) as total 
            FROM pol_grn as plg 
            LEFT JOIN store_masters as sm on sm.store_code = plg.store_code
            LEFT JOIN supplier_masters as sp on sp.supplier_code = plg.supplier_code 
            LEFT JOIN po_lines as pol on pol.po_number = plg.po_trans_no
            LEFT JOIN po_headers as poh on poh.po_number = plg.po_trans_no
            `;

        countQuery += ` ${whereFilter !== "" ? whereFilter : ""}`;

        const totalResult = await db.sequelize.query(countQuery, {
            type: db.sequelize.QueryTypes.SELECT,
            replacements: {
                search: `%${search}%`, supplierCodes, storeCodes, poNumbers, startDate, endDate, grnIds
            }
        });

        if (isExporting && totalResult[0]?.total > MAX_EXPORT_LIMIT_ROWS) {
            return { code: 0, message: `Please narrow down your filters as number of rows exceeded beyond downloadable limit ${MAX_EXPORT_LIMIT_ROWS}` };
        }

        let query = `
            SELECT plg.vo_trans_no, 
            plg.product_code, 
            pol.po_total_qty, 
            plg.vo_tot_qty as gr_quantity, 
            ROUND(pol.po_tot_val_at_cp, 2) as po_total_cost,
            ROUND(plg.vo_net_val, 2) as gr_total_cost 
            FROM pol_grn as plg 
            LEFT JOIN store_masters as sm on sm.store_code = plg.store_code
            LEFT JOIN supplier_masters as sp on sp.supplier_code = plg.supplier_code 
            LEFT JOIN po_lines as pol on pol.po_number = plg.po_trans_no
            LEFT JOIN po_headers as poh on poh.po_number = plg.po_trans_no
        `;
        query += ` ${whereFilter !== "" ? whereFilter : ""} `;
        query += ` GROUP BY plg.vo_trans_no, plg.product_code, pol.po_total_qty, plg.vo_tot_qty, pol.po_tot_val_at_cp, plg.vo_net_val`;
        query += ` ORDER BY ${orderColumn} ${orderDirection}`;
        if (!isExporting) {
            query += ` LIMIT :limit OFFSET :offset`;
        }

        const result = await db.sequelize.query(query, {
            type: db.sequelize.QueryTypes.SELECT,
            replacements: {
                limit, offset, search: `%${search}%`, orderColumn, orderDirection, supplierCodes, storeCodes, poNumbers, startDate, endDate, grnIds
            }
        });
        if (isExporting) {
            return { code: 1, message: `Data found successfully.`, data: result };
        }
        return getPagingData(result, totalResult, page, size);
    } catch (error) {
        throw error;
    }
};


export const getPendingListService = async (
    limit: number,
    offset = 10,
    size = COMMON_PAGE_SIZE,
    page = COMMON_PAGE_NO,
    role?: any,
    req?: any,
) => {
    try {
        const { role: userRole, store_codes, supplier_codes, department_codes } = role;

        const { search, sort, order, supplierCodes, storeCodes, poNumbers, startDate, endDate, isExporting } = req?.query;
        const columnMappings: { [key: string]: string } = {
            po_number: 'poh.po_number',
            po_date: 'poh.po_date',
            supplier_code: 'poh.supplier_code',
            supplier_company_name: 'sp.supplier_company_name',
            store_code: 'poh.store_code',
            store_description: 'sm.store_description',
            po_qty: 'SUM(pol.po_total_qty)',
            po_value: 'SUM(pol.po_tot_val_at_cp)'
        };

        const orderColumn = columnMappings[sort] || 'plg.po_date';
        const orderDirection = order?.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

        let whereFilter = " WHERE 1=1 ";
        if (search) {
            const searchColumns = [
                'poh.po_number', 'poh.po_date', 'poh.supplier_code', 'sp.supplier_company_name',
                'poh.store_code', 'sm.store_description'
            ];
            const searchConditions = searchColumns.map(column => `${column} LIKE :search`).join(' OR ');
            whereFilter += ` AND (${searchConditions}) `;
        }

        if (supplierCodes) whereFilter += ` AND poh.supplier_code IN (:supplierCodes) `;

        if (storeCodes) whereFilter += ` AND poh.store_code IN (:storeCodes) `;

        if (poNumbers) whereFilter += ` AND poh.po_number IN (:poNumbers) `;

        if (startDate && endDate) whereFilter += ` AND poh.po_date BETWEEN :startDate AND :endDate `;

        if (supplier_codes) whereFilter += ` AND poh.supplier_code IN (${supplier_codes}) `;

        if (store_codes) whereFilter += ` AND poh.store_code IN (${store_codes}) `;

        whereFilter += department_codes ? ` AND poh.po_department IN (${department_codes}) ` : ``;

        whereFilter += ` AND plg.id IS NULL `;

        let countQuery = `SELECT COUNT(DISTINCT phs.po_number) as total 
            FROM poh_schedules as phs
            LEFT JOIN pol_grn as plg ON plg.po_trans_no = phs.po_number
            LEFT JOIN po_headers as poh ON poh.po_number = phs.po_number
            LEFT JOIN po_lines as pol on pol.po_number = poh.po_number
            LEFT JOIN store_masters as sm on sm.store_code = poh.store_code
            LEFT JOIN supplier_masters as sp on sp.supplier_code = poh.supplier_code   `;

        countQuery += ` ${whereFilter !== "" ? whereFilter : ""}`;

        const totalResult = await db.sequelize.query(countQuery, {
            type: db.sequelize.QueryTypes.SELECT,
            replacements: {
                search: `%${search}%`, supplierCodes, storeCodes, poNumbers, startDate, endDate
            }
        });

        if (isExporting && totalResult[0]?.total > MAX_EXPORT_LIMIT_ROWS) {
            return { code: 0, message: `Please narrow down your filters as number of rows exceeded beyond downloadable limit ${MAX_EXPORT_LIMIT_ROWS}` };
        }

        let query = `
            SELECT poh.po_number, poh.po_date, poh.supplier_code, sp.supplier_company_name, poh.store_code, sm.store_description, SUM(pol.po_total_qty) as po_qty, ROUND(SUM(pol.po_tot_val_at_cp), 2) as po_value
            FROM poh_schedules as phs
            LEFT JOIN pol_grn as plg ON plg.po_trans_no = phs.po_number
            LEFT JOIN po_headers as poh ON poh.po_number = phs.po_number
            LEFT JOIN po_lines as pol on pol.po_number = poh.po_number
            LEFT JOIN store_masters as sm on sm.store_code = poh.store_code
            LEFT JOIN supplier_masters as sp on sp.supplier_code = poh.supplier_code             
        `;
        query += ` ${whereFilter !== "" ? whereFilter : ""} `;
        query += ` GROUP BY poh.po_number, poh.po_date , poh.supplier_code, sp.supplier_company_name, poh.store_code, sm.store_description`;
        query += ` ORDER BY ${orderColumn} ${orderDirection}`;
        if (!isExporting) {
            query += ` LIMIT :limit OFFSET :offset`;
        }

        const result = await db.sequelize.query(query, {
            type: db.sequelize.QueryTypes.SELECT,
            replacements: {
                limit, offset, search: `%${search}%`, orderColumn, orderDirection, supplierCodes, storeCodes, poNumbers, startDate, endDate
            }
        });
        if (isExporting) {
            return { code: 1, message: `Data found successfully.`, data: result };
        }
        return getPagingData(result, totalResult, page, size);
    } catch (error) {
        throw error;
    }
};