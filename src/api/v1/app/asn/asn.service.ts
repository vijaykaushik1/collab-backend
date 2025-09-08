import {
  PoHeader,
  PohSchedule,
  PohGrn,
  PohAsn,
  PolAsnCarton,
  AsnDelivery,
  PohInv,
  SupplierMaster,
} from "../../../../db/models";
import db from "../../../../db";
// import { Op } from "sequelize";
import { IasnHeadingList } from "./asn.interface";
import HelperQuery, { addPoTracking } from "../../../../utils/HelperQuery";
import { getPagingData } from "../../../../utils/pagination";
import config from "../../../../config/global.constants";
const { MAX_EXPORT_LIMIT_ROWS, EMAIL_S3_TEMPLATE, ROLES } = config;
import { sendEmailWithCsv } from "../../../../utils/apiUtils";
import { asnSubmissionEmail } from "../../../../views/emailTemplates/asn/asnSubmission";
import logger from '../../../../logging/log';
const checkPohExists = async (id: number) => {
  return PohSchedule.findOne({
    where: {
      id,
    },
    raw: true,
  });
};

const getAsnDetails = async (schId: number, user: any) => {
  try {
    const storeData: any = await HelperQuery.userFilters2(
      user,
      db,
      `poh_schedules ps`,
      `ps.id`,
      ``,
      `pa.poh_schedule`,
      `ph`
    );
    let query = `SELECT pa.vehicle_number AS vehicleNumber, pa.contact_number AS contactNumber, pa.backup_number AS backupNumber, pa.remarks, pa.id FROM poh_asns AS pa`;
    query += ` ${storeData[0]} JOIN po_headers ph on ph.po_number = ps.po_number WHERE pa.poh_schedule =:schId AND ${storeData[1]} AND pa.created_by = :userId`;
    const data = await db.sequelize.query(query, {
      type: db.sequelize.QueryTypes.SELECT,
      replacements: {
        schId,
        userId: user.id,
      },
    });

    if (!data[0]) throw "invalid schedule id";
    const polasnData = await PolAsnCarton.findAll({
      where: {
        poScheduleId: data[0].id,
      },
    });

    return { asnData: data[0], cartonDetails: polasnData };
  } catch (error) {
    throw error;
  }
};

const asnHeading = async (data: IasnHeadingList, role?: any) => {
  try {
    const { page = 1, limit = 10 } = data;   

    let query = `SELECT pa.id as asn_no,pa.created_at,SUM(pas.qty) asn_qty,COUNT(pas.carton_number) carton_numbers, ps.po_number, ps.id schedule_number,pl.store_code,sms.store_address1, sms.store_address2, sms.store_address3,sms.store_address4,sms.store_city,sms.store_state,sms.store_country,sm.supplier_company_name FROM poh_asns pa`;
    query += ` JOIN pol_asns pas ON pas.po_schedule_id = pa.id JOIN poh_schedules ps on ps.id = pa.poh_schedule JOIN po_lines pl on pl.po_number = ps.po_number JOIN store_masters sms on sms.store_code = pl.store_code JOIN supplier_masters sm on sm.supplier_code = pl.store_code`;
    query += ` GROUP BY pa.id order by pa.created_at DESC limit :limit offset :offset`;


    const asnData = await db.sequelize.query(query, {
      type: db.sequelize.QueryTypes.SELECT,
      replacements: {
        limit,
        offset: (page - 1) * limit,
      },
    });

    return asnData;
  } catch (error) {
    throw error;
  }
};

export const createAsnService = async (data: any, role: any) => {
  const { supplier_codes, store_codes, department_codes } = role;
  const supplierCode = supplier_codes ? supplier_codes.split(',') : null;
  const storeCode = store_codes ? store_codes.split(',') : null;
  const departmentCode = department_codes ? department_codes.split(',') : null;
  const transaction = await db.sequelize.transaction();
  try {
    const { contactPersonName, vehicleNumber, contactNumber, backupNumber, remarks } = data;
    const asn = await AsnDelivery.create({
      contactPersonName,
      vehicleNumber,
      contactNumber,
      ...(backupNumber && { backupNumber }),
      // noOfCartons: noOfCartons ? noOfCartons : 0,
      // cbm: cbm ? cbm : 0,
      remarks: remarks || null,
      createdBy: data.userId,
    }, { transaction });
    for (const pohScheduleId of data.pohScheduleIds) {
      const pohAsnExist = await PohAsn.findOne({ where: { pohScheduleId }, raw: true });
      if (pohAsnExist) {
        const error: any = new Error(`ASN already created for pohScheduleId ${pohScheduleId}`);
        error.type = 'POH_ASN_ALREADY_EXISTS';
        throw error;
      }

      const pohExists = await PohSchedule.findOne({ where: { id: pohScheduleId }, raw: true });
      if (!pohExists) {
        const error: any = new Error(`PohScheduleId ${pohScheduleId} does not exist`);
        error.type = 'POH_SCHEDULE_DOES_NOT_EXISTS';
        throw error;
      }

      const existingPo = await PoHeader.findOne({
        where: {
          poNumber: pohExists.poNumber,
          ...(supplierCode && { supplierCode }),
          ...(storeCode && { storeCode }),
          ...(departmentCode && { poDepartment: departmentCode }),
        },
        raw: true
      });
      if (!existingPo) {
        const error: any = new Error(`PO with PoNumber ${pohExists.poNumber} does not exist or security applied with various roles such as supplier, store, department`);
        error.type = 'PO_HEADER_DOES_NOT_EXISTS';
        throw error;
      }

      const grn: any = await PohGrn.findOne({ where: { poTransNo: pohExists.poNumber }, raw: true });
      if (grn) {
        const error: any = new Error(`${pohExists.poNumber} already delivered.`);
        error.type = 'GRN_ALREADY_EXISTS';
        throw error;
      }

      const invoiceExists = await PohInv.findOne({ where: { poNumber: pohExists.poNumber }, raw: true });
      if (!invoiceExists) {
        const error: any = new Error(`Invoice with PoNumber ${pohExists.poNumber} does not exist`);
        error.type = 'INVOICE_DOES_NOT_EXISTS';
        throw error;
      }

      await PohAsn.create({
        pohScheduleId,
        asnDeliveryId: asn.id,
        pohInvoiceId: invoiceExists.id || null,
        createdBy: data.userId,
      }, { transaction });

      await addPoTracking(pohExists.poNumber, 'asn', transaction);
      // *Send asn email to all store users.
      const supplierData = await SupplierMaster.findOne({ where: { supplierCode: existingPo?.supplierCode }, attributes: ['supplierCompanyName', 'supplierEmail'] });

      const allStoreUser = await db.sequelize.query(
        `SELECT u.id, u.email, u.emails, u.first_name as firstName, u.middle_name as middleName, u.last_name as lastName 
        FROM users u 
        JOIN user_stores us ON u.id = us.userId 
        WHERE us.store_code = :storeCode AND u.role = 2 AND u.active = 1`,
        {
          type: db.sequelize.QueryTypes.SELECT,
          replacements: {
            storeCode: existingPo?.storeCode,
            role: ROLES.STORE_MANAGER
          }
        }
      );
      if (allStoreUser.length > 0) {
        for (const user of allStoreUser) {
          if (!user.email) {
            console.warn(`User with ID ${user.id} does not have an email address.`);
            continue;
          }
          logger.info(`Sending ASN submission email to ${user.email} for PO Number: ${existingPo.poNumber}`, {});
          const storeManagerName = `${user.firstName}${user.middleName ? ` ${user.middleName}` : ''} ${user.lastName} `.trim();
          sendEmailWithCsv(user.email, 'ASN submission email.', asnSubmissionEmail({
            poNumber: existingPo.poNumber,
            deliveryDate: pohExists.proDelDate,
            supplierName: supplierData?.supplierCompanyName || '',
            storeManagerName
          }, {
            'prince_logo': `${EMAIL_S3_TEMPLATE}/prince-logo.png`,
            'et_banner': `${EMAIL_S3_TEMPLATE}/et-banner.jpg`,
            'check_circle': `${EMAIL_S3_TEMPLATE}/check_circle.jpg`
          }), null, null, null, user?.emails ? user.emails.split(',').map((e: string) => e.trim()) : null);
        }
      }
    }

    await transaction.commit();
    return asn;
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

export const getAsnListService = async (data: any, req: any, role?: any) => {
  const { supplier_codes, store_codes, department_codes } = role;
  const { page, size, limit, offset } = data;
  const { sort, order, search, asnIds, storeCodes, supplierCodes, scheduleIds, poNumbers, startDate, endDate, isExporting } = req.query;
  const columnMappings: { [key: string]: string } = {
    asn_no: 'pa.id',
    po_number: 'poh.po_number',
    po_date: 'poh.po_date',
    store_code: 'poh.store_code',
    supplier_code: 'poh.supplier_code',
    po_expected_delivery_date: 'poh.po_expected_delivery_date',
    confirm_delivery_date: 'ps.pro_del_date',
    release_date: 'poh.release_date',
    po_net_value: 'poh.po_net_value',
    remarks: 'asd.remarks',
    vehicle_number: 'asd.vehicle_number',
    contact_person_name: 'asd.contact_person_name',
    contact_number: 'asd.contact_number',
    backup_number: 'asd.backup_number',
    // cbm: 'asd.cbm',
    // no_of_cartons: 'asd.no_of_cartons'
  };
  const orderColumn = columnMappings[sort] || 'poh.po_date';
  const orderDirection = order?.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

  let where = ` WHERE 1=1 `;
  where += supplier_codes ? ` AND poh.supplier_code IN (${supplier_codes}) ` : '';
  where += store_codes ? ` AND poh.store_code IN (${store_codes}) ` : '';
  where += department_codes ? ` AND poh.po_department IN (${department_codes}) ` : '';

  storeCodes && storeCodes?.length && (where += ` AND poh.store_code IN (:storeCodes)`);
  supplierCodes && supplierCodes?.length && (where += ` AND poh.supplier_code IN (:supplierCodes)`);
  asnIds && asnIds?.length && (where += ` AND pa.id IN (:asnIds)`);
  scheduleIds && scheduleIds?.length && (where += ` AND pa.poh_schedules_id IN (:scheduleIds)`);
  poNumbers && poNumbers?.length && (where += ` AND poh.po_number IN (:poNumbers)`);

  if (startDate && endDate) {
    where += ` AND pa.created_at BETWEEN :startDate AND :endDate`;
  }

  if (search) {
    where += ` AND (pa.id LIKE :search OR poh.po_number LIKE :search OR poh.po_date LIKE :search OR poh.store_code LIKE :search OR poh.supplier_code LIKE :search OR poh.po_expected_delivery_date LIKE :search OR ps.pro_del_date LIKE :search OR poh.release_date LIKE :search OR poh.po_net_value LIKE :search OR asd.remarks LIKE :search)`;
  }

  let countQuery = ` SELECT COUNT(pa.id) AS total FROM poh_asns pa `;
  countQuery += ` INNER JOIN asn_delivery asd ON asd.id = pa.asn_delivery_id`;
  countQuery += ` JOIN poh_schedules ps ON ps.id = pa.poh_schedules_id 
            JOIN po_headers poh on poh.po_number = ps.po_number 
            JOIN store_masters sms on sms.store_code = poh.store_code 
            JOIN supplier_masters sm on sm.supplier_code = poh.supplier_code 
            JOIN poh_invs as pivs ON pivs.id = pa.poh_invoice_id 
            JOIN asn_delivery asnd ON asnd.id = pa.asn_delivery_id`;
  countQuery += where;

  const totalCounts = await db.sequelize.query(countQuery, {
    type: db.sequelize.QueryTypes.SELECT,
    replacements: {
      search: `%${search}%`,
      storeCodes,
      supplierCodes,
      scheduleIds,
      poNumbers,
      asnIds,
      startDate,
      endDate,
    },
  });

  if (isExporting && totalCounts[0]?.total > MAX_EXPORT_LIMIT_ROWS) {
    return { code: 0, message: `Please narrow down your filters as number of rows exceeded beyond downloadable limit ${MAX_EXPORT_LIMIT_ROWS}` };
  }

  let query = ` SELECT 
  pa.id as asn_no,
  poh.po_number, 
  poh.po_date, 
  poh.store_code, 
  poh.supplier_code, poh.po_expected_delivery_date, ps.pro_del_date as confirm_delivery_date, poh.release_date, ROUND(poh.po_net_value, 2) as po_net_value, 
  (SELECT COUNT(plns.po_total_qty) FROM po_lines plns WHERE plns.po_number = poh.po_number) as po_total_qty, 
  sms.store_description, 
  sm.supplier_company_name, 
  ps.id as delivery_schedule_id, 
  pivs.id as invoice_id, 
  DATE_FORMAT(pivs.created_at, '%Y-%m-%d') as invoice_uploaded_date,
  asd.vehicle_number,
  asd.contact_person_name,
  asd.contact_number,
  asd.backup_number,
  asd.remarks  
  FROM poh_asns pa 
  INNER JOIN asn_delivery asd ON asd.id = pa.asn_delivery_id`;
  query += ` JOIN poh_schedules ps ON ps.id = pa.poh_schedules_id JOIN po_headers poh on poh.po_number = ps.po_number JOIN store_masters sms on sms.store_code = poh.store_code JOIN supplier_masters sm on sm.supplier_code = poh.supplier_code JOIN poh_invs as pivs ON pivs.id = pa.poh_invoice_id JOIN asn_delivery asnd ON asnd.id = pa.asn_delivery_id ${where}`;
  query += ` GROUP BY pa.id, poh.po_number, poh.po_date, poh.store_code, poh.supplier_code, 
    poh.po_expected_delivery_date, ps.pro_del_date, poh.release_date, poh.po_net_value, 
    sms.store_description, sm.supplier_company_name, ps.id, pivs.id, pivs.created_at, 
    asd.vehicle_number, asd.contact_person_name, asd.contact_number, asd.backup_number, 
    asd.remarks, pa.updated_at`;
  query += ` ORDER BY ${orderColumn} ${orderDirection}`;
  if (!isExporting) {
    query += ` LIMIT :limit OFFSET :offset`;
  }

  const asnData = await db.sequelize.query(query, {
    type: db.sequelize.QueryTypes.SELECT,
    replacements: {
      limit,
      offset,
      search: `%${search}%`,
      storeCodes,
      supplierCodes,
      asnIds,
      scheduleIds,
      poNumbers,
      startDate,
      endDate,
    },
  });

  if (isExporting) {
    return { code: 1, message: `Data found successfully.`, data: asnData };
  }

  return getPagingData(asnData, totalCounts, page, size);
}


// const confirmAsnService = async (data: any) => {
//   const transaction = await db.sequelize.transaction();
//   try {
//     const { asnDeliveryId, userId } = data;
//     const asnDelivery = await AsnDelivery.findOne({
//       where: {
//         id: asnDeliveryId,
//       },
//       transaction,
//     });
//     if (!asnDelivery) {
//       throw new Error(`ASN Delivery with id ${asnDeliveryId} does not exist`);
//     }
//     if (asnDelivery.asnTaskStatus === 'approved') {
//       throw new Error(`ASN Delivery with id ${asnDeliveryId} is already approved`);
//     }
//     if (asnDelivery.asnTaskStatus === 'rejected') {
//       throw new Error(`ASN Delivery with id ${asnDeliveryId} is already rejected`);
//     }
//     await AsnDelivery.update({
//       asnTaskStatus: 'approved',
//       updatedBy: userId,
//     }, {
//       where: {
//         id: asnDeliveryId,
//       },
//       transaction,
//     });
//     await transaction.commit();
//     return asnDelivery;
//   } catch (error) {
//     await transaction.rollback();
//     throw error;
//   }
// }

// const confirmMultipleAsnService = async (data: any) => {
//   const transaction = await db.sequelize.transaction();
//   try {
//     const { asnDeliveryIds, userId } = data;
//     const asnDeliveries = await AsnDelivery.findAll({
//       where: {
//         id: {
//           [Op.in]: asnDeliveryIds,
//         },
//       },
//       transaction,
//     });

//     if (asnDeliveries.length !== asnDeliveryIds.length) {
//       throw new Error(`Some ASN Deliveries do not exist`);
//     }

//     for (const asnDelivery of asnDeliveries) {
//       if (asnDelivery.asnTaskStatus === 'approved') {
//         throw new Error(`ASN Delivery with id ${asnDelivery.id} is already approved`);
//       }
//       if (asnDelivery.asnTaskStatus === 'rejected') {
//         throw new Error(`ASN Delivery with id ${asnDelivery.id} is already rejected`);
//       }
//     }

//     await AsnDelivery.update({
//       asnTaskStatus: 'approved',
//       updatedBy: userId,
//     }, {
//       where: {
//         id: {
//           [Op.in]: asnDeliveryIds,
//         },
//       },
//       transaction,
//     });

//     await transaction.commit();
//     return asnDeliveries;
//   } catch (error) {
//     await transaction.rollback();
//     throw error;
//   }
// };

export default { getAsnDetails, asnHeading, createAsnService, getAsnListService };
