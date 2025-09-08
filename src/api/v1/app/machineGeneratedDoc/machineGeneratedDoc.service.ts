import { BillCreditNotes, BillCreditApplications, SupplierMaster, StoreMaster } from "../../../../db/models";
import db from "../../../../db";
import { getPagingData } from "../../../../utils/pagination";
import config from "../../../../config/global.constants";
const { MAX_EXPORT_LIMIT_ROWS, COMMON_PAGE_SIZE, COMMON_PAGE_NO } = config;
import { GeneratePDFResponseInterface } from "./machineGeneratedDoc.interface";

export const getBillAppliedDataService = async (id: string, role: any): Promise<GeneratePDFResponseInterface> => {
  const supplierCodes = role?.supplier_codes?.split(',') || [];
  const storeCodes = role?.store_codes?.split(',') || [];
  const billCreditNote: any = await BillCreditNotes.findOne({
    where: {
      id,
      ...(supplierCodes.length && { supplierCode: supplierCodes }),
      ...(storeCodes.length && { storeCode: storeCodes }),
    },
    raw: true,
  });

  if (!billCreditNote) {
    return { code: 0, message: "Bill Credit Note not found", data: null };
  }
  const billCreditApplied = await BillCreditApplications.findOne({
    where: {
      internalId: billCreditNote.internalId,
      ...(supplierCodes.length && { supplierCode: supplierCodes }),
      ...(storeCodes.length && { storeCode: storeCodes }),
    },
    raw: true,
  });
  if (!billCreditApplied) {
    return { code: 0, message: "Bill Credit Application not found", data: null };
  }
  const [billReferences, supplier, store, items] = await Promise.all([
    BillCreditApplications.findAll({
      where: {
        debitMemoNo: billCreditApplied.debitMemoNo,
        ...(supplierCodes.length && { supplierCode: supplierCodes }),
        ...(storeCodes.length && { storeCode: storeCodes }),
      },
      attributes: ["billReferenceNo", "billDueDate", "amountDeducted", "debitMemoNo"],
      raw: true,
    }),
    SupplierMaster.findOne({
      where: {
        supplierCode: billCreditApplied.supplierCode,
        ...(supplierCodes.length && { supplierCode: supplierCodes }),
      },
      attributes: ["supplierCode", "supplierCompanyName"],
      raw: true,
    }),
    StoreMaster.findOne({
      where: {
        storeCode: billCreditApplied.storeCode,
        ...(storeCodes.length && { storeCode: storeCodes }),
      },
      attributes: ["storeCode", "storeDescription"],
      raw: true,
    }),
    BillCreditNotes.findAll({
      where: {
        internalId: billCreditApplied.internalId,
        ...(supplierCodes.length && { supplierCode: supplierCodes }),
        ...(storeCodes.length && { storeCode: storeCodes }),
      },
      attributes: [
        "item",
        "description",
        "quantity",
        "units",
        "rate",
        "vatExAmount",
        "vat",
        "wtax",
        "netAmount",
      ],
      raw: true,
    })
  ]);
  return { code: 1, message: "Bill Credit Application found", data: { billCreditApplied, billReferences, billCreditNote, supplier, store, items } };
}

export const getBillAppliedLineDataService = async (debit_memo_no: string, role: any): Promise<GeneratePDFResponseInterface> => {
  const supplierCodes = role?.supplier_codes?.split(',') || [];
  const storeCodes = role?.store_codes?.split(',') || [];
  const billCreditNote: any = await BillCreditNotes.findOne({
    where: {
      debitMemoNo: debit_memo_no,
      ...(supplierCodes.length && { supplierCode: supplierCodes }),
      ...(storeCodes.length && { storeCode: storeCodes }),
    },
    raw: true,
  });

  if (!billCreditNote) {
    return { code: 0, message: "Bill Credit Note not found", data: null };
  }
  const billCreditApplied = await BillCreditApplications.findOne({
    where: {
      internalId: billCreditNote.internalId,
      ...(supplierCodes.length && { supplierCode: supplierCodes }),
      ...(storeCodes.length && { storeCode: storeCodes }),
    },
    raw: true,
  });
  if (!billCreditApplied) {
    // return { code: 0, message: "Bill Credit Application not found", data: null };
  }
  const [billReferences, supplier, store, items] = await Promise.all([
    BillCreditApplications.findAll({
      where: {
        debitMemoNo: debit_memo_no,
        ...(supplierCodes.length && { supplierCode: supplierCodes }),
        ...(storeCodes.length && { storeCode: storeCodes }),
      },
      attributes: ["billReferenceNo", "billDueDate", "amountDeducted", "debitMemoNo"],
      raw: true,
    }),
    SupplierMaster.findOne({
      where: {
        supplierCode: billCreditNote.supplierCode,
        ...(supplierCodes.length && { supplierCode: supplierCodes }),
      },
      attributes: ["supplierCode", "supplierCompanyName"],
      raw: true,
    }),
    StoreMaster.findOne({
      where: {
        storeCode: billCreditNote.storeCode,
        ...(storeCodes.length && { storeCode: storeCodes }),
      },
      attributes: ["storeCode", "storeDescription"],
      raw: true,
    }),
    BillCreditNotes.findAll({
      where: {
        internalId: billCreditNote.internalId,
        ...(supplierCodes.length && { supplierCode: supplierCodes }),
        ...(storeCodes.length && { storeCode: storeCodes }),
      },
      attributes: [
        "item",
        "description",
        "quantity",
        "units",
        "rate",
        "vatExAmount",
        "vat",
        "wtax",
        "netAmount",
      ],
      raw: true,
    })
  ]);
  return { code: 1, message: "Bill Credit Application found", data: { billCreditApplied, billReferences, billCreditNote, supplier, store, items } };
}

export const getDeductionAtHeaderLevelService: any = async (
  limit: number,
  offset = 10,
  size = COMMON_PAGE_SIZE,
  page = COMMON_PAGE_NO,
  role?: any,
  req?: any
) => {
  try {
    const { supplier_codes, store_codes } = role;

    const { search, ids, sort, order, supplierCodes, storeCodes, listType, productCodes, vendorBillNumbers, startDate, endDate, isExporting } = req?.query;

    const columnMappings: { [key: string]: string } = {
      id: 'bcn.id',
      vendor_code: 'sm.supplier_code',
      vendor_name: 'sm.supplier_company_name',
      store_code: 'stm.store_code',
      store_description: 'stm.store_description',
      internal_id: 'bcn.internal_id',
      debit_memo_number: 'bcn.debit_memo_no',
      bill_number: 'bca.bill_reference_no',
      created_date: 'bca.date',
      vat: 'ROUND(bcn.vat, 2)',
      wtax: 'ROUND(bcn.wtax, 2)',
      net_amount: 'ROUND(bcn.net_amount, 2)',
      amount_to_be_deducted: 'ROUND(bcn.vat_ex_amount - bcn.vat - bcn.wtax, 2)',
      amount_remaining: 'ROUND(bcn.vat_ex_amount - bcn.vat - bcn.wtax + bca.amount_deducted, 2)',
      amount_deducted: 'ROUND(bca.amount_deducted, 2)',
      deduction_type: 'bcn.transaction_type',
      vendor_bill_number: 'bca.bill_number',
      date_applied: "DATE_FORMAT(bca.date_applied, '%Y-%m-%d %H:%i:%s')",
      vat_ex_amount: 'ROUND(bcn.vat_ex_amount, 2)'
    };

    const orderColumn = columnMappings[sort] || 'bcn.id';
    const orderDirection = order?.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

    let whereFilter = " WHERE 1=1 ";
    if (search) {
      whereFilter += ` AND (                
        bcn.id LIKE :search OR      
        sm.supplier_code LIKE :search OR 
        sm.supplier_company_name LIKE :search OR 
        stm.store_code LIKE :search OR 
        stm.store_description LIKE :search OR 
        bcn.internal_id LIKE :search OR 
        bcn.debit_memo_no LIKE :search OR 
        bca.bill_reference_no LIKE :search OR 
        DATE_FORMAT(bca.date, '%Y-%m-%d') LIKE :search OR 
        DATE_FORMAT(bca.date_applied, '%Y-%m-%d %H:%i:%s') LIKE :search OR
        ROUND(bcn.vat, 2) LIKE :search OR 
        ROUND(bcn.wtax, 2) LIKE :search OR 
        ROUND(bcn.net_amount, 2) LIKE :search OR 
        ROUND(bcn.vat_ex_amount + bcn.vat, 2) LIKE :search OR 
        ROUND(bca.amount_deducted, 2) LIKE :search OR 
        ROUND(bcn.vat_ex_amount + bcn.vat - bcn.wtax, 2) LIKE :search OR 
        bcn.transaction_type LIKE :search OR
        bca.bill_number LIKE :search
      )`;

    }

    (supplierCodes) && (whereFilter += ` AND bcn.supplier_code IN (:supplierCodes) `);

    (storeCodes) && (whereFilter += ` AND bcn.store_code IN (:storeCodes) `);

    (productCodes) && (whereFilter += ` AND bcn.product_code IN (:productCodes) `);

    whereFilter += supplier_codes ? ` AND bcn.supplier_code IN (${supplier_codes}) ` : ``;
    whereFilter += store_codes ? ` AND bcn.store_code IN (${store_codes}) ` : ``;

    whereFilter += startDate ? ` AND bca.date_applied >= :startDate ` : ``;
    whereFilter += endDate ? ` AND bca.date_applied <= :endDate ` : ``;
    whereFilter += listType ? ` AND bcn.transaction_type = :listType ` : ``;
    whereFilter += ids ? ` AND bcn.id IN (:ids) ` : ``;
    whereFilter += ` AND bcn.transaction_type IN ('Advances', 'Demo Power', 'Journal', 'Others', 'Rebate', 'Suppliers Penalty') `;
    whereFilter += vendorBillNumbers ? ` AND bca.bill_number IN (:vendorBillNumbers) ` : ``;

    let countQuery = `SELECT 
      COUNT(bcn.internal_id) as total 
    FROM bill_credit_notes as bcn
    LEFT JOIN bill_credit_applications as bca ON bca.internal_id = bcn.internal_id
    LEFT JOIN supplier_masters as sm ON sm.supplier_code = bcn.supplier_code
    LEFT JOIN store_masters as stm ON stm.store_code = bcn.store_code 
    `;
    countQuery += ` ${whereFilter !== "" ? whereFilter : ""}`;

    const totalResult = await db.sequelize.query(countQuery, {
      type: db.sequelize.QueryTypes.SELECT,
      replacements: {
        search: `%${search}%`, ids, supplierCodes, storeCodes, vendorBillNumbers, startDate, endDate, listType
      }
    });

    if (isExporting && totalResult[0]?.total > MAX_EXPORT_LIMIT_ROWS) {
      return { code: 0, message: `Please narrow down your filters as number of rows exceeded beyond downloadable limit ${MAX_EXPORT_LIMIT_ROWS}` };
    }
    // Vendor code	Vendor Name	Store Code	Store Description	Internal ID, Debit Memo Number,	Bill Number	Created Date	VAT	WTAX	NETAMOUNT
    let query = `
      SELECT 
          bcn.id AS id,
        bcn.supplier_code AS vendor_code,
        sm.supplier_company_name AS vendor_name,
        stm.store_code AS store_code,
        stm.store_description AS store_description,
        bcn.internal_id AS internal_id,
        bcn.debit_memo_no AS debit_memo_number,
        bca.bill_reference_no AS bill_number,
        DATE_FORMAT(bca.date, '%Y-%m-%d') AS created_date,
        DATE_FORMAT(bca.date_applied, '%Y-%m-%d %H:%i:%s') AS date_applied,
        bcn.id AS id,
        DATE_FORMAT(bca.date, '%Y-%m-%d') AS created_date,
        DATE_FORMAT(bca.date_applied, '%Y-%m-%d %H:%i:%s') AS date_applied,
        ROUND(bcn.vat, 2) AS vat,
        ROUND(bcn.wtax, 2) AS wtax,
        ROUND(bcn.net_amount, 2) AS net_amount,
        ROUND(bcn.vat_ex_amount, 2) AS vat_ex_amount,
        ROUND(bcn.vat_ex_amount + bcn.vat + bcn.wtax, 2) AS amount_to_be_deducted,
        ROUND(bca.amount_deducted, 2) AS amount_deducted,
        ROUND(bcn.vat_ex_amount + bcn.vat + bcn.wtax + bca.amount_deducted, 2) AS amount_remaining,
        bcn.transaction_type AS deduction_type,
        bca.bill_number as vendor_bill_number
      FROM bill_credit_notes as bcn
      LEFT JOIN bill_credit_applications as bca ON bca.internal_id = bcn.internal_id
      LEFT JOIN supplier_masters as sm ON sm.supplier_code = bcn.supplier_code
      LEFT JOIN store_masters as stm ON stm.store_code = bcn.store_code         
    `;
    query += ` ${whereFilter !== "" ? whereFilter : ""} `;
    // query += ` GROUP BY bcn.internal_id, bcn.debit_memo_no`;
    query += ` ORDER BY ${orderColumn} ${orderDirection}`;

    if (!isExporting) query += ` LIMIT :limit OFFSET :offset`;

    const result = await db.sequelize.query(query, {
      type: db.sequelize.QueryTypes.SELECT,
      replacements: {
        limit, offset, search: `%${search}%`, ids, supplierCodes, storeCodes, vendorBillNumbers, startDate, endDate, listType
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

export const getDeductionAtLineLevelService: any = async (
  limit: number,
  offset = 10,
  size = COMMON_PAGE_SIZE,
  page = COMMON_PAGE_NO,
  role?: any,
  req?: any
) => {
  try {
    const { supplier_codes, store_codes } = role;
    const {
      search, ids, sort, order, supplierCodes, storeCodes, listType,
      productCodes, vendorBillNumbers, startDate, endDate, isExporting
    } = req?.query;

    const orderMappings: Record<string, string> = {
      debit_memo_no: 'bcn.debit_memo_no',
      vendor_code: 'ANY_VALUE(sm.supplier_code)',
      vendor_name: 'ANY_VALUE(sm.supplier_company_name)',
      store_code: 'ANY_VALUE(stm.store_code)',
      store_description: 'ANY_VALUE(stm.store_description)',
      bill_number: 'ANY_VALUE(bca.bill_reference_no)',
      created_date: 'DATE_FORMAT(MAX(bca.date), "%Y-%m-%d")',
      date_applied: 'DATE_FORMAT(MAX(bca.date_applied), "%Y-%m-%d %H:%i:%s")',
      quantity: 'bcn.quantity',
      vat_ex_amount: 'bcn.vat_ex_amount',
      vat: 'bcn.vat',
      wtax: 'bcn.wtax',
      net_amount: 'bcn.net_amount',
      amount_to_be_deducted: 'ROUND(ROUND(bcn.vat_ex_amount, 2) + ROUND(bcn.vat, 2), 2)',
      amount_deducted: 'COALESCE(SUM(ROUND(bca.amount_deducted, 2)), 0)',
      amount_remaining: 'CASE WHEN ROUND(ROUND(bcn.vat_ex_amount, 2) + ROUND(bcn.vat, 2) - ROUND(bcn.wtax, 2) + COALESCE(SUM(ROUND(bca.amount_deducted, 2)), 0), 2) BETWEEN -1 AND 0 THEN 0 ELSE ROUND(ROUND(bcn.vat_ex_amount, 2) + ROUND(bcn.vat, 2) - ROUND(bcn.wtax, 2) + COALESCE(SUM(ROUND(bca.amount_deducted, 2)), 0), 2) END',
      deduction_type: 'bcn.transaction_type',
      vendor_bill_number: 'ANY_VALUE(bca.bill_number)'
    };

    const orderColumn = orderMappings[sort] || 'bcn.debit_memo_no';
    const orderDirection = order?.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

    let conditions = "WHERE 1=1";
    const replacements: any = {
      limit,
      offset,
      search: search ? `%${search}%` : undefined,
      ids, supplierCodes, storeCodes, productCodes, vendorBillNumbers,
      startDate, endDate, listType
    };

    if (listType) conditions += ` AND bcn.transaction_type = :listType`;
    if (supplier_codes) conditions += ` AND bcn.supplier_code IN (${supplier_codes})`;
    if (store_codes) conditions += ` AND bcn.store_code IN (${store_codes})`;
    if (supplierCodes) conditions += ` AND bcn.supplier_code IN (:supplierCodes)`;
    if (storeCodes) conditions += ` AND bcn.store_code IN (:storeCodes)`;
    if (productCodes) conditions += ` AND bcn.product_code IN (:productCodes)`;
    if (ids) conditions += ` AND bcn.debit_memo_no IN (:ids)`;
    conditions += ` AND bcn.transaction_type IN ('RTV', 'RCR') `;
    if (vendorBillNumbers) conditions += ` AND bca.bill_number IN (:vendorBillNumbers)`;

    if (search) {
      conditions += ` AND (
        sm.supplier_code LIKE :search OR
        sm.supplier_company_name LIKE :search OR
        stm.store_code LIKE :search OR
        stm.store_description LIKE :search OR
        bcn.debit_memo_no LIKE :search OR
        bca.bill_reference_no LIKE :search OR
        DATE_FORMAT(bca.date, '%Y-%m-%d') LIKE :search OR
        DATE_FORMAT(bca.date_applied, '%Y-%m-%d %H:%i:%s') LIKE :search OR
        bcn.transaction_type LIKE :search
      )`;
    }
    if (startDate) conditions += ` AND bca.date_applied >= :startDate`;
    if (endDate) conditions += ` AND bca.date_applied <= :endDate`;

    const baseFrom = `
      FROM (
        SELECT
          debit_memo_no,
          MAX(supplier_code) AS supplier_code,
          MAX(store_code) AS store_code,
          ROUND(SUM(quantity), 2) AS quantity,
          ROUND(SUM(vat_ex_amount), 2) AS vat_ex_amount,
          ROUND(SUM(vat), 2) AS vat,
          ROUND(SUM(wtax), 2) AS wtax,
          ROUND(SUM(net_amount), 2) AS net_amount,
          MAX(transaction_type) AS transaction_type
        FROM bill_credit_notes
        GROUP BY debit_memo_no
      ) AS bcn
      LEFT JOIN bill_credit_applications AS bca ON bca.debit_memo_no = bcn.debit_memo_no
      LEFT JOIN supplier_masters AS sm ON sm.supplier_code = bcn.supplier_code
      LEFT JOIN store_masters AS stm ON stm.store_code = bcn.store_code
    `;

    const countQuery = `SELECT COUNT(DISTINCT bcn.debit_memo_no) as total ${baseFrom} ${conditions}`;
    const totalResult = await db.sequelize.query(countQuery, {
      type: db.sequelize.QueryTypes.SELECT,
      replacements
    });

    if (isExporting && totalResult[0]?.total > MAX_EXPORT_LIMIT_ROWS) {
      return {
        code: 0,
        message: `Please narrow down your filters as number of rows exceeded beyond downloadable limit ${MAX_EXPORT_LIMIT_ROWS}`
      };
    }

    const dataQuery = `
      SELECT 
      bcn.debit_memo_no,
      ANY_VALUE(bcn.supplier_code) AS vendor_code,
      ANY_VALUE(sm.supplier_company_name) AS vendor_name,
      ANY_VALUE(stm.store_code) AS store_code,
      ANY_VALUE(stm.store_description) AS store_description,
      ANY_VALUE(bca.bill_reference_no) AS bill_number,
      DATE_FORMAT(MAX(bca.date), '%Y-%m-%d') AS created_date,
      DATE_FORMAT(MAX(bca.date_applied), '%Y-%m-%d %H:%i:%s') AS date_applied,
      bcn.quantity,
      bcn.vat_ex_amount,
      bcn.vat,
      bcn.wtax,
      bcn.net_amount,
      ROUND(bcn.vat_ex_amount + bcn.vat + bcn.wtax, 2) AS amount_to_be_deducted,
      COALESCE(SUM(ROUND(bca.amount_deducted, 2)), 0) AS amount_deducted,
      -- Calculate amount_remaining and set to 0 if between 0 and -1
      ROUND(bcn.vat_ex_amount + bcn.vat + bcn.wtax + COALESCE(SUM(ROUND(bca.amount_deducted, 2)), 0), 2) AS amount_remaining,
      bcn.transaction_type AS deduction_type,
      ANY_VALUE(bca.bill_number) as vendor_bill_number
      ${baseFrom}
      ${conditions}
      GROUP BY bcn.debit_memo_no
      ORDER BY ${orderColumn} ${orderDirection}
      ${!isExporting ? 'LIMIT :limit OFFSET :offset' : ''}
    `;
    /**
    CASE 
        WHEN ROUND(ROUND(bcn.vat_ex_amount, 2) + ROUND(bcn.vat, 2) - ROUND(bcn.wtax, 2) + COALESCE(SUM(ROUND(bca.amount_deducted, 2)), 0), 2) BETWEEN -1 AND 0
        THEN 0
        ELSE ROUND(ROUND(bcn.vat_ex_amount, 2) + ROUND(bcn.vat, 2) - ROUND(bcn.wtax, 2) + COALESCE(SUM(ROUND(bca.amount_deducted, 2)), 0), 2)
     */
    const result = await db.sequelize.query(dataQuery, {
      type: db.sequelize.QueryTypes.SELECT,
      replacements
    });

    if (isExporting) {
      return { code: 1, message: "Data found successfully.", data: result };
    }

    return getPagingData(result, totalResult, page, size);
  } catch (error) {
    throw error;
  }
};