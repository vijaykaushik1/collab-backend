import { PohSchedule, PolSchedule, PoHeader, PoLine, SupplierMaster, SupplierContacts, StoreMaster, User, UserStore, EmailStatus, PohGrn } from "../../../../db/models";
import db from "../../../../db";
import HelperQuery from "../../../../utils/HelperQuery";
import { addPoTracking } from "../../../../utils/HelperQuery";
import { getPagingData } from "../../../../utils/pagination";
import config from "../../../../config/global.constants";
const { MAX_EXPORT_LIMIT_ROWS, EMAIL_S3_TEMPLATE, ROLES, EMAIL_STATUS, S3_EVENT_INDEX_PREFIX } = config;
import { deliveryScheduleSubmissionEmail } from '../../../../views/emailTemplates/DeliverySchedule/deliveryScheduleSubmission';
import { deliveryScheduleApprovalEmail } from "../../../../views/emailTemplates/DeliverySchedule/deliveryScheduleApproval";
import { deliveryScheduleResubmissionEmail } from "../../../../views/emailTemplates/DeliverySchedule/deliveryScheduleResubmission";
import { poCancellationEmail } from "../../../../views/emailTemplates/DeliverySchedule/poCancellationEmail";
import { deliveryScheduleRescheduleEmail } from '../../../../views/emailTemplates/DeliverySchedule/deliveryScheduleRescheduleEmail';
import { sendEmailWithCsv } from "../../../../utils/apiUtils";
import moment from "moment";
import logger from '../../../../logging/log';
const ccEmails = process.env.CC_EMAILS
  ? process.env.CC_EMAILS.split(',').filter((email: any) => email.trim() !== '')
  : [];

const getAll = async (poNum: string, user: any) => {
  try {
    const getAllData: any = await HelperQuery.userFilters2(
      user,
      db,
      `pol_schedules pl`,
      `ps.id`,
      ``,
      `pl.po_schedule`,
      `ph`
    );

    let query = `SELECT * FROM poh_schedules ps`;
    query += ` ${getAllData[0]} JOIN po_headers ph on ph.po_number = ps.po_number`;
    query += ` where ps.po_number=:poNum AND ${getAllData[1]}`;

    const results = await db.sequelize.query(query, {
      type: db.sequelize.QueryTypes.SELECT,
      replacements: {
        poNum,
        userId: user.id,
      },
    });

    return results;
  } catch (e) {
    console.log("=====e", e);
    throw e;
  }
};

export const getUsersSchedule = async (user: any, poNum: string) => {
  try {
    const storeData: any = await HelperQuery.userFilters2(
      user,
      db,
      `pol_schedules ps`,
      `ps.product_code`,
      ``,
      `pl.product_code`,
      `ph`
    );

    // list schedule
    let query: string = `SELECT COALESCE(pl.po_total_qty) as total_quantity, COALESCE(pl.po_total_qty - COALESCE(SUM(ps.delivery_quantity), 0), 0) AS quantity_left, COALESCE(SUM(ps.delivery_quantity), 0) as  total_delivered_quantity,CASE WHEN (COALESCE(pl.po_total_qty, 0) - COALESCE(SUM(ps.delivery_quantity), 0)) > 0 THEN false ELSE true END AS is_completed, pl.product_code FROM po_lines pl`;
    query += ` LEFT ${storeData[0]} AND ps.created_by =:userId JOIN po_headers ph on ph.po_number = pl.po_number `;
    query += ` WHERE pl.po_number = :poNum ${storeData[1] ? `AND ${storeData[1]}` : ``}`;
    query += ` GROUP BY pl.product_code, pl.po_total_qty, ps.created_by, pl.po_total_qty, pl.product_code`;

    const scheduleLists = await db.sequelize.query(query, {
      type: db.sequelize.QueryTypes.SELECT,
      replacements: {
        poNum,
        userId: user.id,
      },
    });

    // fetch lists of schedule

    const storeScheuleData: any = await HelperQuery.userFilters2(
      user,
      db,
      `poh_asns pa`,
      `pa.poh_schedules_id`,
      ``,
      `ps.id`,
      `ph`
    );

    /**
     *
     */
    let querySchedule: string = `select ps.id,ps.pro_del_date, pa.id as asn_id from poh_schedules ps`;
    querySchedule += ` LEFT ${storeScheuleData[0]} JOIN po_headers ph on ph.po_number = ps.po_number `;
    querySchedule += ` where ps.po_number=:poNum AND ps.created_by=:userId AND ${storeScheuleData[1]}`;
    // querySchedule += ` GROUP BY ps.id`;

    const scheduleListsDetails = await db.sequelize.query(querySchedule, {
      type: db.sequelize.QueryTypes.SELECT,
      replacements: {
        poNum,
        userId: user.id,
      },
    });

    await Promise.all(
      scheduleListsDetails?.map(async (data: any) => {
        const scheduleLists = await db.sequelize.query(
          `select ps.* from pol_schedules ps JOIN poh_schedules psh on ps.po_schedule=psh.id JOIN po_headers ph on ph.po_number = psh.po_number where ps.po_schedule=:scheduleId AND ps.created_by=:userId`,
          {
            type: db.sequelize.QueryTypes.SELECT,
            replacements: {
              scheduleId: data?.id,
              userId: user.id,
            },
          }
        );
        data["scheduleLists"] = scheduleLists;
      })
    );

    // fetch partial or full
    const storePartialData: any = await HelperQuery.userFilters2(
      user,
      db,
      `pol_schedules ps`,
      `ps.po_schedule`,
      ``,
      `ph.id`,
      `phs`
    );

    let queryPartial: string = `SELECT ps.schedule_type as status, ph.remark FROM poh_schedules ph`;
    queryPartial += ` ${storePartialData[0] ? `LEFT ${storePartialData[0]} AND ps.created_by =:userId` : ``} LEFT JOIN po_lines pl on pl.product_code = ps.product_code 
    LEFT JOIN po_headers phs on phs.po_number = pl.po_number`;
    queryPartial += ` WHERE ph.po_number = :poNum ${storePartialData[1] ? ` AND ${storePartialData[1]}` : ``} limit 1`;

    const [partialStatus] = await db.sequelize.query(queryPartial, {
      type: db.sequelize.QueryTypes.SELECT,
      replacements: {
        poNum,
        userId: user.id,
      },
    });

    const userData: any = await HelperQuery.userFilters2(
      user,
      db,
      `pol_schedules ps`,
      `ps.po_schedule`,
      ``,
      `ph.id`,
      `phs`
    );

    return {
      scheduleLists,
      scheduleListsDetails,
      deliveryType: partialStatus?.status || "",
      remarks: partialStatus?.remark || [],
    };
  } catch (error) {
    throw error;
  }
};

const createSchedule = async (
  user: any,
  scheduleType: string,
  deliveryDate: string,
  scheduleDetails: scheduleDetails[],
  poNum: string,
  remark: string
) => {
  try {
    // check poNum is exists
    const checkExists = await checkPoNumExists(poNum, user);
    if (!checkExists) return "Invalid po number";

    // check Schedules values exists for user or not
    let checkIsValid: Boolean = true;

    if (scheduleDetails && Array.isArray(scheduleDetails)) {
      // Use a for loop to allow early exit on invalid data
      for (const data of scheduleDetails) {
        const query: string = `SELECT COALESCE(pl.po_total_qty - COALESCE(SUM(ps.delivery_quantity), 0), 0) AS quant 
                           FROM po_lines pl 
                           LEFT JOIN pol_schedules ps 
                           ON pl.product_code = ps.product_code AND ps.created_by = :userId  
                           WHERE pl.po_number = :pNum AND pl.product_code = :pCode`;

        const [checkData] = await db.sequelize.query(query, {
          type: db.sequelize.QueryTypes.SELECT,
          replacements: {
            pCode: data?.productCode,
            userId: user.id,
            pNum: poNum,
          },
        });

        if (+data?.deliveryQuantity > +checkData?.quant) {
          checkIsValid = false;
          break; // Exit the loop early if invalid data is found
        }
      }
    }

    // Further code logic based on checkIsValid
    if (!checkIsValid) throw "Invalid delivery quantity";

    // insert delivery quantity into poh schedule and pol schedule

    const insertHeading = await PohSchedule.create(
      {
        remark: JSON.parse(remark),
        poNumber: poNum,
        proDelDate: deliveryDate,
        createdBy: user.id,
        updatedBy: user.id,
      },
      { raw: true }
    );

    // insert delivery with product code
    scheduleDetails?.map((details: any) => {
      const query: any = `insert into pol_schedules set po_schedule=:poId,product_code=:productCode,delivery_quantity=:deqliveryQnt,created_by=:userId,updated_by=:userId,schedule_type=:scheduleType,created_at=:dateTime, updated_at=:dateTime`;
      db.sequelize.query(query, {
        type: db.sequelize.QueryTypes.INSERT,
        replacements: {
          poId: insertHeading?.dataValues?.id,
          productCode: details?.productCode,
          deqliveryQnt: details?.deliveryQuantity,
          userId: user.id,
          scheduleType,
          dateTime: new Date(),
        },
      });
    });
    return "record saved";
  } catch (error) {
    throw error;
  }
};
const checkPoNumExists = async (poNumber: string, user: any) => {
  try {
    const poExistsData: any = await HelperQuery.userFilters2(
      user,
      db,
      `po_headers ph`,
      `ph.po_number`,
      ``,
      `pl.po_number`,
      `ph`
    );
    let query = `select ph.po_number from po_lines pl`;
    query += ` ${poExistsData[0]}`;
    query += ` where ph.po_number=:poNumber AND ${poExistsData[1]}`;

    return db.sequelize.query(query, {
      type: db.sequelize.QueryTypes.SELECT,
      replacements: {
        poNumber,
      },
    });
  } catch (error) {
    throw error;
  }
};

/**
 * list of schedule headers with pagination using user id
 */
export const pohScheduleListService = async (data: any, queryParam: any, role: any) => {
  try {
    const { role: userRole, store_codes, supplier_codes, department_codes } = role;
    const { list_type, sort, order, scheduleIds, invoiceIds, poNumbers, supplierCodes, storeCodes, startDate, endDate, isExporting, search } = queryParam;
    const { userId: user, limit, offset, page } = data;
    const columnMappings: { [key: string]: string } = {
      schedule_id: 'ph.id',
      id: 'ph.id',
      po_number: 'ph.po_number',
      delivery_date: 'ph.pro_del_date',
      supplier_code: 'sm.supplier_code',
      store_code: 'sms.store_code',
      store_description: 'sms.store_description',
      created_at: 'ph.created_at',
      store_address1: 'sms.store_address1',
      store_address2: 'sms.store_address2',
      store_address3: 'sms.store_address3',
      store_address4: 'sms.store_address4',
      store_city: 'sms.store_city',
      store_zip: 'sms.store_zip',
      store_state: 'sms.store_state',
      store_country: 'sms.store_country',
      supplier_company_name: 'sm.supplier_company_name',
      delivery_task_status: 'ph.delivery_task_status',
      po_cancel_date: 'phs.po_cancel_date',
      cbm: 'ph.cbm',
      no_of_boxes: 'ph.no_of_boxes',
      truck_type: 'ph.truck_type',
      number_of_trucks: 'ph.number_of_trucks',
      elapse_time_supplier: 'DATEDIFF(phs.release_date, phs.po_date)',
      elapse_time_store: 'DATEDIFF(pt.created_at, phs.po_date)',
      propose_delivery_date: 'ph.pro_del_date',
      delivery_to: 'ph.delivery_to'
    };
    const numericColumns = ['schedule_id', 'id', 'po_number', 'store_code', 'supplier_code', 'store_zip'];
    // Validate and map the column for sorting
    const orderBy = columnMappings[sort] || 'ph.updated_at';
    const orderDirection = ['desc', 'DESC'].includes(order) ? 'DESC' : 'ASC';

    let where = " WHERE 1=1 AND po_status='3' ";
    if (scheduleIds && scheduleIds.length) {
      where += ` AND ph.id IN (:scheduleIds) `;
    }
    if (poNumbers && poNumbers.length) {
      where += ` AND ph.po_number IN (:poNumbers) `;
    }
    if (supplierCodes && supplierCodes.length) {
      where += ` AND sm.supplier_code IN (:supplierCodes) `;
    }
    if (storeCodes && storeCodes.length) {
      where += ` AND sms.store_code IN (:storeCodes) `;
    }
    if (startDate) {
      where += ` AND ph.created_at >= :startDate `;
    }
    if (endDate) {
      where += ` AND ph.created_at <= :endDate `;
    }

    where += supplier_codes ? ` AND phs.supplier_code IN (${supplier_codes}) ` : ``;


    if (role.role === ROLES.STORE_MANAGER) {
      const store_codes = role?.store_codes?.split(',');
      if (['0001', '0002'].some((code: any) => store_codes.includes(code))) {
        where += ` 
        AND (CASE 
            WHEN ph.delivery_to='Manila Container Yard (CY)' THEN '0001' 
            WHEN ph.delivery_to='National Distribution Center (NDC Cebu)' THEN '0002'
            WHEN ph.delivery_to='Direct to Store' THEN '3'
            WHEN ph.delivery_to='Regional Distribution Center (RDC)' THEN '4'
          ELSE 0
        END) IN (${store_codes}) `;
      } else {
        where += store_codes ? ` AND phs.store_code IN (${store_codes}) ` : '';
        where += ` AND ph.delivery_to NOT IN('Manila Container Yard (CY)', 'National Distribution Center (NDC Cebu)') `;
      }
    } else {
      where += store_codes ? ` AND phs.store_code IN (${store_codes}) ` : '';
    }

    where += department_codes ? ` AND phs.po_department IN (${department_codes}) ` : ``;

    if (list_type === 'pending') {
      where += ` AND (ph.delivery_task_status='pending' OR ph.delivery_task_status='resubmitted') `;
    } else if (list_type === 'review') {
      where += ` AND (ph.delivery_task_status IN ('approved','rejected') ) `;
    }

    if (search) {
      const searchConditions = Object.values(columnMappings)
        .map(column => `${column} LIKE :search`)
        .join(" OR ");

      where += ` AND (${searchConditions})`;
    }

    let countQuery = `select count(*) as total from poh_schedules ph `;
    countQuery += `JOIN po_headers as phs ON phs.po_number = ph.po_number JOIN store_masters sms on sms.store_code = phs.store_code JOIN supplier_masters sm on sm.supplier_code= phs.supplier_code `;
    countQuery += `invoiced` === list_type ? ` LEFT JOIN poh_invs as poinv ON ph.id = poinv.poh_schedule_id` : ``;
    countQuery += ` LEFT JOIN po_tracking as pt ON phs.po_number = pt.po_number AND pt.status = 'scheduled_approved' `;
    countQuery += `asn` === list_type ? ` LEFT JOIN poh_asns as pohasn ON ph.id = pohasn.poh_schedules_id LEFT JOIN poh_invs as poinv ON pohasn.poh_invoice_id = poinv.id LEFT JOIN poh_grn as pgrn ON pgrn.po_trans_no = ph.po_number` : ``;
    countQuery += ` ${where} `;
    countQuery += `invoiced` === list_type ? ` AND poinv.id IS NULL AND ph.delivery_task_status='approved'` : ``;
    countQuery += `asn` === list_type ? ` AND pohasn.id IS NULL AND ph.delivery_task_status='approved' AND pgrn.po_trans_no IS NULL ` : ``;

    const countData = await db.sequelize.query(countQuery, {
      type: db.sequelize.QueryTypes.SELECT,
      replacements: {
        scheduleIds,
        poNumbers,
        supplierCodes,
        storeCodes,
        startDate,
        endDate,
        search,
      },
    });

    if (isExporting && countData[0]?.total > MAX_EXPORT_LIMIT_ROWS) {
      return { code: 0, message: `Please narrow down your filters as number of rows exceeded beyond downloadable limit ${MAX_EXPORT_LIMIT_ROWS}` };
    }

    let query = `SELECT 
    ph.id, sms.store_address1, 
    ${list_type === `asn` ? 'poinv.id as invoice_id, ' : ''}  
    DATEDIFF(ph.created_at, phs.release_date) as elapse_time_supplier,  
    ${list_type === `review` ? ` DATEDIFF(pt.created_at, ph.created_at) as elapse_time_store, ` : ``} 
    sms.store_address2, sms.store_address3, sms.store_address4, sms.store_city, sms.store_zip, 
    sms.store_state, sms.store_country, 
    sm.supplier_company_name, ph.po_number, 
    ph.pro_del_date AS propose_delivery_date, ph.id, 
    DATE_FORMAT(ph.created_at, '%Y-%m-%d') as created_at, 
    sm.supplier_code, 
    ph.delivery_task_status, ph.id as schedule_id, phs.store_code, 
    sms.store_description, ph.remark, 
    DATE_FORMAT(phs.po_date, '%Y-%m-%d') AS po_date, 
    phs.po_expected_delivery_date as expected_on, 
    phs.po_cancel_date, 
    ph.new_pro_del_date, ph.delivery_to, 
    IF(ph.can_reschedule=1,'Yes', 'No') as can_reschedule, 
    ph.no_of_boxes, ph.cbm, ph.number_of_trucks, 
    ph.truck_type, DATE_FORMAT(phs.release_date, '%Y-%m-%d') as release_date, 
    DATE_FORMAT(pt.created_at, '%Y-%m-%d') as approved_on, phs.po_date,
    CASE 
      WHEN ph.delivery_to='Manila Container Yard (CY)' THEN '0001' 
      WHEN ph.delivery_to='National Distribution Center (NDC Cebu)' THEN '0002'
      WHEN ph.delivery_to='Direct to Store' THEN "3"
      WHEN ph.delivery_to='Regional Distribution Center (RDC)' THEN "4"
    END AS delivery_to_code
    FROM poh_schedules ph `;
    query += `JOIN po_headers as phs ON phs.po_number = ph.po_number JOIN store_masters sms on sms.store_code = phs.store_code JOIN supplier_masters sm on sm.supplier_code = phs.supplier_code`;
    query += ` LEFT JOIN po_tracking as pt ON phs.po_number = pt.po_number AND pt.status = 'scheduled_approved' `;
    query += `invoiced` === list_type ? ` LEFT JOIN poh_invs as poinv ON ph.id = poinv.poh_schedule_id` : ``;
    query += `asn` === list_type ? ` LEFT JOIN poh_asns as pohasn ON ph.id = pohasn.poh_schedules_id 
      LEFT JOIN poh_invs as poinv ON pohasn.poh_invoice_id = poinv.id 
      LEFT JOIN poh_grn as pgrn ON pgrn.po_trans_no = ph.po_number
      ` : ``;
    query += ` ${where} `;
    query += `invoiced` === list_type ? ` AND poinv.id IS NULL AND ph.delivery_task_status='approved'` : ``;
    query += `asn` === list_type ? ` AND pohasn.id IS NULL AND ph.delivery_task_status='approved' AND pgrn.po_trans_no IS NULL` : ``;
    query += ` ORDER BY ${numericColumns.includes(sort) ? `CAST(${orderBy} AS UNSIGNED)` : `${orderBy}`} ${orderDirection}`;
    if (!isExporting) {
      query += ` LIMIT :limit OFFSET :offset`;
    }

    const pohData = await db.sequelize.query(query, {
      type: db.sequelize.QueryTypes.SELECT,
      replacements: {
        limit,
        offset,
        scheduleIds,
        poNumbers,
        supplierCodes,
        storeCodes,
        startDate,
        endDate,
        search,
      },
    });

    if (isExporting) {
      return { code: 1, message: `Schedule data found successfully.`, data: pohData };
    }

    return getPagingData(pohData, countData, page, limit);

  } catch (error) {
    throw error;
  }
};

export const createMultiPoDeliveryScheduleService = async (data: any, role: any) => {
  const transaction = await db.sequelize.transaction();
  const { role: userRole, store_codes, supplier_codes, department_codes } = role;
  const storeCodes = store_codes?.split(',') || [];
  const supplierCodes = supplier_codes?.split(',') || [];
  const departmentCodes = department_codes?.split(',') || [];

  try {
    if (!Array.isArray(data) || data.some(item => !item.po_number || !item.propose_delivery_date)) {
      await transaction.rollback();
      return { code: 0, message: 'Invalid input data. Ensure all items have po_number and propose delivery date.' };
    }

    for (const item of data) {
      const { number_of_trucks, truck_type } = item;
      const grn: any = await PohGrn.findOne({
        where: { poTransNo: item.po_number },
        attributes: ['poTransNo'],
        transaction
      });
      if (grn) {
        await transaction.rollback();
        return {
          code: 0,
          message: `PO number: ${item.po_number} already Delivered. `
        };
      }
      const existingSchedule = await PohSchedule.findOne({
        where: { poNumber: item.po_number },
        transaction
      });

      if (existingSchedule) {
        await transaction.rollback();
        return { code: 0, message: `Delivery schedule already exists for PO number: ${item.po_number} ` };
      }
      const existingPo = await PoHeader.findOne({
        where: {
          poNumber: item.po_number,
          ...(storeCodes.length && { storeCode: storeCodes }),
          ...(supplierCodes.length && { supplierCode: supplierCodes }),
          ...(departmentCodes.length && { poDepartment: departmentCodes }),
        },
        attributes: ['poAcknowledgeStatus', 'storeCode', 'supplierCode', 'poDate', 'poNumber', 'poDepartment'],
        transaction
      });

      if (!existingPo) {
        await transaction.rollback();
        return { code: 0, message: `PO number: ${item.po_number} not found or security applied with various roles such as supplier, store, department` };
      }
      if (existingPo.poAcknowledgeStatus !== '2') {
        await transaction.rollback();
        return { code: 0, message: `PO number: ${item.po_number} is not acknowledged` };
      }
      const pohScheduleParam: any = {
        poNumber: item.po_number,
        proDelDate: item.propose_delivery_date,
        deliveryTo: item.delivery_to || null,
        noOfBoxes: item.no_of_boxes ? item.no_of_boxes : 0,
        cbm: item.cbm ? item.cbm : 0,
        truckType: truck_type ? truck_type : null,
        numberOfTrucks: number_of_trucks ? number_of_trucks : 0,
        remark: item.remarks ? item.remarks.map((remark: string) => ({
          type: role.role,
          userId: role.userId,
          user_name: role.user_name,
          message: remark,
          created_at: new Date()
        })) : [],
        createdBy: role.userId,
      };
      const pohS = await PohSchedule.create(pohScheduleParam, { transaction });

      const poLines = await PoLine.findAll({
        where: { poNumber: item.po_number },
        transaction
      });

      const polScheduleParam = poLines.map((line: any) => ({
        poSchedule: pohS.id,
        productCode: line.productCode,
        deliveryQuantity: line.poTotalQty,
        createdBy: role.userId,
        scheduleType: 'FULL',
      }));

      await PolSchedule.bulkCreate(polScheduleParam, { transaction });
      await addPoTracking(item.po_number, 'scheduled_created', transaction);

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
      const storeData = await StoreMaster.findOne({ where: { storeCode: existingPo.storeCode }, attributes: ['storeDescription', 'storeAddress1', 'storeAddress2', 'storeZip'] });
      const storeAddress = [storeData.storeDescription, storeData.storeAddress1, storeData.storeAddress2, storeData.storeZip].filter(Boolean).join(', ');
      let emails: any = [];
      for (const user of allStoreUser) {
        if (!user.email) {
          console.warn(`User with ID ${user.id} does not have an email address.`);
          continue;
        }
        emails.push(user.email);
        if (user?.emails) {
          const additionalEmails = user.emails.split(',').map((email: string) => email.trim()).filter((email: string) => email !== '');
          emails.push(...additionalEmails);
        }
      }
      sendEmailWithCsv(
        emails,
        'Delivery schedule submission email.',
        deliveryScheduleSubmissionEmail(
          {
            scheduleId: pohS?.id,
            supplierName: supplierData?.supplierCompanyName?.trim(),
            poNumber: item.po_number,
            proposeDeliveryDate: moment(item.propose_delivery_date).format('YYYY-MM-DD'),
            storeCode: existingPo?.storeCode,
            storeAddress: storeAddress,
            supplierCode: existingPo?.supplierCode,
            deliveryTo: item.delivery_to,
          },
          {
            'prince_logo': `${EMAIL_S3_TEMPLATE}/prince-logo.png`,
            'et_banner': `${EMAIL_S3_TEMPLATE}/et-banner.jpg`,
            'check_circle': `${EMAIL_S3_TEMPLATE}/check_circle.jpg`
          }
        ), null, null, null, ccEmails
      );
    }

    await transaction.commit();
    return { code: 1, message: 'Schedules created successfully' };
  } catch (error) {
    await transaction.rollback();
    console.error('Error creating delivery schedules:', error);
    throw error;
  }
};
// {code: 0, message: ''}
export const updateDeliveryScheduleService = async (data: any, role: any) => {
  try {
    const { supplier_codes, store_codes, department_codes } = role;
    const storeCodes = store_codes?.split(',') || [];
    const supplierCodes = supplier_codes?.split(',') || [];
    const departmentCodes = department_codes?.split(',') || [];

    const { scheduleId, status, storeRemarks, user, proDelDate, newProDelDate, deliveryTo, noOfBoxes, cbm, truckType, numberOfTrucks } = data;

    const pohSchedule = await PohSchedule.findByPk(scheduleId);
    if (!pohSchedule) {
      return { code: 0, message: 'Schedule not found' };
    } else if (pohSchedule.deliveryTaskStatus === 'approved') {
      return { code: 0, message: 'Schedule is already approved' };
    }

    let where = ` WHERE po.po_number = :po_number `;
    if (role.role === ROLES.STORE_MANAGER) {
      const store_codes = role?.store_codes?.split(',');
      if (['0001', '0002'].some((code: any) => store_codes.includes(code))) {
        where += ` 
        AND (CASE 
            WHEN ph.delivery_to='Manila Container Yard (CY)' THEN '0001' 
            WHEN ph.delivery_to='National Distribution Center (NDC Cebu)' THEN '0002'
            WHEN ph.delivery_to='Direct to Store' THEN '3'
            WHEN ph.delivery_to='Regional Distribution Center (RDC)' THEN '4'
          ELSE 0
        END) IN (${store_codes}) `;
      } else {
        where += store_codes ? ` AND po.store_code IN (${store_codes}) ` : '';
        where += ` AND ph.delivery_to NOT IN('Manila Container Yard (CY)', 'National Distribution Center (NDC Cebu)') `;
      }
    } else {
      where += store_codes ? ` AND po.store_code IN (${store_codes}) ` : '';
    }
    where += supplier_codes ? ` AND po.supplier_code IN (:supplierCode) ` : ``;
    where += department_codes ? ` AND po.po_department IN (:departmentCodes) ` : ``;

    let [existingPo] = await db.sequelize.query(
      `SELECT 
        po.po_number poNumber, 
        po.po_date poDate, 
        po.supplier_code supplierCode, 
        po.store_code storeCode
        
      FROM po_headers po JOIN poh_schedules ph ON ph.po_number = po.po_number 
      ${where}
      `,
      {
        type: db.sequelize.QueryTypes.SELECT,
        replacements: {
          po_number: pohSchedule?.poNumber,
          // ...(storeCodes.length && { storeCode: storeCodes }),
          ...(supplierCodes.length && { supplierCode: supplierCodes }),
          ...(departmentCodes.length && { departmentCodes: departmentCodes }),
        }
      }
    );



    // const existingPo = await PoHeader.findOne({
    //   where: {
    //     poNumber: pohSchedule.poNumber,
    //     ...(storeCodes.length && { storeCode: storeCodes }),
    //     ...(supplierCodes.length && { supplierCode: supplierCodes }),
    //     ...(departmentCodes.length && { poDepartment: departmentCodes }),
    //   }
    // });

    if (!existingPo) {
      return { code: 0, message: 'PO not found or security applied with various roles such as supplier, store, department' };
    }
    const poLines = await PolSchedule.findAll({ where: { poSchedule: scheduleId } });
    if (!poLines || poLines.length === 0) {
      return { code: 0, message: 'Schedule details not found' };
    }

    const validStatuses = ['approved', 'rejected', 'resubmitted', 'pending'];
    if (!validStatuses.includes(status)) {
      return { code: 0, message: 'Invalid status' };
    }

    let existingRemarks: any[] = Array.isArray(pohSchedule.remark) ? pohSchedule.remark : [];
    let newRemarks = [...existingRemarks];
    if (storeRemarks && Array.isArray(storeRemarks)) {
      storeRemarks.forEach((remark: string, index: number) => {
        newRemarks.push({
          type: role.role,
          userId: role.userId,
          user_name: role.user_name,
          message: remark,
          created_at: new Date(),
        });
      });
    }

    const updateData: any = {
      deliveryTaskStatus: status as 'pending' | 'approved' | 'rejected' | 'resubmitted',
      remark: newRemarks,
      deliveryTaskUpdatedBy: user.id,
      ...(status === 'approved' && { noOfTimesApproved: (pohSchedule.noOfTimesApproved || 0) + 1 }),
    };

    if (status === 'resubmitted') {
      updateData.resubmittedCounts = (pohSchedule.resubmittedCounts || 0) + 1;
    }
    if (status === 'approved' && pohSchedule.newProDelDate) {
      updateData.proDelDate = pohSchedule.newProDelDate;
      updateData.newProDelDate = null;
    }
    if (status === 'pending') {
      Object.assign(updateData, {
        ...(newProDelDate && { newProDelDate }),
        ...(deliveryTo && { deliveryTo }),
        ...(noOfBoxes !== undefined && noOfBoxes !== null ? { noOfBoxes } : {}),
        ...(cbm !== undefined && cbm !== null ? { cbm } : {}),
        ...(truckType && { truckType }),
        ...(numberOfTrucks !== undefined && numberOfTrucks !== null ? { numberOfTrucks } : {}),
      });
    }
    if (proDelDate) {
      updateData.proDelDate = proDelDate;
    }
    const transaction = await db.sequelize.transaction();
    try {
      await Promise.all([
        pohSchedule.update(updateData, { transaction }),
        PoHeader.update(
          { isScheduleApproved: status === 'approved' },
          { where: { poNumber: pohSchedule.poNumber }, transaction }
        ),
        ...(status == 'approved' ? [addPoTracking(pohSchedule.poNumber, 'scheduled_approved', transaction)] : [])
      ]);
      const supplier: any = await SupplierMaster.findOne({
        where: { supplierCode: existingPo?.supplierCode },
        attributes: ['supplierCompanyName', 'supplierEmail']
      });
      const storeData = await StoreMaster.findOne({ where: { storeCode: existingPo.storeCode }, attributes: ['storeDescription', 'storeAddress1', 'storeAddress2', 'storeZip'] });
      const storeAddress = [storeData.storeDescription, storeData.storeAddress1, storeData.storeAddress2, storeData.storeZip].filter(Boolean).join(', ');
      if (status === 'approved' && role?.role === ROLES.STORE_MANAGER) {
        // *Only sending to first assigned supplier.       
        const allSupplierUser = await db.sequelize.query(
          `SELECT u.id, u.email, u.emails FROM users u 
        JOIN user_supplier us ON u.id = us.userId 
        WHERE us.supplier_code = :supplierCode AND u.role = 3 AND u.active = 1`,
          {
            type: db.sequelize.QueryTypes.SELECT,
            replacements: {
              supplierCode: existingPo?.supplierCode
            }
          }
        );
        let emails: any = [];
        if (allSupplierUser.length > 0) {
          for (const user of allSupplierUser) {
            if (!user.email) {
              console.warn(`User with ID ${user.id} does not have an email address.`);
              continue;
            }
            emails.push(user.email);
            if (user?.emails) {
              const additionalEmails = user.emails.split(',').map((email: string) => email.trim()).filter((email: string) => email !== '');
              emails.push(...additionalEmails);
            }
          }
        }
        await sendEmailWithCsv(emails, 'Delivery schedule approval', deliveryScheduleApprovalEmail({
          scheduleId: pohSchedule.id,
          supplierCode: existingPo.supplierCode,
          supplierName: supplier?.supplierCompanyName?.trim(),
          poNumber: pohSchedule.poNumber,
          storeCode: existingPo.storeCode,
          storeAddress,
          deliveryTo: pohSchedule.deliveryTo,
          scheduleApprovalDate: moment(pohSchedule.proDelDate).format('YYYY-MM-DD'),
          storeName: storeData.storeDescription,
        }, {
          'prince_logo': `${EMAIL_S3_TEMPLATE}/prince-logo.png`,
          'et_banner': `${EMAIL_S3_TEMPLATE}/et-banner.jpg`,
          'check_circle': `${EMAIL_S3_TEMPLATE}/check_circle.jpg`
        }), null, null, null, ccEmails);
      }
      if (status === 'resubmitted' && role?.role === ROLES.STORE_MANAGER) {
        // *Send to assigned user.
        const allSupplierUser = await db.sequelize.query(
          `SELECT u.id, u.email, u.emails
            FROM users u 
            JOIN user_supplier us ON u.id = us.userId 
            WHERE us.supplier_code = :supplierCode AND u.role = 3 AND u.active = 1`,
          {
            type: db.sequelize.QueryTypes.SELECT,
            replacements: {
              supplierCode: existingPo?.supplierCode
            }
          }
        );
        let emails: any = [];
        if (allSupplierUser.length > 0) {
          for (const user of allSupplierUser) {
            if (!user.email) {
              console.warn(`User with ID ${user.id} does not have an email address.`);
              continue;
            }
            emails.push(user.email);
            if (user?.emails) {
              const additionalEmails = user.emails.split(',').map((email: string) => email.trim()).filter((email: string) => email !== '');
              emails.push(...additionalEmails);
            }
          }
        }
        // const { scheduleId, supplierCode, supplierName, poNumber, rescheduledDate, storeCode, storeAddress, deliveryTo, storeName } = data;
        await sendEmailWithCsv(emails, 'Delivery schedule resubmission', deliveryScheduleResubmissionEmail({
          scheduleId: pohSchedule.id,
          supplierCode: existingPo.supplierCode,
          supplierName: supplier?.supplierCompanyName?.trim(),
          poNumber: pohSchedule.poNumber,
          proDelDate: moment(pohSchedule.proDelDate).format('YYYY-MM-DD'),
          storeCode: existingPo.storeCode,
          storeAddress,
          deliveryTo: pohSchedule.deliveryTo,
          storeName: storeData.storeDescription,
          poDate: existingPo.poDate,
        }, {
          'prince_logo': `${EMAIL_S3_TEMPLATE}/prince-logo.png`,
          'et_banner': `${EMAIL_S3_TEMPLATE}/et-banner.jpg`,
          'check_circle': `${EMAIL_S3_TEMPLATE}/check_circle.jpg`
        }), null, null, null, ccEmails);
      }
      if (status === 'pending' && role?.role === ROLES.VENDOR) {
        const supplierData = await SupplierMaster.findOne({ where: { supplierCode: existingPo?.supplierCode }, attributes: ['supplierCompanyName', 'supplierEmail'] });

        const allStoreUser = await db.sequelize.query(
          `SELECT u.id, u.email, u.emails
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
        let emails: any = [];
        for (const user of allStoreUser) {
          if (!user.email) {
            console.warn(`User with ID ${user.id} does not have an email address.`);
            continue;
          }
          emails.push(user.email);
          if (user?.emails) {
            const additionalEmails = user.emails.split(',').map((email: string) => email.trim()).filter((email: string) => email !== '');
            emails.push(...additionalEmails);
          }
        }
        sendEmailWithCsv(
          emails,
          'Delivery schedule submission email.',
          deliveryScheduleSubmissionEmail(
            {
              poNumber: existingPo.poNumber,
              supplierName: supplierData?.supplierCompanyName?.trim(),
              proposeDeliveryDate: moment(newProDelDate || pohSchedule.proDelDate).format('YYYY-MM-DD')
            },
            {
              'prince_logo': `${EMAIL_S3_TEMPLATE}/prince-logo.png`,
              'et_banner': `${EMAIL_S3_TEMPLATE}/et-banner.jpg`,
              'check_circle': `${EMAIL_S3_TEMPLATE}/check_circle.jpg`
            }
          ), null, null, null, ccEmails
        );
      }
      // Resubmission by supplier email notification need to add here.
      await transaction.commit();
      return { code: 1, message: 'Schedule updated successfully' };
    } catch (error) {
      await transaction.rollback();
      throw error;
      // return { code: 0, message: error.message || 'Failed to update schedule' };
    }
  } catch (error) {
    throw error;
    // return { code: 0, message: error.message || 'Failed to update schedule' };
  }
};

export const reScheduleDeliveryService = async (data: any, role: any) => {
  const { schedules }: { schedules: any[] } = data;
  const transaction = await db.sequelize.transaction();
  try {
    const { supplier_codes, store_codes, department_codes } = role;
    const supplierCodes = supplier_codes.split(',') || [];
    const storeCodes = store_codes?.split(',') || [];
    const departmentCodes = department_codes?.split(',') || [];

    if (!Array.isArray(schedules) || schedules.some(item => !item.scheduleId || !item.newProDelDate)) {
      await transaction.rollback();
      return { code: 0, message: 'Invalid input data. Ensure all items have scheduleId and newProDelDate.' };
    }

    for (const item of schedules) {
      const { scheduleId, newProDelDate, deliveryTo, remarks } = item;
      const pohSchedule = await PohSchedule.findOne({ where: { id: scheduleId }, transaction });

      if (!pohSchedule) {
        await transaction.rollback();
        return { code: 0, message: `Schedule not found for ID: ${scheduleId}` };
      }
      if (pohSchedule.deliveryTaskStatus !== 'approved') {
        await transaction.rollback();
        return { code: 0, message: `Schedule with ID: ${scheduleId} is not approved` };
      }
      const existingPo = await PoHeader.findOne(
        {
          where: {
            poNumber: pohSchedule.poNumber,
            ...(storeCodes.length && { storeCode: storeCodes }),
            ...(supplierCodes.length && { supplierCode: supplierCodes }),
            ...(departmentCodes.length && { poDepartment: departmentCodes }),
          },
          transaction
        });
      if (!existingPo) {
        await transaction.rollback();
        return { code: 0, message: `PO not found for schedule ID: ${scheduleId}, or security applied with various roles such as supplier, store, department` };
      } else if (existingPo.poStatus == '9') {
        await transaction.rollback();
        return { code: 0, message: `PO is already cancelled for schedule ID: ${scheduleId}` };
      } else if (!supplierCodes.includes(existingPo.supplierCode.toString())) {
        await transaction.rollback();
        return { code: 0, message: `You are not authorized to reschedule this PO, The supplier is not assigned to you.` };
      }
      let existingRemarks: any[] = Array.isArray(pohSchedule.remark) ? pohSchedule.remark : [];
      let newRemarks = [...existingRemarks];
      if (remarks && Array.isArray(remarks)) {
        remarks.forEach((remark: string, index: number) => {
          newRemarks.push({
            type: role.role,
            userId: role.userId,
            user_name: role.user_name,
            message: remark,
            created_at: new Date(),
          });
        });
      }
      const updateData: any = {
        newProDelDate: newProDelDate,
        remark: newRemarks,
        deliveryTo: deliveryTo || pohSchedule.deliveryTo,
        deliveryTaskStatus: 'pending',
        deliveryTaskUpdatedBy: role.userId
      };
      await pohSchedule.update(updateData, { transaction });
      const store = await StoreMaster.findOne({ where: { storeCode: existingPo.storeCode }, attributes: ['storeDescription', 'storeAddress1', 'storeAddress2', 'storeZip'] });
      const storeAddress = [store.storeAddress1, store.storeAddress2, store.storeZip].filter(Boolean).join(', ');
      const supplier: any = await SupplierMaster.findOne({
        where: { supplierCode: existingPo.supplierCode },
        attributes: ['supplierCompanyName', 'supplierEmail']
      });

      const allStoreUser = await db.sequelize.query(
        `SELECT u.id, u.email, u.emails FROM users u 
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
      let emails: any = [];
      for (const user of allStoreUser) {
        if (!user.email) {
          console.warn(`User with ID ${user.id} does not have an email address.`);
          continue;
        }
        emails.push(user.email);
        if (user?.emails) {
          const additionalEmails = user.emails.split(',').map((email: string) => email.trim()).filter((email: string) => email !== '');
          emails.push(...additionalEmails);
        }
      }
      await sendEmailWithCsv(
        emails,
        'Delivery reschedule submission email.',
        deliveryScheduleRescheduleEmail(
          {
            scheduleId: pohSchedule.id,
            supplierCode: existingPo.supplierCode,
            supplierName: supplier?.supplierCompanyName?.trim(),
            poNumber: existingPo.poNumber,
            approvedDeliveryDate: moment(pohSchedule.proDelDate).format('YYYY-MM-DD'),
            rescheduledDate: moment(newProDelDate).format('YYYY-MM-DD'),
            storeName: store.storeDescription,
            storeAddress,
            deliveryTo: deliveryTo || pohSchedule.deliveryTo,
            storeCode: existingPo.storeCode,
            poDate: existingPo.poDate,
          },
          {
            'prince_logo': `${EMAIL_S3_TEMPLATE}/prince-logo.png`,
            'et_banner': `${EMAIL_S3_TEMPLATE}/et-banner.jpg`,
            'check_circle': `${EMAIL_S3_TEMPLATE}/check_circle.jpg`
          }
        ), null, null, null, ccEmails
      );
    }
    await transaction.commit();
    return { code: 1, message: 'Schedules resubmitted successfully' };
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
}

export const sendScheduleCancelEmail = async () => {
  try {
    // Find which po are cancelled whose po schedule is created and their email is not sent.
    // *Send email to stores also 
    let query1 = `SELECT poh.po_number, poh.po_date, poh.supplier_code, sm.supplier_email, GROUP_CONCAT(usr.email) as user_email 
    FROM po_headers as poh 
    INNER JOIN poh_schedules as pos ON pos.po_number = poh.po_number 
    LEFT JOIN email_status as es ON es.po_number = poh.po_number AND es.email_type=:emailType LEFT JOIN supplier_masters as sm ON sm.supplier_code = poh.supplier_code 
    LEFT JOIN user_supplier as usp ON usp.supplier_code = poh.supplier_code 
    LEFT JOIN users as usr ON usr.id = usp.userId 
    WHERE poh.po_status = '9' AND es.email_type IS NULL AND es.deleted_at IS NULL 
    GROUP BY poh.po_number, poh.po_date, poh.supplier_code, usr.email 
    LIMIT 500`;

    const scheduleLists = await db.sequelize.query(query1, {
      type: db.sequelize.QueryTypes.SELECT,
      replacements: {
        emailType: EMAIL_STATUS.pohScheduleCancel
      }
    });

    const groupedData = scheduleLists.reduce((acc: { [key: string]: { po_date: string, emails: string[] } },
      { po_number, po_date, user_email }: { po_number: string, po_date: string, user_email: string }) => {

      if (!acc[po_number]) {
        acc[po_number] = { po_date, emails: [] };
      }
      acc[po_number].emails.push(user_email);

      return acc;
    }, {});

    for (const poNumber in groupedData) {
      const recipients = groupedData[poNumber]?.emails;
      const poDate = groupedData[poNumber]?.po_date;
      if (recipients?.[0]) {
        await sendEmailWithCsv(recipients?.[0], 'PO Cancel Notice', poCancellationEmail({
          poNumber, poDate,
        }, {
          'prince_logo': `${EMAIL_S3_TEMPLATE}/prince-logo.png`,
          'et_banner': `${EMAIL_S3_TEMPLATE}/et-banner.jpg`,
          'check_circle': `${EMAIL_S3_TEMPLATE}/check_circle.jpg`
        }), null, null, null, recipients);

        await EmailStatus.upsert({
          poNumber,
          emailType: EMAIL_STATUS.pohScheduleCancel,
          isEmailSent: true,
        })
      }
    }
  } catch (error) {
    logger.error(`PO cancel email for the schedule was created`, error, S3_EVENT_INDEX_PREFIX);
  }
}


export default {
  getSchedule: getAll,
  getUsersSchedule,
  create: createSchedule,
  updateDeliveryScheduleService,
  // resubmitDeliveryScheduleService
  reScheduleDeliveryService
};
