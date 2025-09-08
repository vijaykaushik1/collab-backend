import db from "../../../../db";
import { getPagingData } from "../../../../utils/pagination";
import config from "../../../../config/global.constants";
const { COMMON_PAGE_SIZE, COMMON_PAGE_NO, MAX_EXPORT_LIMIT_ROWS } = config;

export const getCheckListService = async (
    limit: number,
    offset = 10,
    size = COMMON_PAGE_SIZE,
    page = COMMON_PAGE_NO,
    role?: any,
    req?: any,
) => {
    try {
        const { store_codes, supplier_codes, department_codes } = role;

        const { search, sort, order, checkNumbers, supplierCodes, storeCodes, poNumbers, vendorBillNumbers, startDate, endDate, isExporting } = req?.query;
        const columnMappings: { [key: string]: string } = {
            check_no: 'vbp.check_no',
            name_on_print: 'MAX(vbp.name_on_print)',
            store_description: 'MAX(sm.store_description)',
            po_number: 'MAX(vbp.po_number)',
            invoice_number: 'MAX(vbp.invoice_number)',
            received_amount: 'TRUNCATE(MAX(vbp.received_amount), 2)',
            delivery_date: 'MAX(vbp.delivery_date)',
            date_transmitted: 'MAX(vbp.date_transmitted)',
            date_released_to_supplier: "DATE_FORMAT(MAX(vbp.date_released_to_supplier), '%Y-%m-%d')",
            payment_status: 'MAX(vbp.payment_status)',
            prg_company_name: 'MAX(vbp.prg_company_name)',
            collection_site: 'MAX(vbp.collection_site)',
            received_by: 'MAX(vbp.received_by)',
            supplier_company_name: 'MAX(sp.supplier_company_name)',
            supplier_code: 'MAX(vbp.supplier_code)',
            store_code: 'MAX(vbp.store_code)',
            deduction: 'TRUNCATE(SUM(vbp.deduction), 2)',
            withholding_tax: 'TRUNCATE(SUM(vbp.withholding_tax), 2)',
            paid_amount: 'TRUNCATE(SUM(vbp.paid_amount), 2)',
            date_received_from_hq_releasing: 'MAX(vbp.date_received_from_hq_releasing)',
            bill_credit_type: 'MAX(vbp.bill_credit_type)',
            reference_number: 'MAX(vbp.reference_number)',
            net_deduction_amount_vat_ex: 'TRUNCATE(SUM(vbp.net_deduction_amount_vat_ex), 2)',
            vat12_percent: 'TRUNCATE(SUM(vbp.vat12_percent), 2)',
            deduction_withholding_tax: 'TRUNCATE(SUM(vbp.deduction_withholding_tax), 2)',
            vendor_bill_number: 'MAX(vbp.vendor_bill_number)',
            bill_total_amount: 'MAX(vbp.bill_total_amount)',
            purchase_price_variance_vat_in: 'MAX(vbp.purchase_price_variance_vat_in)'
        };

        const orderColumn = columnMappings[sort] || "DATE_FORMAT(MAX(vbp.date_released_to_supplier), '%Y-%m-%d')";
        const orderDirection = order?.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

        let whereFilter = " WHERE 1=1 ";

        if (search) {
            whereFilter += ` AND (
            vbp.check_no LIKE :search OR 
            vbp.name_on_print LIKE :search OR 
            sm.store_description LIKE :search OR 
            vbp.po_number LIKE :search OR 
            vbp.invoice_number LIKE :search OR 
            vbp.received_amount LIKE :search OR 
            vbp.delivery_date LIKE :search OR 
            vbp.date_transmitted LIKE :search OR 
            vbp.date_released_to_supplier LIKE :search OR 
            vbp.payment_status LIKE :search OR 
            vbp.prg_company_name LIKE :search OR 
            vbp.collection_site LIKE :search OR 
            vbp.received_by LIKE :search OR 
            sp.supplier_company_name LIKE :search OR 
            vbp.supplier_code LIKE :search OR 
            vbp.store_code LIKE :search OR 
            vbp.deduction LIKE :search OR 
            vbp.withholding_tax LIKE :search OR 
            vbp.paid_amount LIKE :search OR 
            vbp.date_received_from_hq_releasing LIKE :search OR 
            vbp.bill_credit_type LIKE :search OR 
            vbp.reference_number LIKE :search OR 
            vbp.net_deduction_amount_vat_ex LIKE :search OR 
            vbp.vat12_percent LIKE :search OR 
            vbp.deduction_withholding_tax LIKE :search OR 
            vbp.vendor_bill_number LIKE :search
            ) `;
        }

        if (checkNumbers) {
            whereFilter += ` AND vbp.check_no IN (:checkNumbers)  `;
        }

        if (supplierCodes) {
            whereFilter += ` AND vbp.supplier_code IN (:supplierCodes)  `;
        }

        if (storeCodes) {
            whereFilter += ` AND vbp.store_code IN (:storeCodes) `;
        }

        if (poNumbers) {
            whereFilter += ` AND vbp.po_number IN (:poNumbers) `;
        }

        if (vendorBillNumbers) {
            whereFilter += ` AND vbp.vendor_bill_number IN (:vendorBillNumbers) `;
        }

        if (startDate && endDate) {
            whereFilter += ` AND vbp.po_date BETWEEN :startDate AND :endDate `;
        }


        whereFilter += supplier_codes ? ` AND vbp.supplier_code IN (${supplier_codes}) ` : ``;

        whereFilter += store_codes ? ` AND vbp.store_code IN (${store_codes}) ` : ``;

        whereFilter += department_codes ? ` AND poh.po_department IN (${department_codes}) ` : ``;

        whereFilter += ` AND vbp.check_no IS NOT NULL AND vbp.check_no != '' `;

        let countQuery = `SELECT COUNT(DISTINCT vbp.check_no) as total 
            FROM vendor_bills_payments as vbp 
            LEFT JOIN store_masters as sm on sm.store_code = vbp.store_code
            LEFT JOIN supplier_masters as sp on sp.supplier_code = vbp.supplier_code
            LEFT JOIN po_headers as poh ON poh.po_number = vbp.po_number
            LEFT JOIN ewt_logs as ewt ON ewt.venbill = vbp.vendor_bill_number
            LEFT JOIN ewt_download_logs as edl ON edl.filename = ewt.filename AND edl.supplier_code = ewt.supplier_code
            `;

        countQuery += ` ${whereFilter !== "" ? whereFilter : ""}`;

        const totalResult = await db.sequelize.query(countQuery, {
            type: db.sequelize.QueryTypes.SELECT,
            replacements: {
                search: `%${search}%`, checkNumbers, supplierCodes, storeCodes, poNumbers, startDate, endDate, vendorBillNumbers
            }
        });
        if (isExporting && totalResult[0]?.total > MAX_EXPORT_LIMIT_ROWS) {
            return { code: 0, message: `Please narrow down your filters as number of rows exceeded beyond downloadable limit ${MAX_EXPORT_LIMIT_ROWS}` };
        }
        let query = `
            SELECT 
            vbp.check_no, 
            (CASE WHEN ewt.file_availability = 'Y' AND edl.id IS NULL THEN 'AVAILABLE'
            WHEN ewt.file_availability = 'Y' AND edl.id IS NOT NULL THEN 'DOWNLOADED'
            WHEN ewt.file_availability = 'N' AND edl.id IS NULL THEN 'IN_PROGRESS'
            ELSE 'UNKNOWN'
            END) AS ewt_redirection,
            MAX(vbp.name_on_print) AS name_on_print, 
            MAX(sm.store_description) AS store_description, 
            MAX(vbp.po_number) AS po_number, 
            MAX(vbp.invoice_number) AS invoice_number, 
            TRUNCATE(COALESCE(MAX(vbp.received_amount), 0), 2) AS received_amount, 
            DATE_FORMAT(MAX(vbp.delivery_date), '%Y-%m-%d') AS delivery_date, 
            DATE_FORMAT(MAX(vbp.date_transmitted), '%Y-%m-%d') AS date_transmitted, 
            DATE_FORMAT(MAX(vbp.date_released_to_supplier), '%Y-%m-%d') AS date_released_to_supplier, 
            MAX(vbp.payment_status) AS payment_status, 
            MAX(vbp.prg_company_name) AS prg_company_name, 
            MAX(vbp.collection_site) AS collection_site, 
            MAX(vbp.received_by) AS received_by, 
            MAX(sp.supplier_company_name) AS supplier_company_name, 
            MAX(vbp.supplier_code) AS supplier_code, 
            MAX(vbp.store_code) AS store_code, 
            TRUNCATE(COALESCE(SUM(vbp.deduction), 0), 2) AS deduction,  
            TRUNCATE(COALESCE(SUM(vbp.withholding_tax), 0), 2) AS withholding_tax, 
            TRUNCATE(COALESCE(SUM(vbp.paid_amount), 0), 2) AS paid_amount, 
            DATE_FORMAT(MAX(vbp.date_received_from_hq_releasing), '%Y-%m-%d') AS date_received_from_hq_releasing, 
            MAX(vbp.bill_credit_type) AS bill_credit_type,  
            MAX(vbp.reference_number) AS reference_number, 
            TRUNCATE(COALESCE(SUM(vbp.net_deduction_amount_vat_ex), 0), 2) AS net_deduction_amount_vat_ex, 
            TRUNCATE(COALESCE(SUM(vbp.vat12_percent), 0), 2) AS vat12_percent, 
            TRUNCATE(COALESCE(SUM(vbp.deduction_withholding_tax), 0), 2) AS deduction_withholding_tax, 
            MAX(vbp.vendor_bill_number) AS vendor_bill_number,
            MAX(vbp.bill_total_amount) AS bill_total_amount,
            MAX(vbp.purchase_price_variance_vat_in) as purchase_price_variance_vat_in
            FROM vendor_bills_payments AS vbp 
            LEFT JOIN store_masters AS sm ON sm.store_code = vbp.store_code
            LEFT JOIN supplier_masters AS sp ON sp.supplier_code = vbp.supplier_code 
            LEFT JOIN po_headers as poh ON poh.po_number = vbp.po_number
            LEFT JOIN ewt_logs as ewt ON ewt.venbill = vbp.vendor_bill_number
            LEFT JOIN ewt_download_logs as edl ON edl.filename = ewt.filename AND edl.supplier_code = ewt.supplier_code
        `;
        query += ` ${whereFilter !== "" ? whereFilter : ""} `;
        query += ` GROUP BY vbp.check_no, ewt_redirection `;
        query += ` ORDER BY ${orderColumn} ${orderDirection}`;
        if (!isExporting) {
            query += ` LIMIT :limit OFFSET :offset`;
        }

        const result = await db.sequelize.query(query, {
            type: db.sequelize.QueryTypes.SELECT,
            replacements: {
                limit, offset, search: `%${search}%`, orderColumn, checkNumbers, supplierCodes, storeCodes, poNumbers, startDate, endDate, vendorBillNumbers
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


export const getPoListService = async (
    limit: number,
    offset = 10,
    size = COMMON_PAGE_SIZE,
    page = COMMON_PAGE_NO,
    role?: any,
    req?: any,
) => {
    try {
        const { store_codes, supplier_codes, department_codes } = role;

        const { search, sort, order, checkNumbers, supplierCodes, storeCodes, poNumbers, startDate, endDate, isExporting } = req?.query;
        const columnMappings: { [key: string]: string } = {
            check_no: 'CAST(vbp.check_no AS UNSIGNED)',
            name_on_print: 'MAX(vbp.name_on_print)',
            store_description: 'MAX(sm.store_description)',
            po_number: 'CAST(vbp.po_number AS UNSIGNED)',
            invoice_number: 'MAX(vbp.invoice_number)',
            received_amount: 'TRUNCATE(MAX(vbp.received_amount), 2)',
            delivery_date: 'MAX(vbp.delivery_date)',
            date_transmitted: 'MAX(vbp.date_transmitted)',
            received_date: "DATE_FORMAT(MAX(vbp.date_released_to_supplier), '%Y-%m-%d')",
            payment_status: 'MAX(vbp.payment_status)',
            prg_company_name: 'MAX(vbp.prg_company_name)',
            collection_site: 'MAX(vbp.collection_site)',
            received_by: 'MAX(vbp.received_by)',
            supplier_company_name: 'MAX(sp.supplier_company_name)',
            supplier_code: 'MAX(vbp.supplier_code)',
            store_code: 'MAX(vbp.store_code)',
            deduction: 'TRUNCATE(SUM(vbp.deduction), 2)',
            withholding_tax: 'TRUNCATE(SUM(vbp.withholding_tax), 2)',
            paid_amount: 'TRUNCATE(SUM(vbp.paid_amount), 2)',
            date_received_from_hq_releasing: 'MAX(vbp.date_received_from_hq_releasing)',
            bill_credit_type: 'MAX(vbp.bill_credit_type)',
            reference_number: 'MAX(vbp.reference_number)',
            net_deduction_amount_vat_ex: 'TRUNCATE(SUM(vbp.net_deduction_amount_vat_ex), 2)',
            vat12_percent: 'TRUNCATE(SUM(vbp.vat12_percent), 2)',
            deduction_withholding_tax: 'TRUNCATE(SUM(vbp.deduction_withholding_tax), 2)',
            vendor_bill_number: 'MAX(vbp.vendor_bill_number)',
            bill_total_amount: 'MAX(vbp.bill_total_amount)',
            purchase_price_variance_vat_in: 'MAX(vbp.purchase_price_variance_vat_in)'
        };

        const orderColumn = columnMappings[sort] || 'vbp.date_released_to_supplier';
        const orderDirection = order?.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

        let whereFilter = " WHERE 1=1 ";
        if (search) {
            whereFilter += ` AND (
                vbp.check_no LIKE :search OR 
                vbp.name_on_print LIKE :search OR 
                sm.store_description LIKE :search OR 
                vbp.po_number LIKE :search OR 
                vbp.invoice_number LIKE :search OR 
                vbp.received_amount LIKE :search OR 
                vbp.delivery_date LIKE :search OR 
                vbp.date_transmitted LIKE :search OR 
                vbp.date_released_to_supplier LIKE :search OR 
                vbp.payment_status LIKE :search OR 
                vbp.prg_company_name LIKE :search OR 
                vbp.collection_site LIKE :search OR 
                vbp.received_by LIKE :search OR 
                sp.supplier_company_name LIKE :search OR 
                vbp.supplier_code LIKE :search OR 
                vbp.store_code LIKE :search OR 
                vbp.deduction LIKE :search OR 
                vbp.withholding_tax LIKE :search OR 
                vbp.paid_amount LIKE :search OR 
                vbp.date_received_from_hq_releasing LIKE :search OR 
                vbp.bill_credit_type LIKE :search OR 
                vbp.reference_number LIKE :search OR 
                vbp.net_deduction_amount_vat_ex LIKE :search OR 
                vbp.vat12_percent LIKE :search OR 
                vbp.deduction_withholding_tax LIKE :search OR 
                vbp.vendor_bill_number LIKE :search
            ) `;
        }

        if (supplierCodes) {
            whereFilter += ` AND vbp.supplier_code IN (:supplierCodes)  `;
        }

        if (storeCodes) {
            whereFilter += ` AND vbp.store_code IN (:storeCodes) `;
        }

        if (poNumbers) {
            whereFilter += ` AND vbp.po_number IN (:poNumbers) `;
        }

        if (checkNumbers) {
            whereFilter += ` AND vbp.check_no IN (:checkNumbers) `;
        }

        if (startDate && endDate) {
            whereFilter += ` AND vbp.po_date BETWEEN :startDate AND :endDate `;
        }


        whereFilter += supplier_codes ? ` AND vbp.supplier_code IN (${supplier_codes}) ` : ``;

        whereFilter += store_codes ? ` AND vbp.store_code IN (${store_codes}) ` : ``;
        whereFilter += department_codes ? ` AND poh.po_department IN (${department_codes}) ` : ``;

        let countQuery = `SELECT COUNT(DISTINCT vbp.po_number) as total 
            FROM vendor_bills_payments as vbp 
            LEFT JOIN store_masters as sm on sm.store_code = vbp.store_code
            LEFT JOIN supplier_masters as sp on sp.supplier_code = vbp.supplier_code
            LEFT JOIN po_headers as poh ON poh.po_number = vbp.po_number
            `;

        countQuery += ` ${whereFilter !== "" ? whereFilter : ""}`;

        const totalResult = await db.sequelize.query(countQuery, {
            type: db.sequelize.QueryTypes.SELECT,
            replacements: {
                search: `%${search}%`, checkNumbers, supplierCodes, storeCodes, poNumbers, startDate, endDate
            }
        });
        if (isExporting && totalResult[0]?.total > MAX_EXPORT_LIMIT_ROWS) {
            return { code: 0, message: `Please narrow down your filters as number of rows exceeded beyond downloadable limit ${MAX_EXPORT_LIMIT_ROWS}` };
        }

        let query = `
            SELECT 
            vbp.check_no, 
            MAX(vbp.name_on_print) AS name_on_print, 
            MAX(sm.store_description) AS store_description, 
            MAX(vbp.po_number) AS po_number, 
            MAX(vbp.invoice_number) AS invoice_number, 
            TRUNCATE(COALESCE(MAX(vbp.received_amount), 0), 2) AS received_amount, 
            DATE_FORMAT(MAX(vbp.delivery_date), '%Y-%m-%d') AS delivery_date, 
            DATE_FORMAT(MAX(vbp.date_transmitted), '%Y-%m-%d') AS date_transmitted, 
            DATE_FORMAT(MAX(vbp.date_released_to_supplier), '%Y-%m-%d') AS received_date, 
            MAX(vbp.payment_status) AS payment_status, 
            MAX(vbp.prg_company_name) AS prg_company_name, 
            MAX(vbp.collection_site) AS collection_site, 
            MAX(vbp.received_by) AS received_by, 
            MAX(sp.supplier_company_name) AS supplier_company_name, 
            MAX(vbp.supplier_code) AS supplier_code, 
            MAX(vbp.store_code) AS store_code, 
            TRUNCATE(COALESCE(SUM(vbp.deduction), 0), 2) AS deduction,  
            TRUNCATE(COALESCE(SUM(vbp.withholding_tax), 0), 2) AS withholding_tax, 
            TRUNCATE(COALESCE(SUM(vbp.paid_amount), 0), 2) AS paid_amount, 
            DATE_FORMAT(MAX(vbp.date_received_from_hq_releasing), '%Y-%m-%d') AS date_received_from_hq_releasing, 
            MAX(vbp.bill_credit_type) AS bill_credit_type,  
            MAX(vbp.reference_number) AS reference_number, 
            TRUNCATE(COALESCE(SUM(vbp.net_deduction_amount_vat_ex), 0), 2) AS net_deduction_amount_vat_ex, 
            TRUNCATE(COALESCE(SUM(vbp.vat12_percent), 0), 2) AS vat12_percent, 
            TRUNCATE(COALESCE(SUM(vbp.deduction_withholding_tax), 0), 2) AS deduction_withholding_tax, 
            MAX(vbp.vendor_bill_number) AS vendor_bill_number,
            MAX(vbp.bill_total_amount) AS bill_total_amount,
            MAX(vbp.purchase_price_variance_vat_in) as purchase_price_variance_vat_in
            FROM vendor_bills_payments as vbp
            LEFT JOIN store_masters as sm on sm.store_code = vbp.store_code
            LEFT JOIN supplier_masters as sp on sp.supplier_code = vbp.supplier_code
            LEFT JOIN po_headers as poh ON poh.po_number = vbp.po_number 
        `;
        query += ` ${whereFilter !== "" ? whereFilter : ""} `;
        query += ` GROUP BY vbp.check_no, vbp.name_on_print, sm.store_description, vbp.po_number, vbp.invoice_number, vbp.received_amount, vbp.delivery_date, vbp.date_transmitted, vbp.date_released_to_supplier, vbp.payment_status, vbp.prg_company_name, vbp.collection_site, vbp.received_by, sp.supplier_company_name, vbp.supplier_code, vbp.store_code, vbp.deduction, vbp.withholding_tax, vbp.paid_amount, vbp.date_received_from_hq_releasing, vbp.bill_credit_type, vbp.reference_number, vbp.net_deduction_amount_vat_ex, vbp.vat12_percent, vbp.deduction_withholding_tax, vbp.vendor_bill_number `;
        query += ` ORDER BY ${orderColumn} ${orderDirection}`;
        if (!isExporting) {
            query += ` LIMIT :limit OFFSET :offset`;
        }

        const result = await db.sequelize.query(query, {
            type: db.sequelize.QueryTypes.SELECT,
            replacements: {
                limit, offset, search: `%${search}%`, orderColumn, orderDirection, checkNumbers, supplierCodes, storeCodes, poNumbers, startDate, endDate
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

export const getDeductionDetailsService = async (
    limit: number,
    offset = 10,
    size = COMMON_PAGE_SIZE,
    page = COMMON_PAGE_NO,
    role?: any,
    req?: any,
) => {
    try {
        const { role: userRole, store_codes, supplier_codes, department_codes } = role;
        const { search, sort, order, checkNumbers, supplierCodes, storeCodes, poNumbers, vendorBillNumbers, startDate, endDate, isExporting } = req?.query;
        const columnMappings: { [key: string]: string } = {
            check_no: 'CAST(MAX(vbp.check_no) AS UNSIGNED)',
            received_amount: 'TRUNCATE(MAX(vbp.received_amount), 2)',
            paid_amount: 'TRUNCATE(MAX(vbp.paid_amount), 2)',
            name_on_print: 'MAX(vbp.name_on_print)',
            store_description: 'MAX(sm.store_description)',
            po_number: 'CAST(MAX(vbp.po_number) AS UNSIGNED)',
            invoice_number: 'MAX(vbp.invoice_number)',
            delivery_date: 'MAX(vbp.delivery_date)',
            date_transmitted: 'MAX(vbp.date_transmitted)',
            date_released_to_supplier: "DATE_FORMAT(MAX(vbp.date_released_to_supplier), '%Y-%m-%d')",
            payment_status: 'MAX(vbp.payment_status)',
            prg_company_name: 'MAX(vbp.prg_company_name)',
            collection_site: 'MAX(vbp.collection_site)',
            received_by: 'MAX(vbp.received_by)',
            supplier_company_name: 'MAX(sp.supplier_company_name)',
            supplier_code: 'MAX(vbp.supplier_code)',
            store_code: 'MAX(vbp.store_code)',
            deduction: 'SUM(vbp.deduction)',
            withholding_tax: 'SUM(vbp.withholding_tax)',
            date_received_from_hq_releasing: 'MAX(vbp.date_received_from_hq_releasing)',
            bill_credit_type: 'vbp.bill_credit_type',
            reference_number: 'MAX(vbp.reference_number)',
            net_deduction_amount_vat_ex: 'SUM(vbp.net_deduction_amount_vat_ex)',
            vat12_percent: 'SUM(vbp.vat12_percent)',
            deduction_withholding_tax: 'SUM(vbp.deduction_withholding_tax)',
            vendor_bill_number: 'MAX(vbp.vendor_bill_number)',
            bill_total_amount: 'MAX(vbp.bill_total_amount)',
            purchase_price_variance_vat_in: 'MAX(vbp.purchase_price_variance_vat_in)',
            is_redirectable: `IF(bca.id IS NOT NULL AND bcn.id IS NOT NULL, true, false)`
        };

        const orderColumn = columnMappings[sort] || "DATE_FORMAT(MAX(vbp.date_released_to_supplier), '%Y-%m-%d')";
        const orderDirection = order?.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';
        let whereFilter = " WHERE 1=1 ";
        if (search) {
            whereFilter += ` AND (
            vbp.check_no LIKE :search OR 
            vbp.received_amount LIKE :search OR 
            vbp.paid_amount LIKE :search OR             
            vbp.name_on_print LIKE :search OR 
            sm.store_description LIKE :search OR 
            vbp.po_number LIKE :search OR 
            vbp.invoice_number LIKE :search OR 
            vbp.delivery_date LIKE :search OR 
            vbp.date_transmitted LIKE :search OR 
            vbp.date_released_to_supplier LIKE :search OR 
            vbp.payment_status LIKE :search OR 
            vbp.prg_company_name LIKE :search OR 
            vbp.collection_site LIKE :search OR 
            vbp.received_by LIKE :search OR 
            sp.supplier_company_name LIKE :search OR 
            vbp.supplier_code LIKE :search OR 
            vbp.store_code LIKE :search OR 
            vbp.deduction LIKE :search OR 
            vbp.withholding_tax LIKE :search OR 
            vbp.paid_amount LIKE :search OR 
            vbp.date_received_from_hq_releasing LIKE :search OR 
            vbp.bill_credit_type LIKE :search OR 
            vbp.reference_number LIKE :search OR 
            vbp.net_deduction_amount_vat_ex LIKE :search OR 
            vbp.vat12_percent LIKE :search OR 
            vbp.deduction_withholding_tax LIKE :search OR 
            vbp.vendor_bill_number LIKE :search
            ) `;
        }

        if (checkNumbers?.length > 0) whereFilter += ` AND vbp.check_no IN (:checkNumbers) `;
        if (supplierCodes?.length > 0) whereFilter += ` AND vbp.supplier_code IN (:supplierCodes) `;
        if (storeCodes?.length > 0) whereFilter += ` AND vbp.store_code IN (:storeCodes) `;
        if (poNumbers?.length > 0) whereFilter += ` AND vbp.po_number IN (:poNumbers) `;
        if (startDate && endDate) whereFilter += ` AND vbp.po_date BETWEEN :startDate AND :endDate `;

        if (supplier_codes) whereFilter += ` AND vbp.supplier_code IN (${supplier_codes})`;
        if (store_codes) whereFilter += ` AND vbp.store_code IN (${store_codes})`;
        if (department_codes) whereFilter += ` AND poh.po_department IN (${department_codes}) `;
        if (vendorBillNumbers) whereFilter += ` AND vbp.vendor_bill_number IN (:vendorBillNumbers) `;

        whereFilter += ` AND vbp.check_no IS NOT NULL AND vbp.check_no != '' AND vbp.bill_credit_type IS NOT NULL AND vbp.bill_credit_type != '' `;

        let countQuery = `SELECT COUNT(vbp.check_no) as total 
            FROM vendor_bills_payments as vbp  
            -- LEFT JOIN total_deduction_view AS tdv ON vbp.check_no = tdv.check_no
            -- LEFT JOIN total_deduction_count_view AS tdcv ON vbp.check_no = tdcv.check_no
            -- LEFT JOIN paid_for_count_view AS pfv ON vbp.check_no = pfv.check_no
            -- LEFT JOIN total_deduction_withholding_tax_view AS tdwtv ON vbp.check_no = tdwtv.check_no
            LEFT JOIN store_masters as sm on sm.store_code = vbp.store_code
            LEFT JOIN supplier_masters as sp on sp.supplier_code = vbp.supplier_code
            LEFT JOIN po_headers as poh ON poh.po_number = vbp.po_number
            `;

        countQuery += ` ${whereFilter !== "" ? whereFilter : ""}`;

        const totalResult = await db.sequelize.query(countQuery, {
            type: db.sequelize.QueryTypes.SELECT,
            replacements: {
                search: `%${search}%`, checkNumbers, supplierCodes, storeCodes, poNumbers, vendorBillNumbers, startDate, endDate
            }
        });
        if (isExporting && totalResult[0]?.total > MAX_EXPORT_LIMIT_ROWS) {
            return { code: 0, message: `Please narrow down your filters as number of rows exceeded beyond downloadable limit ${MAX_EXPORT_LIMIT_ROWS}` };
        }
        // for deduction line redirection - rtv, rcr
        // for deduction header - except rtv, rcr
        let query = `
            SELECT 
            MAX(vbp.check_no) as check_no, 
            TRUNCATE(COALESCE(MAX(vbp.received_amount), 0), 2) AS received_amount, 
            -- TRUNCATE(SUM(tdv.total_deduction), 2) AS total_deduction, 
            TRUNCATE(COALESCE(MAX(vbp.deduction), 0), 2) AS total_deduction,
            -- MAX(tdcv.total_deduction_count) AS total_deduction_count, 
            -- COUNT(DISTINCT pfv.po_number) AS paid_for_count, 
            TRUNCATE(COALESCE(vbp.withholding_tax, 0), 2) AS total_deduction_withholding_tax,
            MAX(vbp.name_on_print) AS name_on_print, 
            MAX(sm.store_description) AS store_description, 
            MAX(vbp.po_number) AS po_number, 
            MAX(vbp.invoice_number) AS invoice_number, 
            TRUNCATE(COALESCE(MAX(vbp.received_amount), 0), 2) AS received_amount, 
            DATE_FORMAT(MAX(vbp.delivery_date), '%Y-%m-%d') AS delivery_date, 
            DATE_FORMAT(MAX(vbp.date_transmitted), '%Y-%m-%d') AS date_transmitted, 
            DATE_FORMAT(MAX(vbp.date_released_to_supplier), '%Y-%m-%d') AS date_released_to_supplier, 
            MAX(vbp.payment_status) AS payment_status, 
            MAX(vbp.prg_company_name) AS prg_company_name, 
            MAX(vbp.collection_site) AS collection_site, 
            MAX(vbp.received_by) AS received_by, 
            MAX(sp.supplier_company_name) AS supplier_company_name, 
            MAX(vbp.supplier_code) AS supplier_code, 
            MAX(vbp.store_code) AS store_code, 
            TRUNCATE(COALESCE(SUM(vbp.deduction), 0), 2) AS deduction,  
            TRUNCATE(COALESCE(SUM(vbp.withholding_tax), 0), 2) AS withholding_tax, 
            TRUNCATE(COALESCE(SUM(vbp.paid_amount), 0), 2) AS paid_amount, 
            DATE_FORMAT(MAX(vbp.date_received_from_hq_releasing), '%Y-%m-%d') AS date_received_from_hq_releasing, 
            MAX(vbp.bill_credit_type) AS bill_credit_type,  
            MAX(vbp.reference_number) AS reference_number, 
            TRUNCATE(COALESCE(SUM(vbp.net_deduction_amount_vat_ex), 0), 2) AS net_deduction_amount_vat_ex, 
            SUM(vbp.vat12_percent) AS vat12_percent, 
            SUM(vbp.deduction_withholding_tax) AS deduction_withholding_tax, 
            MAX(vbp.vendor_bill_number) AS vendor_bill_number,
            MAX(vbp.bill_total_amount) AS bill_total_amount,
            TRUNCATE(COALESCE(MAX(vbp.purchase_price_variance_vat_in), 0), 2) as purchase_price_variance_vat_in,
            IF(bca.id IS NOT NULL AND bcn.id IS NOT NULL, true, false) AS is_redirectable
            FROM vendor_bills_payments AS vbp            
            LEFT JOIN store_masters AS sm ON sm.store_code = vbp.store_code
            LEFT JOIN supplier_masters AS sp ON sp.supplier_code = vbp.supplier_code 
            LEFT JOIN po_headers as poh ON poh.po_number = vbp.po_number
            LEFT JOIN bill_credit_applications as bca ON bca.bill_number = vbp.vendor_bill_number
            LEFT JOIN bill_credit_notes AS bcn ON bcn.internal_id = bca.internal_id
        `;

        query += ` ${whereFilter !== "" ? whereFilter : ""} `;
        query += ` GROUP BY vbp.check_no, vbp.po_number, vbp.invoice_number, vbp.received_amount, vbp.delivery_date, vbp.date_transmitted, vbp.date_released_to_supplier, vbp.payment_status, vbp.prg_company_name, vbp.collection_site, vbp.received_by, sp.supplier_company_name, vbp.supplier_code, vbp.store_code, vbp.deduction, vbp.withholding_tax, vbp.paid_amount, vbp.date_received_from_hq_releasing, vbp.bill_credit_type, vbp.reference_number, vbp.net_deduction_amount_vat_ex, vbp.vat12_percent, vbp.deduction_withholding_tax, vbp.vendor_bill_number, is_redirectable `;
        query += ` ORDER BY ${orderColumn} ${orderDirection} `;
        if (!isExporting) {
            query += ` LIMIT :limit OFFSET :offset`;
        }


        const result = await db.sequelize.query(query, {
            type: db.sequelize.QueryTypes.SELECT,
            replacements: {
                limit, offset, search: `%${search}%`, orderColumn, checkNumbers, orderDirection, supplierCodes, storeCodes, poNumbers, vendorBillNumbers, startDate, endDate
            }
        });

        if (isExporting) {
            return { code: 1, message: `Data found successfully.`, data: result };
        }

        return getPagingData(result, totalResult, page, size);
    } catch (error) {
        throw error;
    }
}

export const getDeductionListService = async (
    limit: number,
    offset = 10,
    size = COMMON_PAGE_SIZE,
    page = COMMON_PAGE_NO,
    role?: any,
    req?: any,
) => {
    try {
        const { role: userRole, store_codes, supplier_codes, department_codes } = role;
        const { search, sort, order, checkNumbers, supplierCodes, storeCodes, isExporting } = req?.query;
        const columnMappings: { [key: string]: string } = {
            deduction_type: 'MAX(vbp.bill_credit_type)',
            check_no: 'CAST(vbp.check_no AS UNSIGNED)',
            name_on_print: 'MAX(vbp.name_on_print)',
            store_description: 'MAX(sm.store_description)',
            po_number: 'CAST(vbp.po_number AS UNSIGNED)',
            invoice_number: 'MAX(vbp.invoice_number)',
            received_amount: 'TRUNCATE(MAX(vbp.received_amount), 2)',
            delivery_date: 'MAX(vbp.delivery_date)',
            date_transmitted: 'MAX(vbp.date_transmitted)',
            date_released_to_supplier: 'MAX(vbp.date_released_to_supplier)',
            payment_status: 'MAX(vbp.payment_status)',
            prg_company_name: 'MAX(vbp.prg_company_name)',
            collection_site: 'MAX(vbp.collection_site)',
            received_by: 'MAX(vbp.received_by)',
            supplier_company_name: 'MAX(sp.supplier_company_name)',
            supplier_code: 'MAX(vbp.supplier_code)',
            store_code: 'MAX(vbp.store_code)',
            deduction: 'TRUNCATE(SUM(vbp.deduction), 2)',
            withholding_tax: 'TRUNCATE(SUM(vbp.withholding_tax), 2)',
            paid_amount: 'TRUNCATE(SUM(vbp.paid_amount), 2)',
            date_received_from_hq_releasing: 'MAX(vbp.date_received_from_hq_releasing)',
            bill_credit_type: 'MAX(vbp.bill_credit_type)',
            reference_number: 'MAX(vbp.reference_number)',
            net_deduction_amount_vat_ex: 'TRUNCATE(SUM(vbp.net_deduction_amount_vat_ex), 2)',
            vat12_percent: 'TRUNCATE(SUM(vbp.vat12_percent), 2)',
            deduction_withholding_tax: 'TRUNCATE(SUM(vbp.deduction_withholding_tax), 2)',
            vendor_bill_number: 'MAX(vbp.vendor_bill_number)',
            bill_total_amount: 'MAX(vbp.bill_total_amount)',
            purchase_price_variance_vat_in: 'MAX(vbp.purchase_price_variance_vat_in)'
        };

        const orderColumn = columnMappings[sort] || 'vbp.id';
        const orderDirection = order?.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

        let whereFilter = " WHERE 1=1 ";

        if (search) {
            whereFilter += ` AND (
                vbp.check_no LIKE :search OR
                vbp.name_on_print LIKE :search OR
                sm.store_description LIKE :search OR
                vbp.po_number LIKE :search OR
                vbp.invoice_number LIKE :search OR
                vbp.received_amount LIKE :search OR
                vbp.delivery_date LIKE :search OR
                vbp.date_transmitted LIKE :search OR
                vbp.date_released_to_supplier LIKE :search OR
                vbp.payment_status LIKE :search OR
                vbp.prg_company_name LIKE :search OR
                vbp.collection_site LIKE :search OR
                vbp.received_by LIKE :search OR
                sp.supplier_company_name LIKE :search OR
                vbp.supplier_code LIKE :search OR
                vbp.store_code LIKE :search OR
                vbp.deduction LIKE :search OR
                vbp.withholding_tax LIKE :search OR
                vbp.paid_amount LIKE :search OR
                vbp.date_received_from_hq_releasing LIKE :search OR
                vbp.bill_credit_type LIKE :search OR
                vbp.reference_number LIKE :search OR
                vbp.net_deduction_amount_vat_ex LIKE :search OR
                vbp.vat12_percent LIKE :search OR
                vbp.deduction_withholding_tax LIKE :search OR
                vbp.vendor_bill_number LIKE :search
            ) `;
        }

        if (supplierCodes?.length > 0) whereFilter += ` AND vbp.supplier_code IN (:supplierCodes) `;
        if (storeCodes?.length > 0) whereFilter += ` AND vbp.store_code IN (:storeCodes) `;
        if (checkNumbers?.length > 0) whereFilter += ` AND vbp.check_no IN (:checkNumbers) `;

        whereFilter += supplier_codes ? ` AND vbp.supplier_code IN (${supplier_codes}) ` : ``;
        whereFilter += store_codes ? ` AND vbp.store_code IN (${store_codes}) ` : ``;

        whereFilter += department_codes ? ` AND poh.po_department IN (${department_codes}) ` : ``;

        whereFilter += ` AND vbp.check_no IS NOT NULL AND vbp.check_no != '' AND vbp.bill_credit_type IS NOT NULL AND vbp.bill_credit_type != '' `;

        let countQuery = `SELECT COUNT(DISTINCT vbp.check_no) as total 
            FROM vendor_bills_payments as vbp 
            LEFT JOIN store_masters as sm on sm.store_code = vbp.store_code
            LEFT JOIN supplier_masters as sp on sp.supplier_code = vbp.supplier_code
            LEFT JOIN po_headers as poh ON poh.po_number = vbp.po_number
            `;

        countQuery += ` ${whereFilter !== "" ? whereFilter : ""}`;

        const totalResult = await db.sequelize.query(countQuery, {
            type: db.sequelize.QueryTypes.SELECT,
            replacements: {
                search: `%${search}%`, supplierCodes, storeCodes, checkNumbers
            }
        });
        if (isExporting && totalResult[0]?.total > MAX_EXPORT_LIMIT_ROWS) {
            return { code: 0, message: `Please narrow down your filters as number of rows exceeded beyond downloadable limit ${MAX_EXPORT_LIMIT_ROWS}` };
        }
        let query = `
            SELECT 
            MAX(vbp.check_no) as check_no, 
            MAX(vbp.name_on_print) AS name_on_print, 
            MAX(sm.store_description) AS store_description, 
            MAX(vbp.po_number) AS po_number, 
            MAX(vbp.invoice_number) AS invoice_number, 
            TRUNCATE(COALESCE(MAX(vbp.received_amount), 0), 2) AS received_amount, 
            DATE_FORMAT(MAX(vbp.delivery_date), '%Y-%m-%d') AS delivery_date, 
            DATE_FORMAT(MAX(vbp.date_transmitted), '%Y-%m-%d') AS date_transmitted, 
            DATE_FORMAT(MAX(vbp.date_released_to_supplier), '%Y-%m-%d') AS date_released_to_supplier, 
            MAX(vbp.payment_status) AS payment_status, 
            MAX(vbp.prg_company_name) AS prg_company_name, 
            MAX(vbp.collection_site) AS collection_site, 
            MAX(vbp.received_by) AS received_by, 
            MAX(sp.supplier_company_name) AS supplier_company_name, 
            MAX(vbp.supplier_code) AS supplier_code, 
            MAX(vbp.store_code) AS store_code, 
            MAX(TRUNCATE(COALESCE(vbp.deduction, 0), 2)) AS deduction,  
            TRUNCATE(COALESCE(SUM(vbp.withholding_tax), 0), 2) AS withholding_tax, 
            TRUNCATE(COALESCE(SUM(vbp.paid_amount), 0), 2) AS paid_amount, 
            DATE_FORMAT(MAX(vbp.date_received_from_hq_releasing), '%Y-%m-%d') AS date_received_from_hq_releasing, 
            MAX(vbp.bill_credit_type) AS deduction_type,  
            MAX(vbp.reference_number) AS reference_number, 
            TRUNCATE(COALESCE(SUM(vbp.net_deduction_amount_vat_ex), 0), 2) AS net_deduction_amount_vat_ex, 
            TRUNCATE(COALESCE(SUM(vbp.vat12_percent), 0), 2) AS vat12_percent, 
            TRUNCATE(COALESCE(SUM(vbp.deduction_withholding_tax), 0), 2) AS deduction_withholding_tax, 
            MAX(vbp.vendor_bill_number) AS vendor_bill_number,
            MAX(vbp.bill_total_amount) AS bill_total_amount,
            MAX(vbp.purchase_price_variance_vat_in) as purchase_price_variance_vat_in
            FROM 
            vendor_bills_payments AS vbp
            LEFT JOIN store_masters as sm on sm.store_code = vbp.store_code
            LEFT JOIN supplier_masters as sp on sp.supplier_code = vbp.supplier_code
            LEFT JOIN po_headers as poh ON poh.po_number = vbp.po_number
        `;

        query += ` ${whereFilter !== "" ? whereFilter : ""} `;
        query += `GROUP BY vbp.check_no, vbp.reference_number`;
        query += ` ORDER BY ${orderColumn} ${orderDirection} `;
        if (!isExporting) {
            query += ` LIMIT :limit OFFSET :offset`;
        }


        const result = await db.sequelize.query(query, {
            type: db.sequelize.QueryTypes.SELECT,
            replacements: {
                limit, offset, search: `%${search}%`, orderColumn, orderDirection, supplierCodes, storeCodes, checkNumbers
            }
        });

        if (isExporting) {
            return { code: 1, message: `Data found successfully.`, data: result };
        }

        return getPagingData(result, totalResult, page, size);
    } catch (error) {
        throw error;
    }
}