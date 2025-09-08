import { PoHeader, StoreMaster, SupplierMaster, PohSchedule, PohInv, PohAsn, PolGrn, VendorBillsPayments } from "../../../../db/models";
import db from "../../../../db";
import { getPagingData } from "../../../../utils/pagination";
import HelperQuery from "../../../../utils/HelperQuery";
import { addPoTrackingBulk } from "../../../../utils/HelperQuery";
import config from "../../../../config/global.constants";
const { MAX_EXPORT_LIMIT_ROWS, DEFAULT_CURRENCY, ROLES } = config;
const { fn, col } = require('sequelize');
import crypto from "crypto";

export const getAllService = async (
  filters: string[],
  limit = 0,
  size = 10,
  page = 0,
  role?: any,
  req?: any,
) => {
  try {
    const { store_codes, supplier_codes, department_codes } = role;
    const { list_type, search, supplierCodes, storeCodes, poNumbers, startDate, endDate, scheduledList, sort, order } = req?.query; // new, cancelled, confirmed
    const columnMappings: { [key: string]: string } = {
      p_num: 'po.po_number',
      created_on: 'MAX(po.po_date)',
      elapse_time_supplier: 'DATEDIFF(MAX(po.release_date), MAX(po.po_date))',
      expect_on: 'MAX(po.po_expected_delivery_date)',
      po_status: 'MAX(po.po_status)',
      code: 'MAX(sm.store_code)',
      desc: 'MAX(sm.store_description)',
      total_qty: 'SUM(pl.po_total_qty)',
      total_cost: 'ROUND(SUM(po.po_net_value), 2)',
      poStatus: `CASE 
      WHEN MAX(po.po_status) = '3' THEN 'released'
      WHEN MAX(po.po_status) = '9' THEN 'cancelled'
      ELSE 'unknown'
      END`,
      acknowledge_status: 'MAX(po.po_acknowledge_status)',
      release_date: "DATE_FORMAT(MAX(po.release_date), '%Y-%m-%d')",
      po_cancel_date: 'MAX(po.po_cancel_date)',
      supplier_code: 'MAX(po.supplier_code)',
      supplier_company_name: 'MAX(spm.supplier_company_name)',
      delivery_status: `CASE 
      WHEN MAX(pos.delivery_task_status) IS NULL THEN 'Not Created'
      WHEN MAX(pos.delivery_task_status) = 'pending' THEN 'Pending'
      WHEN MAX(pos.delivery_task_status) = 'resubmitted' THEN 'Resubmitted'
      WHEN MAX(pos.delivery_task_status) = 'approved' THEN 'Approved'
      END`,
      invoice_status: `CASE 
      WHEN MAX(phi.id) IS NOT NULL THEN 'Uploaded'
      ELSE 'Not Uploaded'
      END`,
      asn_status: `CASE 
      WHEN MAX(pas.id) IS NOT NULL THEN 'Created'
      ELSE 'Not Created'
      END`,
      grn_status: `CASE 
      WHEN MAX(pgr.vo_trans_no) IS NOT NULL THEN 'Delivered'
      ELSE 'Not Delivered'
      END`,
      payment_status: 'MAX(vbp.payment_status)',
      buyer_name: 'ANY_VALUE(b.description)',
    };

    const orderColumn = columnMappings[sort] || 'MAX(po.updated_at)';
    const orderDirection = order?.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
    let whereFilter = " WHERE 1=1 ";
    if (filters.length) {
      whereFilter += ` AND ${filters.join(" AND ")} `;
    }

    if (list_type == 'new') {
      whereFilter += ` AND po.po_status = '3' AND po.po_acknowledge_status = '1'  `;
    } else if (list_type == 'confirm') {
      whereFilter += ` AND po.po_status = '3' AND po.po_acknowledge_status = '2' `;
    } else if (list_type == 'cancelled') {
      whereFilter += ` AND po.po_status = '9' `;
    }

    if (search) {
      whereFilter += ` AND (
      po.po_number LIKE :search OR 
      po.po_date LIKE :search OR 
      po.po_expected_delivery_date LIKE :search OR 
      po.po_status LIKE :search OR 
      sm.store_code LIKE :search OR 
      sm.store_description LIKE :search OR 
      pl.po_total_qty LIKE :search OR 
      pl.po_tot_val_at_cp LIKE :search OR 
      po.po_acknowledge_status LIKE :search OR 
      po.release_date LIKE :search OR
      po.supplier_code LIKE :search OR
      spm.supplier_company_name LIKE :search OR
      (
        CASE 
        WHEN pos.delivery_task_status IS NULL THEN 'Not Created'
        WHEN pos.delivery_task_status = 'pending' THEN 'Pending'
        WHEN pos.delivery_task_status = 'resubmitted' THEN 'Resubmitted'
        WHEN pos.delivery_task_status = 'approved' THEN 'Approved'
        END
      ) LIKE :search OR
      (
        CASE 
        WHEN phi.id IS NOT NULL THEN 'Uploaded'
        ELSE 'Not Uploaded'
        END
      ) LIKE :search OR
      (
        CASE 
        WHEN pas.id IS NOT NULL THEN 'Created'
        ELSE 'Not Created'
        END
      ) LIKE :search OR
      (
        CASE 
        WHEN pgr.vo_trans_no IS NOT NULL THEN 'Delivered'
        ELSE 'Not Delivered'
        END
      ) LIKE :search OR
      vbp.payment_status LIKE :search OR
      b.description LIKE :search
      )`;
    }

    if (supplierCodes) {
      whereFilter += ` AND po.supplier_code IN (:supplierCodes)  `;
    }

    if (storeCodes) {
      whereFilter += ` AND po.store_code IN (:storeCodes)  `;
    }

    if (poNumbers) {
      whereFilter += ` AND po.po_number IN (:poNumbers)  `;
    }

    if (startDate && endDate) {
      whereFilter += ` AND po.po_date BETWEEN :startDate AND :endDate  `;
    }


    whereFilter += supplier_codes ? ` AND po.supplier_code IN (${supplier_codes}) ` : ``;

    whereFilter += store_codes ? ` AND po.store_code IN (${store_codes})  ` : '';

    whereFilter += department_codes ? ` AND po.po_department IN (${department_codes})  ` : ``;


    let countQuery = `SELECT COUNT(DISTINCT po.po_number) as total FROM po_headers as po`;
    countQuery += ` LEFT JOIN store_masters as sm on sm.store_code = po.store_code`;
    countQuery += ` LEFT JOIN supplier_masters as spm ON spm.supplier_code = po.supplier_code `;
    countQuery += ` INNER JOIN po_lines as pl on po.po_number = pl.po_number `;
    countQuery += ` LEFT JOIN poh_schedules as pos ON po.po_number = pos.po_number `;
    countQuery += ` LEFT JOIN poh_grn as pgr ON po.po_number = pgr.po_trans_no `;
    countQuery += ` LEFT JOIN poh_invs as phi ON po.po_number = phi.po_number `;
    countQuery += ` LEFT JOIN poh_asns as pas ON phi.id = pas.poh_invoice_id `;
    countQuery += ` LEFT JOIN vendor_bills_payments as vbp ON po.po_number = vbp.po_number `;
    countQuery += ` LEFT JOIN buyer as b ON b.code = po.buyer_code `;
    countQuery += ` ${whereFilter !== "" ? whereFilter : ""} `;
    scheduledList === false && (countQuery += ` AND pos.id IS NULL AND pgr.po_trans_no IS NULL `);
    scheduledList === true && (countQuery += ` AND pos.id IS NOT NULL `);

    const totalResult = await db.sequelize.query(countQuery, {
      type: db.sequelize.QueryTypes.SELECT,
      replacements: {
        search: `%${search}%`,
        supplierCodes,
        storeCodes,
        poNumbers,
        startDate,
        endDate,
      }
    });
    let query = `
    SELECT 
      po.po_number AS p_num,
      MAX(po.po_date) AS created_on,
      DATEDIFF(MAX(po.release_date), MAX(po.po_date)) AS elapse_time_supplier,
      MAX(po.po_expected_delivery_date) AS expect_on,
      MAX(po.po_status) AS po_status,
      MAX(sm.store_code) AS code,
      MAX(sm.store_description) AS 'desc',
      SUM(pl.po_total_qty) AS total_qty,
      MAX(ROUND(po.po_net_value, 2)) AS total_cost,
      CASE 
        WHEN MAX(po.po_status) = '3' THEN 'released'
        WHEN MAX(po.po_status) = '9' THEN 'cancelled'
        ELSE 'unknown'
      END AS poStatus,
      MAX(po.po_acknowledge_status) AS acknowledge_status,
      DATE_FORMAT(MAX(po.release_date), '%Y-%m-%d') AS release_date,
      MAX(po.po_cancel_date) AS po_cancel_date,
      MAX(po.supplier_code) AS supplier_code,
      MAX(spm.supplier_company_name) AS supplier_company_name,
      CASE 
        WHEN MAX(pos.delivery_task_status) IS NULL THEN 'Not Created'
        WHEN MAX(pos.delivery_task_status) = 'pending' THEN 'Pending'
        WHEN MAX(pos.delivery_task_status) = 'resubmitted' THEN 'Resubmitted'
        WHEN MAX(pos.delivery_task_status) = 'approved' THEN 'Approved'
      END AS delivery_status,
      CASE 
        WHEN MAX(phi.id) IS NOT NULL THEN 'Uploaded'
        ELSE 'Not Uploaded'
      END AS invoice_status,
      CASE 
        WHEN MAX(pas.id) IS NOT NULL THEN 'Created'
        ELSE 'Not Created'
      END AS asn_status,
      CASE 
        WHEN MAX(pgr.vo_trans_no) IS NOT NULL THEN 'Delivered'
        ELSE 'Not Delivered'
      END AS grn_status,
      MAX(vbp.payment_status) AS payment_status,
      ANY_VALUE(b.description) AS buyer_name
    FROM po_headers as po LEFT JOIN store_masters as sm on sm.store_code = po.store_code `;
    query += ` JOIN po_lines as pl on po.po_number = pl.po_number  `;
    query += ` LEFT JOIN supplier_masters as spm ON spm.supplier_code = po.supplier_code `;
    query += ` LEFT JOIN poh_invs as phi ON po.po_number = phi.po_number `;
    query += ` LEFT JOIN poh_asns as pas ON phi.id = pas.poh_invoice_id `;
    query += ` LEFT JOIN poh_grn as pgr ON po.po_number = pgr.po_trans_no `;
    query += ` LEFT JOIN vendor_bills_payments as vbp ON po.po_number = vbp.po_number `;
    query += ` LEFT JOIN poh_schedules as pos on po.po_number = pos.po_number `;
    query += ` LEFT JOIN buyer as b ON b.code = po.buyer_code `;
    query += ` ${whereFilter !== "" ? whereFilter : ""} `;
    scheduledList === false && (query += ` AND pos.id IS NULL AND pgr.po_trans_no IS NULL `);
    scheduledList === true && (query += ` AND pos.id IS NOT NULL `);
    query += ` group by po.po_number `;
    query += ` ORDER BY ${orderColumn} ${orderDirection}, po.po_number ASC`;
    query += ` LIMIT :limit OFFSET :size `;

    const result = await db.sequelize.query(query, {
      type: db.sequelize.QueryTypes.SELECT,
      replacements: {
        limit, size, search: `%${search}%`,
        supplierCodes,
        storeCodes,
        poNumbers,
        startDate,
        endDate,
      }
    });

    return getPagingData(result, totalResult, page, size);
  } catch (e) {
    throw e;
  }
};

// Not in use currently from both frontend and backend 28-05-2025
export const confirmMultiPoService = async (
  filters: string[],
  role?: any,
  req?: any,
) => {
  try {
    if (role?.role !== ROLES.VENDOR) {
      return { code: 0, message: 'You are not authorized to confirm POs. Please login as supplier' };
    }
    const { role: userRole, store_codes, supplier_codes } = role;
    const { list_type, search, supplierCodes, storeCodes, poNumbers, startDate, endDate, scheduledList } = req?.query; // new, cancelled, confirmed
    let whereFilter = " WHERE 1=1 ";
    if (filters.length) {
      whereFilter += ` AND ${filters.join(" AND ")} `;
    }

    whereFilter += ` AND po.po_status = '3' AND po.po_acknowledge_status = '1'  `;

    if (search) {
      whereFilter += ` AND (po.po_number LIKE :search OR sm.store_description LIKE :search)  `;
    }

    if (supplierCodes) {
      whereFilter += ` AND po.supplier_code IN (:supplierCodes)  `;
    }

    if (storeCodes) {
      whereFilter += ` AND po.store_code IN (:storeCodes)  `;
    }

    if (poNumbers) {
      whereFilter += ` AND po.po_number IN (:poNumbers)  `;
    }

    if (startDate && endDate) {
      whereFilter += ` AND po.po_date BETWEEN :startDate AND :endDate  `;
    }

    if (userRole === ROLES.VENDOR) {
      whereFilter += ` AND po.supplier_code IN (${supplier_codes})  `;
    } else if (userRole === ROLES.STORE_MANAGER) {
      whereFilter += ` AND po.store_code IN (${store_codes})  `;
    }

    let query = `
    SELECT po.po_number
    FROM po_headers as po LEFT JOIN store_masters as sm on sm.store_code = po.store_code `;
    query += ` LEFT JOIN po_lines as pl on po.po_number = pl.po_number  `;
    query += ` LEFT JOIN poh_schedules as pos on po.po_number = pos.po_number `;
    query += ` ${whereFilter !== "" ? whereFilter : ""} `;
    scheduledList === false && (query += ` AND pos.id IS NULL `);
    scheduledList === true && (query += ` AND pos.id IS NOT NULL `);
    query += ` group by po.po_number, po.po_date `;

    const result = await db.sequelize.query(query, {
      type: db.sequelize.QueryTypes.SELECT,
      replacements: {
        search: `%${search}%`,
        supplierCodes,
        storeCodes,
        poNumbers,
        startDate,
        endDate,
      }
    });
    if (result?.length > 0) {
      const poNumbersBody = result.map((po: any) => po.po_number);

      const existingOrders = await PoHeader.findAll({
        where: {
          poNumber: poNumbersBody,
          poAcknowledgeStatus: '2'
        },
      });

      if (existingOrders.length > 0) {
        return { code: 0, message: 'Some PO numbers are already acknowledged.', data: null as any };
      }

      const transaction = await db.sequelize.transaction();
      try {
        const updatedCount = await PoHeader.update(
          { poAcknowledgeStatus: '2', poAcknowledgeAt: new Date() },
          {
            where: {
              poNumber: poNumbersBody,
            },
            transaction
          }
        );
        await addPoTrackingBulk(poNumbersBody, 'confirmed', transaction);
        await transaction.commit();
        return { code: 1, message: 'Success.', data: updatedCount[0] > 0 };
      } catch (error) {
        await transaction.rollback();
        throw error;
      }
    }
  } catch (e) {
    throw e;
  }
};

export const exportPoService = async (
  filters: string[],
  role?: any,
  req?: any,
) => {
  try {
    const counts = await getPoDownloadCounts(filters, role, req);
    if (counts?.data?.poHeaders > MAX_EXPORT_LIMIT_ROWS) {
      return { code: 0, message: `Please narrow down your filters as number of rows in PO headers exceeded the downloadable limit (${MAX_EXPORT_LIMIT_ROWS}).` };
    }
    if (counts?.data?.poLines > MAX_EXPORT_LIMIT_ROWS) {
      return { code: 0, message: `Please narrow down your filters as number of rows in PO lines exceeded the downloadable limit (${MAX_EXPORT_LIMIT_ROWS}).` };
    }
    const { role: userRole, store_codes, supplier_codes, department_codes } = role;
    const { list_type, search, isHeaderOnly } = req?.query; // new, cancelled, confirmed
    let whereFilter = " WHERE 1=1 ";
    if (filters.length) {
      whereFilter += ` AND ${filters.join(" AND ")} `;
    }

    if (list_type == 'new') {
      whereFilter += ` AND po.po_status = '3' AND po.po_acknowledge_status = '1'  `;
    } else if (list_type == 'confirm') {
      whereFilter += ` AND po.po_status = '3' AND po.po_acknowledge_status = '2' `;
    } else if (list_type == 'cancelled') {
      whereFilter += ` AND po.po_status = '9' `;
    }

    if (search) {
      whereFilter += ` AND (po.po_number LIKE :search OR sm.store_description LIKE :search)  `;
    }


    whereFilter += supplier_codes ? ` AND po.supplier_code IN (${supplier_codes})  ` : ``;
    whereFilter += store_codes ? ` AND po.store_code IN (${store_codes})  ` : ``;

    whereFilter += department_codes ? ` AND po.po_department IN (${department_codes})  ` : ``;


    let query = `
    SELECT 
      po.po_number as poNumber, 
      po.po_date as poCreationDate, 
      po.store_code as storeCode, 
      sm.store_description as storeDescription, 
      po.supplier_code as supplierCode, 
      sms.supplier_company_name as supplierName, 
      po.release_date as poReleasedDate, 
      sum(pl.po_total_qty) as poTotalQty, 
      sum(pl.po_tot_val_at_cp) as poValueCostInclTaxes, 
      CASE 
        WHEN po.po_status = '3' THEN 'released' 
        WHEN po.po_status = '9' THEN 'cancelled' 
        ELSE 'unknown' 
      END as poStatus,
      po.po_notes1 as poNotes1, 
      po.po_notes2 as poNotes2 
    FROM po_headers as po 
    LEFT JOIN store_masters as sm on sm.store_code = po.store_code 
    INNER JOIN po_lines as pl on po.po_number = pl.po_number 
    LEFT JOIN supplier_masters as sms on po.supplier_code = sms.supplier_code
    ${whereFilter !== "" ? whereFilter : ""} 
    GROUP BY po.po_number, po.po_date, po.store_code, sm.store_description, po.supplier_code, sms.supplier_company_name, po.release_date, po.po_status, po.po_notes1, po.po_notes2`;

    const data: { poHeaders?: any; poLines?: any } = {};

    const poHeaders = await db.sequelize.query(query, {
      type: db.sequelize.QueryTypes.SELECT,
      replacements: { supplier_codes, store_codes, search: `%${search}%` }
    });

    data.poHeaders = poHeaders;

    if (isHeaderOnly === false || isHeaderOnly === undefined) {
      const poLines = await getPoLines(poHeaders.map((po: any) => po.poNumber));
      data.poLines = poLines;
    }

    return { code: 1, message: 'Data is downloaded successfully.', data };
  } catch (e) {
    throw e;
  }
};


const getPoLines = async (poNumbers: string[]) => {
  if (poNumbers?.length === 0) {
    return [];
  }
  let query = `
    SELECT 
      pl.po_number as poNumber, 
      po.po_date as poCreationDate, 
      pl.product_code as productCode, 
      pm.unique_product_code as unique_product_code, 
      pm.product_short_desc as productDescription, 
      po.store_code as storeCode, 
      sm.store_description as storeDescription, 
      po.po_expected_delivery_date as expectedDeliveryDate, 
      pl.uom_buying as buyingUom, 
      pl.po_total_case_qty as poCaseQty, 
      pl.uom_selling as sellingUom, 
      pl.po_total_qty as poQty, 
      pl.purchase_price as buyingCost, 
      pl.po_tot_discount_val as poDiscountValue, 
      pl.po_tot_val_at_cp as poCost 
    FROM po_lines as pl 
    JOIN po_headers as po ON pl.po_number = po.po_number 
    JOIN store_masters as sm ON po.store_code = sm.store_code 
    JOIN product_masters as pm ON pl.product_code = pm.product_code
    WHERE pl.po_number IN (:poNumbers)
  `;
  return await db.sequelize.query(query, {
    type: db.sequelize.QueryTypes.SELECT,
    replacements: { poNumbers }
  });
}

const getPoDownloadCounts = async (filters: any, role: any, req: any) => {
  const { role: userRole, store_codes, supplier_codes, department_codes } = role;
  const { list_type, search, isHeaderOnly } = req?.query; // new, cancelled, confirmed
  let whereFilter = " WHERE 1=1 ";
  if (filters.length) {
    whereFilter += ` AND ${filters.join(" AND ")} `;
  }

  if (list_type == 'new') {
    whereFilter += ` AND po.po_status = '3' AND po.po_acknowledge_status = '1'  `;
  } else if (list_type == 'confirm') {
    whereFilter += ` AND po.po_status = '3' AND po.po_acknowledge_status = '2'  `;
  } else if (list_type == 'cancelled') {
    whereFilter += ` AND po.po_status = '9'  `;
  }

  if (search) {
    whereFilter += ` AND (po.po_number LIKE :search OR sm.store_description LIKE :search)  `;
  }


  whereFilter += supplier_codes ? ` AND po.supplier_code IN (${supplier_codes})  ` : ``;
  whereFilter += store_codes ? ` AND po.store_code IN (${store_codes})  ` : ``;

  whereFilter += department_codes ? ` AND po.po_department IN (${department_codes})  ` : ``;


  const data: { poHeaders?: number; poLines?: number } = {};
  let poHeaderQuery = `
    SELECT 
    COUNT(DISTINCT po.po_number) as total
    FROM po_headers as po 
    LEFT JOIN store_masters as sm on sm.store_code = po.store_code 
    INNER JOIN po_lines as pl on po.po_number = pl.po_number 
    LEFT JOIN supplier_masters as sms on po.supplier_code = sms.supplier_code
    ${whereFilter !== "" ? whereFilter : ""}`;

  const poHeaders = await db.sequelize.query(poHeaderQuery, {
    type: db.sequelize.QueryTypes.SELECT,
    replacements: { supplier_codes, store_codes, search: `%${search}%` }
  });
  data.poHeaders = poHeaders?.[0]?.total || 0;
  if (isHeaderOnly === false || isHeaderOnly === undefined) {
    let poLineQuery = `
    SELECT 
    COUNT(*) as total
    FROM po_lines as pl 
    INNER JOIN po_headers as po ON pl.po_number = po.po_number 
    JOIN store_masters as sm ON po.store_code = sm.store_code 
    JOIN product_masters as pm ON pl.product_code = pm.product_code
    ${whereFilter !== "" ? whereFilter : ""}
  `;
    const poLines = await db.sequelize.query(poLineQuery, {
      type: db.sequelize.QueryTypes.SELECT,
      replacements: { supplier_codes, store_codes, search: `%${search}%` }
    });
    data.poLines = poLines?.[0]?.total || 0;
  }
  return { code: 1, message: 'Counts found successfully.', data };
}


export const getById = async (id: string, user: any) => {
  // Sanitize and create unique temp table names
  const safeId = id.replace(/[^a-zA-Z0-9]/g, "");
  const suffix = crypto.randomUUID().replace(/-/g, "").slice(0, 8);
  const tempQtyTable = `tmp_po_qty_${safeId}_${suffix}`;
  const tempCaseQtyTable = `tmp_po_case_qty_${safeId}_${suffix}`;

  return await db.sequelize.transaction(async (transaction: any) => {
    try {
      // Create temporary tables
      const tempTable1 = `
        CREATE TEMPORARY TABLE \`${tempQtyTable}\` AS
        SELECT po_number, SUM(po_total_qty) AS cs_total_qty
        FROM po_lines
        GROUP BY po_number;
      `;
      const tempTable2 = `
        CREATE TEMPORARY TABLE \`${tempCaseQtyTable}\` AS
        SELECT po_number, SUM(po_total_case_qty) AS pcs_total_qty
        FROM po_lines
        GROUP BY po_number;
      `;

      await Promise.all([
        db.sequelize.query(tempTable1, { transaction }),
        db.sequelize.query(tempTable2, { transaction }),
      ]);

      const storeData: any = await HelperQuery.userFilters2(
        user,
        db,
        `store_masters as sm`,
        `sm.store_code`,
        ``,
        `po.store_code`,
        `po`
      );

      let query = `
        SELECT po.po_number, po.po_date, po.po_contact, po.po_receiver_no, CONCAT(gl.description,', ',gl.address1,', ',gl.address2,', ',gl.address3) AS bill_to, po.po_status,
        IF(po.po_status=3, 'RELEASED', 'CANCELLED') AS po_status_detail, po.buyer_code, po.po_department, po.po_sub_department, po.po_freight_allowed, 'p_num',
        po.created_at as 'created_on', po.po_expected_delivery_date as 'expect_on', po.po_cancel_date as 'cancel_date',
        sm.store_description as 'poLocation',
        CONCAT(COALESCE(sm.store_description, ''),', ', COALESCE(sm.store_address1, ', '),', ', COALESCE(sm.store_address2, ', '),', ', COALESCE(sm.store_zip, '')) as 'ship_to',
        sm.store_city, sm.store_state, sm.store_country, sm.store_zip, sm.store_code as 'code',
        ROUND(SUM(pl.po_tot_val_at_sp), 2) as total_cost,
        CONCAT(COALESCE(sms.supplier_company_name, ''), ', ', COALESCE(sms.supplier_address1, ''), ', ', COALESCE(sms.supplier_address2, ''),', ',COALESCE(sms.supplier_city, ''),', ',COALESCE(sms.supplier_address4, ''),', ',COALESCE(sms.supplier_zip, ''),', ',COALESCE(sms.supplier_country, '')) as supplier_address,
        sms.supplier_city, sms.supplier_state, sms.supplier_country, sms.supplier_zip,
        po.po_acknowledge_status, po.po_level_discount, po.po_received_date, ROUND(po.po_net_value, 2) as po_net_value, ROUND(po.po_level_sku_discount, 2) as po_level_sku_discount,
        po.po_fob, po.po_ship_via1, po.po_ship_via2, po.po_point, po.po_ship_comment, po.supplier_code,
        b.name as buyer_name, ptm.description as terms, po.po_notes1, po.po_notes2, po.po_notes3,
        plm.description1 as department, po.po_freight_allowed as freight,
        t1.cs_total_qty, t2.pcs_total_qty
        FROM po_headers as po 
        LEFT JOIN po_lines as pl on po.po_number = pl.po_number 
        LEFT JOIN supplier_masters as sms on po.supplier_code = sms.supplier_code
        LEFT JOIN store_masters as sm ON sm.store_code = po.store_code
        LEFT JOIN gl_company as gl ON gl.code = sm.store_attribute8
        LEFT JOIN buyer as b ON b.code = po.buyer_code
        LEFT JOIN payment_term_master as ptm ON ptm.code = po.term_code
        LEFT JOIN product_level_master as plm ON plm.code1 = po.po_department
        LEFT JOIN \`${tempQtyTable}\` AS t1 ON t1.po_number = po.po_number
        LEFT JOIN \`${tempCaseQtyTable}\` AS t2 ON t2.po_number = po.po_number
        WHERE po.po_number = :po_number
      `;

      if (storeData?.[1]) query += ` AND ${storeData[1]} `;

      query += `
        GROUP BY po.po_number, po.po_date, po.po_contact, po.po_receiver_no, gl.description, gl.address1, gl.address2, address3, po.po_status,
        po.buyer_code, po.po_department, po.po_sub_department, po.po_freight_allowed, po.created_at, po.po_expected_delivery_date, po.po_cancel_date,
        sm.store_description, sm.store_address1, sm.store_address2, sm.store_address3, sm.store_address4, sm.store_city, sm.store_state, sm.store_country, sm.store_zip, sm.store_code,
        sms.supplier_company_name, sms.supplier_address1, sms.supplier_address2, sms.supplier_address3, sms.supplier_address4, sms.supplier_city, sms.supplier_state, sms.supplier_country, sms.supplier_zip,
        po.po_acknowledge_status, po.po_level_discount, po.po_received_date, po.po_net_value, po.po_level_sku_discount, po.po_fob, po.po_ship_via1, po.po_ship_via2, po.po_point, po.po_ship_comment,
        b.name, ptm.description, plm.description1, t1.cs_total_qty, t2.pcs_total_qty
      `;

      const poLinesData: any = await HelperQuery.userFilters2(
        user,
        db,
        `po_headers ph`,
        `ph.po_number`,
        ``,
        `pl.po_number`,
        `ph`
      );

      let poLinequery = `
        SELECT pl.product_code, pl.product_code as sku_num, pl.po_total_qty as qty, pl.po_total_case_qty, pl.po_tot_discount_percentage,
        ROUND(pl.purchase_price, 4) as cost, ROUND(pl.po_tot_val_at_sp, 4) as po_tot_val_at_sp, pm.product_full_desc,
        pl.po_total_qty, pl.po_total_case_qty, ROUND(pl.purchase_price, 4) as unit_cost,
        pm.unique_product_code, pm.buying_uom, pm.selling_uom,
        ROUND(pl.po_tot_val_at_cp, 4) as total_cost,
        ph.po_expected_delivery_date as expect_on,
        ROUND(pl.purchase_price, 4) as purchase_price,
        ROUND(pl.po_tot_discount_val, 4) as po_tot_discount_val
        FROM po_lines pl
        LEFT JOIN product_masters as pm ON pm.product_code = pl.product_code
      `;

      if (poLinesData?.[0]) poLinequery += poLinesData[0];
      poLinequery += ` WHERE pl.po_number = :po_number`;
      if (poLinesData?.[1]) poLinequery += ` AND ${poLinesData[1]}`;

      const queryResult = await db.sequelize.query(query, {
        type: db.sequelize.QueryTypes.SELECT,
        replacements: { po_number: id },
        transaction,
      });

      const poLinequeryResult = await db.sequelize.query(poLinequery, {
        type: db.sequelize.QueryTypes.SELECT,
        replacements: { po_number: id },
        transaction,
      });

      return { po: queryResult, units: poLinequeryResult };
    } finally {
      // Always drop temp tables at the end of the transaction
      await db.sequelize.query(`DROP TEMPORARY TABLE IF EXISTS \`${tempQtyTable}\`;`, { transaction });
      await db.sequelize.query(`DROP TEMPORARY TABLE IF EXISTS \`${tempCaseQtyTable}\`;`, { transaction });
    }
  });
};



export const storesList = async (req: any) => {
  let query = `SELECT stm.store_code, stm.store_description FROM store_masters as stm`;
  return await db.sequelize.query(query, {
    type: db.sequelize.QueryTypes.SELECT,
    replacements: {
      // userId: req.currentUser.id,
    }
  });
}

export const vendorList = async (req: any) => {
  let query = `SELECT sum.supplier_code, sum.supplier_company_name FROM supplier_masters as sum`;
  return await db.sequelize.query(query, {
    type: db.sequelize.QueryTypes.SELECT,
    replacements: {
      // userId: req.currentUser.id,
    }
  });
}

export const confirmNewOrderService = async (req: any) => {
  try {
    const { poNumbers } = req.body;
    if (Array.isArray(poNumbers) && poNumbers.length > 0) {

      const existingOrders = await PoHeader.findAll({
        where: {
          poNumber: poNumbers,
          poAcknowledgeStatus: '2'
        },
      });

      if (existingOrders.length > 0) {
        return { code: 0, message: 'Some PO numbers are already acknowledged.', data: null as any };
      }

      const cancelledOrders = await PoHeader.findAll({
        where: {
          poNumber: poNumbers,
          poStatus: '9'
        },
      });

      if (cancelledOrders.length > 0) {
        const cancelledOrderIds = cancelledOrders.map(po => po.poNumber);
        return { code: 0, message: 'Some PO numbers are cancelled and cannot be acknowledged.', data: cancelledOrderIds };
      }

      const transaction = await db.sequelize.transaction();
      try {
        const updatedCount = await PoHeader.update(
          { poAcknowledgeStatus: '2', poAcknowledgeAt: new Date() },
          {
            where: {
              poNumber: poNumbers,
            },
            transaction
          }
        );
        await addPoTrackingBulk(poNumbers, 'confirmed', transaction);
        await transaction.commit();
        return { code: 1, message: 'Success.', data: updatedCount[0] > 0 };
      } catch (error) {
        await transaction.rollback();
        throw error;
      }
    }
    return false;
  } catch (error) {
    console.log("🚀 ~ confirmNewOrderService ~ error:", error);
    throw error;
  }
}


export const getPoTrackingByPoNumber = async (poNumber: string, role: any) => {
  try {
    const { role: userRole, store_codes, supplier_codes, department_codes } = role;
    // created, confirmed, scheduled_created, scheduled_approved, invoiced, asn, delivered, payment 
    const query = `SELECT pt.status,  DATE_FORMAT(pt.created_at, '%Y-%m-%d') as created_at 
                  FROM po_tracking pt INNER JOIN po_headers as poh ON poh.po_number = pt.po_number 
                  WHERE pt.po_number = :poNumber
                  ${store_codes ? ` AND poh.store_code IN (${store_codes})` : ``}
                  ${supplier_codes ? ` AND poh.supplier_code IN (${supplier_codes})` : ``}
                  ${department_codes ? ` AND poh.po_department IN (${department_codes})` : ``}
                  ORDER BY pt.created_at ASC`;
    const poTrack: any = await db.sequelize.query(query, {
      type: db.sequelize.QueryTypes.SELECT,
      replacements: { poNumber }
    });
    if (poTrack?.length) {
      const poHeaderData = await PoHeader.findByPk(poNumber, { attributes: ['storeCode', 'supplierCode', 'poExpectedDeliveryDate', [fn('DATE_FORMAT', col('po_acknowledge_at'), '%Y-%m-%d'), 'poAcknowledgeAt']] });
      if (!poHeaderData) {
        return { code: 0, message: `Po Header data not found. It is used to find store and supplier data.`, data: null };
      }
      const storeData: any = poHeaderData?.storeCode ? await StoreMaster.findByPk(poHeaderData?.storeCode, { attributes: ['storeDescription'] }) : null;
      const supplierData: any = await SupplierMaster.findOne({ where: { supplierCode: poHeaderData.supplierCode }, attributes: ['supplierCompanyName'] });

      let scheduled = await PohSchedule.findOne({ where: { poNumber }, attributes: ['id', 'proDelDate'] });

      let invoice = await PohInv.findOne({ where: { poNumber }, attributes: ['id'] });

      let asn = scheduled?.id ? await PohAsn.findOne({ where: { pohScheduleId: scheduled.id }, attributes: ['id'] }) : null;

      poTrack.forEach((entry: any) => {
        if (entry.status === "created") {
          entry.poNumber = poNumber;
          entry.storeName = storeData?.storeDescription;
          entry.supplierName = supplierData?.supplierCompanyName;
          entry.poExpectedDeliveryDate = poHeaderData?.poExpectedDeliveryDate;
        }
        if (entry.status === "confirmed") {
          entry.poNumber = poNumber;
          entry.confirmedOn = poHeaderData.poAcknowledgeAt;
        }

        if (entry.status === 'scheduled_created') {
          entry.id = scheduled.id;
          entry.proDelDate = scheduled.proDelDate;
        }

        if (entry.status === 'scheduled_approved') {
          entry.id = scheduled.id;
        }

        if (entry.status === 'invoiced') {
          entry.id = invoice.id;
        }

        if (entry.status === 'asn') {
          entry.id = asn.id;
        }

      });

      const grn = await PolGrn.findOne({ where: { poTransNo: poNumber }, attributes: ['voTransNo', 'voTransDate'] })
      if (grn) {
        poTrack.push({
          id: grn.voTransNo,
          status: 'grn',
          voTransDate: grn.voTransDate
        })
      }
      const payment = await VendorBillsPayments.findOne({ where: { poNumber }, attributes: ['checkNo', 'paidAmount', 'dateTransmitted'] });
      if (payment) {
        poTrack.push({
          checkNo: payment.checkNo,
          status: 'payment',
          paidAmount: payment.paidAmount,
          paidOn: payment.dateTransmitted
        })
      }
    }
    if (Array.isArray(poTrack)) {
      const poRating = await getPoRatingService(poNumber);
      poTrack.push({ status: 'rating', rating: poRating?.[0] || null });
    }
    return poTrack;
  } catch (error) {
    console.log("🚀 ~ getPoTrackingByPoNumber ~ error:", error);
    return null;
  }
};

export const getMasterPoRatingService = async () => {
  try {
    const query = `SELECT id, rating, description, DATE_FORMAT(created_at, '%Y-%m-%d') as created_at FROM star_rating_master WHERE deleted_at IS NULL`;
    return await db.sequelize.query(query, {
      type: db.sequelize.QueryTypes.SELECT,
    });
  } catch (error) {
    console.log("🚀 ~ masterPoRating ~ error:", error);
    return null;
  }
}

export const addPoRatingService = async (req: any, role: any) => {
  try {
    if (role.role !== ROLES.VENDOR) {
      return { code: 0, message: 'You are not authorized to perform this action. Please login as vendor/supplier' };
    }
    const { poNumber, userId, ratingId, comment } = req.body;
    const { supplier_codes: supplierCodes } = role;
    const supplier_codes = supplierCodes.split(',').map(Number);
    const poExists = await PoHeader.findOne({ where: { poNumber } });
    if (!poExists) {
      return { code: 0, message: 'PO number does not exist.' };
    }
    if (!supplier_codes.includes(poExists.supplierCode)) {
      return { code: 0, message: 'You are not authorized to rate this PO.' };
    }
    const ratingExists = await db.sequelize.query(
      `SELECT id FROM po_rating WHERE po_number = :poNumber AND user_id = :userId`,
      {
        type: db.sequelize.QueryTypes.SELECT,
        replacements: { poNumber, userId }
      }
    );

    if (ratingExists.length > 0) {
      return { code: 0, message: 'Rating already given for this PO by the user.' };
    }

    const query = `
      INSERT INTO po_rating (po_number, user_id, rating_id, comment)
      VALUES (:poNumber, :userId, :ratingId, :comment)
    `;

    await db.sequelize.query(query, {
      type: db.sequelize.QueryTypes.INSERT,
      replacements: { poNumber, userId, ratingId, comment }
    });

    return { code: 1, message: 'Rating added successfully.' };
  } catch (error) {
    console.log("🚀 ~ addPoRatingService ~ error:", error);
    throw error;
  }
};

export const getPoRatingService = async (poNumber: string) => {
  try {
    const query = `
      SELECT 
        pr.id, 
        pr.po_number, 
        pr.user_id, 
        pr.rating_id, 
        pr.comment, 
        sr.rating, 
        sr.description as rating_description, 
        DATE_FORMAT(pr.created_at, '%Y-%m-%d') as created_at 
      FROM po_rating as pr
      JOIN star_rating_master as sr ON pr.rating_id = sr.id
      WHERE pr.po_number = :poNumber
    `;
    return await db.sequelize.query(query, {
      type: db.sequelize.QueryTypes.SELECT,
      replacements: { poNumber }
    });
  } catch (error) {
    console.log("🚀 ~ getPoRatingByPoNumber ~ error:", error);
    throw error;
  }
};

export const poDetailsService = async (id: string, user: any, role?: any) => {
  try {
    const { role: userRole, store_codes, supplier_codes, department_codes } = role;

    //  (SELECT plg1.vo_trans_data FROM pol_grn as plg1 WHERE plg1.po_trans_no = po.po_number LIMIT 1) as expectedReceivedDate, 
    let query = `
      SELECT 
      b.name as buyer, 
      po.po_freight_allowed as freight, 
      po.po_status AS status, 
      po.po_acknowledge_status as poAcknowledgeStatus,
      ptm.description as terms, 
      po.po_contact as contact, 
      CONCAT(sm.store_description, ', ', sm.store_address1, ', ', sm.store_address2, ', ', sm.store_zip) AS poLocation, 
      sm.store_code as storeCode, 
      DATE_FORMAT(po.po_date, '%Y-%m-%d') as createDate, 
      DATE_FORMAT(po.po_cancel_date, '%Y-%m-%d') as cancelledDate, 
      DATE_FORMAT(po.po_expected_delivery_date, '%Y-%m-%d') as expectedDeliveryDate,
      CONCAT(COALESCE(sm.store_description, ''), ', ', COALESCE(sm.store_address1, ''), ', ', COALESCE(sm.store_address2, ''), ', ', COALESCE(sm.store_zip, '')) AS shipTo, 
      CONCAT(gl.description, ', ', gl.address1, ', ', gl.address2, ', ', gl.address3) AS billTo, 
      po.supplier_code as supplierCode, 
      sms.supplier_company_name as supplierName, 
      po.po_notes1 as poNote1,
      po.po_notes2 as poNote2,
      po.po_notes3 as poNote3,
      ROUND(po.po_net_value, 2) as totalCost, 
      po.po_level_discount as discount, 
      '${DEFAULT_CURRENCY}' as currency,
      DATE_FORMAT(po.release_date, '%Y-%m-%d') as releaseDate 
      FROM po_headers as po 
      LEFT JOIN po_lines as pl ON po.po_number = pl.po_number 
      LEFT JOIN supplier_masters as sms ON po.supplier_code = sms.supplier_code 
      LEFT JOIN store_masters as sm ON sm.store_code = po.store_code 
      LEFT JOIN gl_company as gl ON gl.code = sm.store_attribute8
      LEFT JOIN buyer as b ON b.code = po.buyer_code 
      LEFT JOIN payment_term_master as ptm ON ptm.code = po.term_code 
      WHERE po.po_number = :po_number
    `;

    query += store_codes ? ` AND po.store_code IN (${store_codes})` : ``;
    query += supplier_codes ? ` AND po.supplier_code IN (${supplier_codes})` : ``;
    query += department_codes ? ` AND po.po_department IN (${department_codes})` : ``;

    query += ` GROUP BY 
      po.po_number, 
      po.po_date, 
      po.po_contact, 
      po.po_receiver_no, 
      gl.description, 
      gl.address1, 
      gl.address2, 
      gl.address3, 
      po.po_status, 
      po.buyer_code, 
      po.po_expected_delivery_date,
      po.po_department, 
      po.po_sub_department, 
      po.po_freight_allowed, 
      po.created_at, 
      po.po_cancel_date, 
      sm.store_description, 
      sm.store_address1, 
      sm.store_address2, 
      sm.store_address3, 
      sm.store_address4, 
      sm.store_city, 
      sm.store_state, 
      sm.store_country, 
      sm.store_zip, 
      sm.store_code, 
      sms.supplier_company_name, 
      sms.supplier_address1, 
      sms.supplier_address2, 
      sms.supplier_address3, 
      sms.supplier_address4, 
      sms.supplier_city, 
      sms.supplier_state, 
      sms.supplier_country, 
      sms.supplier_zip, 
      po.po_acknowledge_status, 
      po.po_level_discount, 
      po.po_received_date, 
      po.po_net_value, 
      po.po_level_sku_discount, 
      po.po_fob, 
      po.po_ship_via1, 
      po.po_ship_via2, 
      po.po_point, 
      po.po_ship_comment, 
      b.name, 
      ptm.description
    `;

    let poLinequery = `SELECT 
      pl.product_code as productCode, 
      pm.product_full_desc as productName, 
      pl.po_total_qty as poQuantity, 
      plg.vo_tot_qty as grnQuantity,
      ROUND(pl.po_tot_discount_val, 2) as discountAmount,
      ROUND(pl.po_tot_discount_percentage, 2) as discountPercentage,  
      ROUND(pl.po_tot_val_at_sp, 2) as totalCostAtSP,     
      pl.po_total_case_qty as caseQty, 
      ROUND(pl.purchase_price, 2) as unitPrice, 
      ROUND(pl.po_tot_val_at_sp, 2) as totalCost, 
      pl.po_total_qty as proposedDeliveryQuantity,
      '${DEFAULT_CURRENCY}' as currency
    FROM po_lines pl 
    INNER JOIN po_headers as po ON pl.po_number = po.po_number
    LEFT JOIN product_masters as pm ON pm.product_code = pl.product_code
    LEFT JOIN pol_grn as plg ON plg.product_code = pl.product_code AND plg.po_trans_no = pl.po_number WHERE pl.po_number = :po_number
    `;

    const [queryResult] = await db.sequelize.query(query, {
      type: db.sequelize.QueryTypes.SELECT,
      replacements: { po_number: id }
    });

    const productDetails = await db.sequelize.query(poLinequery, {
      type: db.sequelize.QueryTypes.SELECT,
      replacements: { po_number: id }
    });

    let scheduleQuery = `SELECT 
      pos.id as scheduleId,
      pos.remark as remarks,
      pos.delivery_task_status as status,
      pos.pro_del_date as proposedDeliveryDate,
      DATE_FORMAT(pos.created_at, '%Y-%m-%d') as createDate,
      (SELECT DATE_FORMAT(ptr.created_at, '%Y-%m-%d') FROM po_tracking as ptr WHERE ptr.po_number = :poNumber AND ptr.status = 'scheduled_approved') as approveDate,
      pos.delivery_to as deliveryTo,
      pos.new_pro_del_date as newProDelDate,
      IF(pos.can_reschedule=1,'Yes', 'No') as canReschedule,
      pos.no_of_boxes as noOfBoxes, pos.cbm, pos.no_of_times_approved as noOfTimesApproved,
      pos.truck_type as truckType,
      pos.number_of_trucks as numberOfTrucks
    FROM poh_schedules as pos WHERE pos.po_number = :poNumber`;

    const [schedule] = await db.sequelize.query(scheduleQuery, {
      type: db.sequelize.QueryTypes.SELECT,
      replacements: { poNumber: id }
    });

    const invoiceQuery = `SELECT 
      phi.id as invoiceId,
      phi.invoice_document as fileName,
      phi.unique_document_name as fileUniqueName,
      DATE_FORMAT(phi.created_at, '%Y-%m-%d') as createDate,
      phi.remarks
     FROM poh_invs phi WHERE phi.po_number = :poNumber`;
    const [invoice] = await db.sequelize.query(invoiceQuery, {
      type: db.sequelize.QueryTypes.SELECT,
      replacements: { poNumber: id }
    });

    let asnQuery = `SELECT 
    asnDelivery.id as asnDeliveryId,
    pohAsn.id as pohAsnId,
    asnDelivery.contact_person_name as contactName, 
    asnDelivery.vehicle_number as vehicleNumber, 
    asnDelivery.contact_number as contactNumber, 
    asnDelivery.backup_number as backupNumber, 
    asnDelivery.remarks, 
    DATE_FORMAT(pohAsn.created_at, '%Y-%m-%d') as createDate,
    asnDelivery.cbm,
    asnDelivery.no_of_cartons as noOfCartons
    FROM poh_asns as pohAsn     
    INNER JOIN asn_delivery as asnDelivery ON pohAsn.asn_delivery_id  = asnDelivery.id
    INNER JOIN poh_schedules as pohSchedules ON pohAsn.poh_schedules_id = pohSchedules.id
    WHERE pohSchedules.po_number = :poNumber`;
    const [asn] = await db.sequelize.query(asnQuery, {
      type: db.sequelize.QueryTypes.SELECT,
      replacements: { poNumber: id }
    });

    let grnQuery = `
      SELECT 
        plg.vo_trans_no as grnNumber, 
        DATE_FORMAT(plg.vo_trans_date, '%Y-%m-%d') as grnDate,
        pol.product_code as productCode, 
        pm.product_full_desc as productDescription,
        pol.po_total_qty as totalQuantity, 
        plg.vo_tot_qty as grnQuantity, 
        ROUND(pol.po_tot_val_at_cp, 2) as poTotalCost,
        ROUND(plg.vo_net_val, 2) as grnTotalCost 
      FROM pol_grn as plg 
      LEFT JOIN po_lines as pol on pol.po_number = plg.po_trans_no AND pol.product_code = plg.product_code
      INNER JOIN product_masters as pm ON pm.product_code = plg.product_code
      WHERE plg.po_trans_no = :poNumber
    `;
    const grn = await db.sequelize.query(grnQuery, {
      type: db.sequelize.QueryTypes.SELECT,
      replacements: { poNumber: id }
    });

    let paymentQuery = `
      SELECT 
        vbp.invoice_number,
        vbp.check_no,
        vbp.date_transmitted,
        DATE_FORMAT(vbp.date_released_to_supplier, '%Y-%m-%d') as received_date,
        vbp.name_on_print,
        vbp.payment_status,
        vbp.received_amount,
        vbp.prg_company_name,
        vbp.collection_site,
        vbp.received_by
      FROM vendor_bills_payments as vbp
      WHERE vbp.po_number = :poNumber
    `;
    const [payment] = await db.sequelize.query(paymentQuery, {
      type: db.sequelize.QueryTypes.SELECT,
      replacements: { poNumber: id }
    });

    return { reviewPo: queryResult, productDetails, schedule, invoice, asn, grn, payment };
  } catch (error) {
    throw error;
  }
};

export default {
  getAllService,
  getById,
  storesList,
  vendorList,
  confirmNewOrderService
};
