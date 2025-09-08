import { PoLine, PohInv, PolInv, PohSchedule, PohGrn, PohInvsFiles } from "../../../../db/models";
import db from "../../../../db";
import HelperQuery, { addPoTracking } from "../../../../utils/HelperQuery";
import { getPagingData } from "../../../../utils/pagination";
import config from "../../../../config/global.constants";
const { MAX_EXPORT_LIMIT_ROWS } = config;


// doubt about store id for diff roles
const getInvoiceDetails = async (poNumber: string, user: any) => {
  try {
    const invoiceData: any = await HelperQuery.userFilters2(
      user,
      db,
      `pol_invs pli`,
      `pli.poh_inv_id`,
      ``,
      `phi.id`,
      `ph`
    );

    // invoice address details query
    let queryAddress = `SELECT sm.store_address1,sm.store_code, sm.store_address2,sm.store_address3,sm.store_address4,sm.store_city,sm.store_zip,sm.store_state,sm.store_country,cms.currency_code,SUM(pl.purchase_price) amount,IFNULL(ph.po_level_discount,0) po_level_discount  from poh_invs phi`;
    queryAddress += ` ${invoiceData[0]} JOIN po_lines pl on pl.product_code = pli.product_code JOIN store_masters sm on sm.store_code = pl.store_code JOIN country_masters cm on cm.country_name = sm.store_country JOIN currency_masters cms on cm.country_code  = cms.country_code JOIN po_headers ph on ph.store_code = sm.store_code`;

    queryAddress += ` where phi.created_by = :userId AND phi.po_number = :poNumber AND ${invoiceData[1]}`;

    queryAddress += ` GROUP BY pli.product_code`;

    const detailsAddress = await db.sequelize.query(queryAddress, {
      type: db.sequelize.QueryTypes.SELECT,
      replacements: {
        poNumber,
        userId: user.id,
      },
    });

    // invoice supplier details query

    const supplierDatas: any = await HelperQuery.userFilters2(
      user,
      db,
      `supplier_masters sm`,
      `sm.supplier_code`,
      ``,
      `sm.supplier_code`,
      `ph`
    );
    let querySupplier = `SELECT sm.supplier_telefax fax, sm.supplier_phone_no tel, sm.supplier_email email,sm.vat_registered_flag vat,sm.supplier_terms_accepted terms, phi.vendor_invoice_number invoice_number FROM po_headers ph`;
    querySupplier += ` ${supplierDatas[0]} join poh_invs phi on phi.po_number = ph.po_number`;
    querySupplier += ` WHERE ph.po_number=:poNumber AND ${supplierDatas[1]}`;

    const [supplierData] = await db.sequelize.query(querySupplier, {
      type: db.sequelize.QueryTypes.SELECT,
      replacements: {
        poNumber,
      },
    });
    return { supplierData: supplierData || [], detailsAddress };
  } catch (error) {
    console.log({ error });
  }
};

export const createMultiPoDeliveryInvoiceService = async (invoices: any[], user: any, role: any) => {
  const transaction = await db.sequelize.transaction();
  try {
    await Promise.all(invoices.map(async (invoice: any) => {
      const poSchedule = await PohSchedule.findOne({
        where: { id: invoice.pohScheduleId }
      });

      if (!poSchedule) {
        const error: any = new Error(`PO schedule ${invoice.pohScheduleId} does not exist`);
        error.type = 'PO_SCHEDULE_NOT_FOUND';
        throw error;
      }

      if (poSchedule.deliveryTaskStatus !== 'approved') {
        const error: any = new Error(`PO schedule ${invoice.pohScheduleId} delivery task is not approved`);
        error.type = 'DELIVERY_TASK_NOT_APPROVED';
        throw error;
      }

      const existingInvoice = await PohInv.findOne({
        where: { poNumber: poSchedule.poNumber }
      });

      if (existingInvoice) {
        const error: any = new Error(`Invoice for PO number ${poSchedule.poNumber} already exists`);
        error.type = 'INVOICE_ALREADY_EXISTS';
        throw error;
      }

      const grn: any = await PohGrn.findOne({
        where: { poTransNo: poSchedule.poNumber }
      });

      if (grn) {
        const error: any = new Error(`${poSchedule.poNumber} already delivered.`);
        error.type = 'GRN_ALREADY_EXISTS';
        throw error;
      }

      const invoiceHeaderData: any = {
        poNumber: poSchedule.poNumber,
        pohScheduleId: invoice.pohScheduleId,
        remarks: invoice.remarks ? invoice.remarks.map((remark: string) => ({
          type: role.role,
          userId: role.userId,
          user_name: role.user_name,
          message: remark,
          created_at: new Date()
        })) : [],
        createdBy: user.id
      };

      const invoiceHeader = await PohInv.create(invoiceHeaderData, { transaction });
      await addPoTracking(poSchedule.poNumber, 'invoiced', transaction);

      const docs: any[] = await Promise.all(invoice?.documents.map(async (docs: any) => {
        return ({
          pohInvsId: invoiceHeader ? invoiceHeader.id : null,
          invoiceDocument: docs.documentName,
          uniqueDocumentName: docs.uniqueDocumentName,
          createdBy: user.id,
        });
      }));

      await PohInvsFiles.bulkCreate(docs, { transaction });

      const poLines: any = await PoLine.findAll({
        where: { poNumber: poSchedule.poNumber },
      });

      const invoiceLinesData: any = poLines.map((line: any) => ({
        pohHeaderInvId: invoiceHeader ? invoiceHeader.id : null,
        productCode: line.productCode,
        deliveryQuantity: line.poTotalQty,
        createdBy: user.id,
        scheduleType: 'FULL',
      }));

      await PolInv.bulkCreate(invoiceLinesData, { transaction });
    }));

    await transaction.commit();
    return { code: 1, message: 'Invoices created successfully' };
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
}

export const getInvoiceDocumentService = async (fileName: string, role?: any) => {
  const { store_codes, supplier_codes, department_codes } = role;

  let whereClause = ' WHERE pif.unique_document_name = :fileName';
  whereClause += store_codes ? ` AND poh.store_code IN (${store_codes}) ` : ``;
  whereClause += supplier_codes ? ` AND poh.supplier_code IN (${supplier_codes})` : ``;
  whereClause += department_codes ? ` AND poh.po_department IN (${department_codes})` : ``;
  let query = `
    SELECT 
      poh.supplier_code, poh.store_code, poh.po_department, pif.invoice_document, pif.unique_document_name 
    FROM poh_invs as phi 
    INNER JOIN po_headers as poh
    ON poh.po_number = phi.po_number
    INNER JOIN poh_invs_files as pif ON pif.poh_invs_id = phi.id
    `;
  query += whereClause;
  query += ` LIMIT 1 `;
  const [result] = await db.sequelize.query(query, {
    type: db.sequelize.QueryTypes.SELECT,
    replacements: { fileName }
  });
  return result;
};

export const getAllInvoiceDocService = async (invoiceId: number, role?: any) => {
  const { store_codes, supplier_codes, department_codes } = role;

  let whereClause = ' WHERE phi.id = :invoiceId';
  whereClause += store_codes ? ` AND poh.store_code IN (${store_codes}) ` : ``;
  whereClause += supplier_codes ? ` AND poh.supplier_code IN (${supplier_codes})` : ``;
  whereClause += department_codes ? ` AND poh.po_department IN (${department_codes})` : ``;
  let query = `
    SELECT 
      poh.supplier_code, poh.store_code, poh.po_department, pif.invoice_document, pif.unique_document_name 
    FROM poh_invs as phi 
    INNER JOIN po_headers as poh
    ON poh.po_number = phi.po_number
    INNER JOIN poh_invs_files as pif ON pif.poh_invs_id = phi.id
    `;
  query += whereClause;
  const result = await db.sequelize.query(query, {
    type: db.sequelize.QueryTypes.SELECT,
    replacements: { invoiceId }
  });
  return result;
};

export const getInvoiceListService = async (
  filters: any,
  limit: number,
  offset: number,
  page: number,
  role: any,
  req: any
) => {
  const { role: userRole, store_codes, supplier_codes, department_codes } = role;
  const { search, sort, order, startDate, endDate, poNumbers, scheduleIds, invoiceIds, supplierCodes, storeCodes, isExporting } = req.query;
  // Apply sorting if specified
  const columnMappings: { [key: string]: string } = {
    id: 'ph.id',
    po_number: 'ph.po_number',
    poh_schedule_id: 'ph.poh_schedule_id',
    supplier_code: 'phs.supplier_code',
    store_code: 'phs.store_code',
    store_description: 'sms.store_description',
    supplier_company_name: 'sup.supplier_company_name',
    invoice_document: 'ph.invoice_document',
    remarks: 'ph.remarks',
    created_at: 'ph.created_at',
  };
  const sortColumn = columnMappings[sort] || 'ph.updated_at';
  const sortOrder = order?.toLowerCase() === 'asc' ? 'ASC' : 'DESC';
  // Apply search filter if specified
  let whereFilter = " WHERE 1=1 ";

  if (invoiceIds?.length) whereFilter += ` AND ph.id IN (:invoiceIds) `;
  if (storeCodes?.length) whereFilter += ` AND phs.store_code IN (:storeCodes) `;
  if (supplierCodes?.length) whereFilter += ` AND phs.supplier_code IN (:supplierCodes) `;

  whereFilter += store_codes ? ` AND phs.store_code IN (${store_codes}) ` : ``;
  whereFilter += supplier_codes ? ` AND phs.supplier_code IN (${supplier_codes})` : ``;
  whereFilter += department_codes ? ` AND phs.po_department IN (${department_codes})` : ``;

  poNumbers && poNumbers.length && (whereFilter += ` AND phs.po_number IN (:poNumbers) `);

  scheduleIds && scheduleIds.length && (whereFilter += ` AND ph.poh_schedule_id IN (:scheduleIds) `);

  if (startDate && endDate) {
    whereFilter += ` AND ph.created_at BETWEEN :startDate AND :endDate `;
  }

  if (search) {
    whereFilter += ` AND (ph.po_number LIKE :search OR phs.supplier_code LIKE :search OR phs.store_code LIKE :search OR sms.store_description LIKE :search OR sup.supplier_company_name LIKE :search) `;
  }

  let query = `SELECT ph.id, ph.po_number, ph.poh_schedule_id, ph.created_at, phs.supplier_code, phs.store_code, sms.store_description, sup.supplier_company_name, ph.invoice_document, ph.unique_document_name, COUNT(pif.id) as total_files, ph.remarks
  FROM poh_invs ph `;
  query += ` JOIN po_headers as phs ON phs.po_number = ph.po_number 
  JOIN store_masters sms ON sms.store_code = phs.store_code 
  JOIN supplier_masters sm ON sm.supplier_code = phs.supplier_code 
  JOIN supplier_masters as sup ON sup.supplier_code = sm.supplier_code 
  JOIN poh_invs_files as pif ON pif.poh_invs_id = ph.id
  `;
  query += ` ${whereFilter} `;

  // Add GROUP BY and ORDER BY clauses with limit and offset
  query += `GROUP BY ph.id, ph.po_number, ph.poh_schedule_id, ph.created_at, 
    phs.supplier_code, phs.store_code, sms.store_description, 
    sup.supplier_company_name, ph.invoice_document, 
    ph.unique_document_name, ph.remarks, ph.updated_at ORDER BY CAST(${sortColumn} AS UNSIGNED) ${sortOrder} `;
  if (!isExporting) {
    query += ` LIMIT :limit OFFSET :offset`;
  }
  // Get total count
  let countQuery = `SELECT COUNT(DISTINCT ph.id) as total FROM poh_invs ph `;
  countQuery += ` JOIN po_headers as phs ON phs.po_number = ph.po_number JOIN store_masters sms ON sms.store_code = phs.store_code JOIN supplier_masters sm ON sm.supplier_code = phs.supplier_code JOIN supplier_masters as sup ON sup.supplier_code = sm.supplier_code `;
  countQuery += ` ${whereFilter} `;

  const countData = await db.sequelize.query(countQuery, {
    type: db.sequelize.QueryTypes.SELECT,
    replacements: {
      search: `%${search}%`,
      supplierCodes,
      storeCodes,
      invoiceIds,
      poNumbers,
      scheduleIds,
      startDate,
      endDate,
    },
  })

  if (isExporting && countData[0]?.total > MAX_EXPORT_LIMIT_ROWS) {
    return { code: 0, message: `Please narrow down your filters as number of rows exceeded beyond downloadable limit ${MAX_EXPORT_LIMIT_ROWS}` };
  }

  const invoices = await db.sequelize.query(query, {
    type: db.sequelize.QueryTypes.SELECT,
    replacements: {
      limit,
      offset,
      search: `%${search}%`,
      supplierCodes,
      storeCodes,
      invoiceIds,
      poNumbers,
      scheduleIds,
      startDate,
      endDate,
    },
  });

  if (isExporting) {
    return { code: 1, message: `Invoices data found successfully.`, data: invoices };
  }

  return getPagingData(invoices, countData, page, limit);
};

export const getAllFilesListOfInvoiceService: any = async (role: any, invoiceId: number) => {
  const { store_codes, supplier_codes, department_codes } = role;

  let whereClause = ' WHERE phi.id = :invoiceId';
  whereClause += store_codes ? ` AND poh.store_code IN (${store_codes}) ` : ``;
  whereClause += supplier_codes ? ` AND poh.supplier_code IN (${supplier_codes})` : ``;
  whereClause += department_codes ? ` AND poh.po_department IN (${department_codes})` : ``;
  const query = `SELECT 
      pif.id, 
      pif.poh_invs_id, 
      pif.invoice_document, 
      pif.unique_document_name, 
      pif.created_at, 
      pif.updated_at
    FROM poh_invs_files pif
    JOIN poh_invs phi ON phi.id = pif.poh_invs_id
    JOIN poh_schedules psch ON psch.id = phi.poh_schedule_id
    JOIN po_headers poh ON poh.po_number = phi.po_number
    ${whereClause}
    `;

  const replacements = {
    invoiceId,
  };

  const files = await db.sequelize.query(query, {
    type: db.sequelize.QueryTypes.SELECT,
    replacements,
  });

  if (files.length > 0) {
    return { code: 1, message: `Files found successfully.`, data: files };
  } else {
    return { code: 0, message: `No files found for this invoice.` };
  }
}

export default { getInvoiceDetails, getInvoiceListService };
