import db from "../../../../db";
import { getPagingData } from "../../../../utils/pagination";
import HelperQuery from "../../../../utils/HelperQuery";
import { formatDate } from "../../../../utils/apiUtils";
import config from "../../../../config/global.constants";
const { MAX_EXPORT_LIMIT_ROWS } = config;

interface StatusDetail {
  id: number;
  name: string;
  number: number;
}

export const getRtvHeadersList = async (
  user: any,
  params: any,
  limit: number,
  offset: number,
  page: number,
  role?: any,
): Promise<any> => {
  try {
    const { role: userRole, supplier_codes, store_codes } = role;
    const pageid = Number(params.query.pageId);
    const sortField = params.query.sortField || "";
    const sortOrder = params.query.sortOrder || "asc";
    const searchQuery = params.query.searchQuery?.trim() || "";
    // const filters = params.query?.filters ? JSON.parse(params.query.filters) : {};
    const { rtvNumbers, vendorCodes, storeCodes, startDate, endDate } = params.query;
    let filterCondition = "";

    if (pageid > 0) {
      filterCondition = `WHERE rh.rtv_status = :pageid `;
    } else if (pageid === -1) {
      filterCondition = `WHERE DATE(rh.shipping_by_date) = CURDATE() `;
    } else if (pageid === -2) {
      filterCondition = `WHERE DATE(rh.shipping_by_date) < CURDATE() `;
    } else {
      throw new Error(
        "Invalid pageid: must be > 0, -1 (today's records), or -2 (past pickups)"
      );
    }
    if (rtvNumbers?.length > 0) {
      filterCondition += ` AND rh.rtv_number IN(:selectedRtvNumber) `;
    }

    if (vendorCodes?.length > 0) {
      filterCondition += ` AND rh.supplier_code IN(:selectedVendorCode) `;
    }

    if (storeCodes?.length > 0) {
      filterCondition += ` AND rh.store_code IN(:selectedStoreCode) `;
    }

    if (startDate && endDate) {
      filterCondition += ` AND DATE(rh.rtv_date) BETWEEN :startDate AND :endDate `;
    }
    filterCondition += supplier_codes ? ` AND rh.supplier_code IN (${supplier_codes}) ` : ``;
    filterCondition += store_codes ? ` AND rh.store_code IN (${store_codes}) ` : ``;

    if (searchQuery) {
      const searchCondition = `
        (rh.rtv_number LIKE :search OR 
         rh.store_code LIKE :search OR 
         sm.store_description LIKE :search OR 
         rm.description LIKE :search OR 
         rh.rtv_instruction LIKE :search)
      `;
      filterCondition += filterCondition ? ` AND ${searchCondition}` : `WHERE ${searchCondition}`;
    }

    const countQuery = `
        SELECT COUNT(*) AS total
        FROM rtv_headers AS rh
        LEFT JOIN rtv_return_reason_master AS rm ON rh.rtv_reason_master_id = rm.id INNER JOIN store_masters as sm on sm.store_code = rh.store_code
        ${filterCondition}
    `;
    const countResult = await db.sequelize.query(countQuery, {
      type: db.sequelize.QueryTypes.SELECT,
      replacements: { search: `%${searchQuery}%`, pageid, selectedRtvNumber: rtvNumbers, selectedStoreCode: storeCodes, selectedVendorCode: vendorCodes, startDate, endDate },
    });

    let orderClause = "";

    if (sortField) {
      if (sortField === "store_code") {
        orderClause = `ORDER BY CAST(rh.${sortField} AS UNSIGNED) ${sortOrder.toUpperCase()}`;
      } else {
        orderClause = `ORDER BY ${sortField} ${sortOrder.toUpperCase()}`;
      }
    }
    const dataQuery = `
    SELECT 
      rh.rtv_number,
      rh.store_code,
      sm.store_description AS return_store_description,
      DATE_FORMAT(rh.rtv_date, '%Y-%m-%d') AS rtv_date,
      DATE_FORMAT(rh.shipping_by_date, '%Y-%m-%d') AS shipping_by_date,
      DATE_FORMAT(rh.shipment_date, '%Y-%m-%d') AS shipment_date,
      rm.description AS return_reason,
      rh.rtv_instruction
    FROM 
      rtv_headers AS rh
    LEFT JOIN 
      rtv_return_reason_master AS rm ON rh.rtv_reason_master_id = rm.id 
      INNER JOIN store_masters as sm on sm.store_code = rh.store_code
      ${filterCondition}
    ${orderClause}
    LIMIT ${limit} OFFSET ${offset}
  `;

    const results = await db.sequelize.query(dataQuery, {
      type: db.sequelize.QueryTypes.SELECT,
      replacements: { search: `%${searchQuery}%`, pageid, selectedRtvNumber: rtvNumbers, selectedStoreCode: storeCodes, selectedVendorCode: vendorCodes, startDate, endDate },
    });
    return getPagingData(results, countResult, page, offset);
  } catch (error) {
    console.log('getall rtv error ', error);

    throw error;
  }
};

const getRtvCount = async (user: any, role: any) => {
  try {
    let where = ' WHERE 1=1 ';
    const { role: userRole, supplier_codes, store_codes } = role;
    where += supplier_codes ? ` AND rh.supplier_code IN (${supplier_codes}) ` : ``;
    where += store_codes ? ` AND rh.store_code IN (${store_codes}) ` : ``;
    const query = `
    SELECT 
      rh.rtv_status AS id,
      rsm.description AS name,
      COUNT(rh.rtv_status) AS number
    FROM rtv_headers AS rh
    LEFT JOIN rtv_status_master AS rsm ON rh.rtv_status = rsm.id
    INNER JOIN store_masters as sm on sm.store_code = rh.store_code
    ${where}
    GROUP BY rh.rtv_status, rsm.description
    ORDER BY rh.rtv_status;
  `;

    const results = await db.sequelize.query(query, {
      type: db.sequelize.QueryTypes.SELECT,
    });

    const defaultStatuses: StatusDetail[] = [
      {
        id: 1,
        name: "Allocated",
        number: 0,
      },
      {
        id: 2,
        name: "Shipped",
        number: 0,
      },
      { id: 3, name: "WIP", number: 0 },
    ];

    const rtvRequestData = defaultStatuses.map((status) => {
      const found = results.find(
        (result: StatusDetail) => result.id === status.id
      );
      return found || status;
    });
    const queryToday = `
    SELECT 
      COUNT(*) AS number
    FROM rtv_headers as rh
    INNER JOIN store_masters as sm on sm.store_code = rh.store_code
    ${where} AND shipping_by_date = CURDATE()
  `;

    const queryPast = `
    SELECT 
      COUNT(*) AS number
    FROM rtv_headers as rh
    INNER JOIN store_masters as sm on sm.store_code = rh.store_code
    ${where} AND shipping_by_date < CURDATE()
  `;
    const [todayResult] = await db.sequelize.query(queryToday, {
      type: db.sequelize.QueryTypes.SELECT,
    });

    const [pastResult] = await db.sequelize.query(queryPast, {
      type: db.sequelize.QueryTypes.SELECT,
    });

    const pickupDetails: StatusDetail[] = [
      {
        id: -1,
        name: "Today's Pickups",
        number: todayResult.number || 0,
      },
      {
        id: -2,
        name: "Past Pickups",
        number: pastResult.number || 0,
      },
    ];

    const completeResults = {
      rtvRequestData: rtvRequestData,
      pickupScheduleData: pickupDetails,
    };
    return completeResults;
  } catch (error) {
    throw error;
  }
};

const rtvDetails = async (user: any, rtvId: string, role?: any) => {
  try {
    let where = ' WHERE 1=1 ';
    const { role: userRole, supplier_codes, store_codes } = role;
    where += supplier_codes ? ` AND rh.supplier_code IN (${supplier_codes}) ` : ``;
    where += store_codes ? ` AND rh.store_code IN (${store_codes}) ` : ``;

    let query1 = `SELECT DISTINCT
      rh.rtv_number AS rtvId,
      rh.supplier_code AS vendorCode,
      sm.supplier_company_name AS vendorName,
      CONCAT_WS(', ', 
      sm.supplier_address1, 
      sm.supplier_address2, 
      sm.supplier_address3, 
      sm.supplier_address4, 
      sm.supplier_city, 
      sm.supplier_zip, 
      sm.supplier_country,
      store_phone_num
      ) AS vendorAddress,
      
      rh.store_code AS storeCode,
      stm.store_description AS storeName,
      CONCAT_WS(', ', 
      stm.store_address1, 
      stm.store_address2, 
      stm.store_address3, 
      stm.store_address4, 
      stm.store_city, 
      stm.store_zip, 
      stm.store_state, 
      stm.store_country, 
      stm.store_phone_num
      ) AS storeAddress,
      DATE_FORMAT(rh.rtv_date, '%Y-%m-%d') AS rtvCreateDate,
      DATE_FORMAT(rh.shipping_by_date, '%Y-%m-%d') AS rtvShipbyDate,
      DATE_FORMAT(rh.shipment_date, '%Y-%m-%d') AS shipmentDate,
  
      rrm.description AS returnReason

      FROM rtv_headers AS rh
      
      LEFT JOIN supplier_masters AS sm 
      ON rh.supplier_code = sm.supplier_code
  
      LEFT JOIN store_masters AS stm 
      ON rh.store_code = stm.store_code
  
      LEFT JOIN rtv_return_reason_master AS rrm 
      ON rh.rtv_reason_master_id = rrm.id
  
      ${where} AND rh.rtv_number = :rtvId ;
      `;

    let query2 = `SELECT
          rl.product_code,
          pm.product_short_desc AS product_name,
          pm.unique_product_code AS barcode,
          rl.rtv_quantity,
          ROUND(rl.rtv_unit_cost, 2) AS rtv_unit_cost,
          ROUND(rl.rtv_total_cost, 2) AS rtv_cost
      FROM rtv_headers AS rh

      LEFT JOIN rtv_lines AS rl
          ON rh.rtv_number = rl.rtv_number

      LEFT JOIN product_masters AS pm
          ON rl.product_code = pm.product_code
      INNER JOIN store_masters as stm on stm.store_code = rh.store_code
    ${where} AND rh.rtv_number = :rtvId`;
    const headerDetails = await db.sequelize.query(query1, {
      type: db.sequelize.QueryTypes.SELECT,
      replacements: {
        rtvId,
      },
    });
    const lineDetails = await db.sequelize.query(query2, {
      type: db.sequelize.QueryTypes.SELECT,
      replacements: {
        rtvId,
      },
    });

    return { headerDetails: headerDetails[0], lineDetails };
  } catch (error) {
    throw error;
  }
};

const rtvSchedule = async (user: any, rtvId: string) => {
  try {
    const rtvScheduleData: any = await HelperQuery.userFilters2(
      user,
      db,
      `rtv_headers rh`,
      `rs.rtv_number`,
      ``,
      `rh.rtv_number`,
      `rh`,
      true,
      rtvId
    );
    // console.log("🚀 ~ rtvSchedule ~ rtvScheduleData:", rtvScheduleData)
    let query = `SELECT rs.rtv_number,rs.rtv_sch_status, rs.pro_pickup_date, rs.pro_pickup_time_from, rs.pro_pickup_time_to,sm.* FROM rtv_schedules rs`;
    query += ` ${rtvScheduleData[0]} JOIN rtv_lines rl on rl.rtv_number = rh.rtv_number JOIN store_masters sm on sm.store_code = rh.store_code JOIN product_masters pm on pm.product_code = rl.product_code`;
    query += ` WHERE rh.rtv_number=:rtvId ${rtvScheduleData[1] ? ` AND ${rtvScheduleData[1]}` : ``}`;
    query += ` group by rh.rtv_number`;
    return db.sequelize.query(query, {
      type: db.sequelize.QueryTypes.SELECT,
      replacements: { rtvId },
    });
  } catch (error) {
    console.log({ error });
    throw error;
  }
};

const getKpiValue = async (user: any, paramFromDate: Date, paramToDate: Date, role: any) => {
  try {
    let where = ' WHERE 1=1 ';
    const { role: userRole, supplier_codes, store_codes } = role;
    where += supplier_codes ? ` AND rh.supplier_code IN (${supplier_codes}) ` : ``;
    where += store_codes ? ` AND rh.store_code IN (${store_codes}) ` : ``;
    const fromDate = formatDate(paramFromDate);
    const toDate = formatDate(paramToDate);

    const query = `SELECT COUNT(rh.rtv_number) AS totalRtv FROM rtv_headers rh    
      INNER JOIN store_masters as sm on sm.store_code = rh.store_code
      ${where} AND rh.rtv_date BETWEEN :fromDate AND :toDate`

    const results = await db.sequelize.query(query, {
      type: db.sequelize.QueryTypes.SELECT,
      replacements: { fromDate, toDate },
    });
    const totalCostQuery = `SELECT 
        CAST(ROUND(SUM(rl.rtv_total_cost), 2) AS UNSIGNED) AS totalCost
        FROM 
          rtv_headers rh
        JOIN 
          rtv_lines rl ON rh.rtv_number = rl.rtv_number
          INNER JOIN store_masters as sm on sm.store_code = rh.store_code
          ${where} AND rh.rtv_date BETWEEN :fromDate AND :toDate`;

    const [totalCostResult] = await db.sequelize.query(totalCostQuery, {
      type: db.sequelize.QueryTypes.SELECT,
      replacements: { fromDate, toDate },
    });

    const totalCost = totalCostResult.totalCost || 0;

    return { totalRtv: results[0]?.totalRtv || 0, totalCost: totalCost }
    // return results[0]
  } catch (error) {
    console.log('kpierror ', error)
    throw error;
  }
}

const getFilterValue = async (user: any, pageId: number) => {
  try {
    let filterCondition = "";
    if (pageId > 0) {
      filterCondition = `WHERE rh.rtv_status = :pageId`;
    } else if (pageId === -1) {
      filterCondition = `WHERE DATE(rh.shipping_by_date) = CURDATE()`;
    } else if (pageId === -2) {
      filterCondition = `WHERE DATE(rh.shipping_by_date) < CURDATE()`;
    } else {
      throw new Error(
        "Invalid pageId: must be > 0, -1 (today's records), or -2 (past pickups)"
      );
    }
    const rtvHeadersData: any = await HelperQuery.userFilters2(
      user,
      db,
      `store_masters as stm`,
      `stm.store_code`,
      ``,
      `rh.store_code`,
      `rh`,
      true
    );
    const query = `SELECT 
    rh.rtv_number AS rtvNumber,
    stm.store_description AS storeName,
    stm.store_code AS storeCode,
    sm.supplier_company_name AS vendorName,
    sm.supplier_code AS vendorCode
    FROM rtv_headers rh
      ${rtvHeadersData[0]}
      LEFT JOIN supplier_masters AS sm 
      ON rh.supplier_code = sm.supplier_code
        ${filterCondition} ${rtvHeadersData[1] ? ` AND ${rtvHeadersData[1]}` : ``};`
    // JOIN 
    // rtv_lines rl ON rh.rtv_number = rl.rtv_number
    const results = await db.sequelize.query(query, {
      type: db.sequelize.QueryTypes.SELECT,
      replacements: { pageId }
    });

    const formattedResult: FormattedResult = {
      rtvNumber: [],
      vendorName: [],
      storeName: []
    };
    results.forEach((row: any) => {
      if (!formattedResult.rtvNumber.includes(row.rtvNumber)) {
        formattedResult.rtvNumber.push(row.rtvNumber);
      }
      const formattedVendor = row?.vendorName ? `${row.vendorCode} - ${row.vendorName}` : `${row.vendorCode}`;
      if ((row?.vendorCode) && !formattedResult.vendorName.includes(formattedVendor)) {
        formattedResult.vendorName.push(formattedVendor);
      }
      const formattedStore = row?.storeName ? `${row.storeCode} - ${row.storeName}` : `${row.storeCode}`;
      if ((row?.storeCode) && !formattedResult.storeName.includes(formattedStore)) {
        formattedResult.storeName.push(formattedStore);
      }
    });
    return formattedResult
  } catch (error) {
    console.log('filteroption error ', error)
    throw error;
  }
}

export const downloadRtvListService = async (role: any, filter?: any) => {
  try {
    const countData = await getRtvCounts(role, filter);
    if (countData.code === 1) {
      if (countData?.data?.rtvHeaders[0]?.total > MAX_EXPORT_LIMIT_ROWS || countData?.data?.rtvLines[0]?.total > MAX_EXPORT_LIMIT_ROWS) {
        return { code: 0, message: `Please narrow down your filters as number of rows exceeded beyond downloadable limit ${MAX_EXPORT_LIMIT_ROWS}` };
      }
    }
    const { rtvNumbers, search, storeCodes, vendorCodes, rtvStatus, startDate, endDate, is_header_only } = filter;

    let headerQuery = `SELECT 
      rh.rtv_number AS rtvNumber,
      rh.rtv_date AS rtvCreatedDate,
      rh.store_code AS storeCode,
      stm.store_description AS storeDescription,
      rh.supplier_code AS vendorCode,
      sm.supplier_company_name AS vendorName,
      DATE_FORMAT(rh.rtv_date, '%Y-%m-%d') AS rtvDate,
      DATE_FORMAT(rh.shipping_by_date, '%Y-%m-%d') AS shippingByDate,
      DATE_FORMAT(rh.shipment_date, '%Y-%m-%d') AS shipmentDate,
      rrm.description AS returnReasonDesc
      FROM rtv_headers AS rh
      LEFT JOIN supplier_masters AS sm ON rh.supplier_code = sm.supplier_code
      LEFT JOIN store_masters AS stm ON rh.store_code = stm.store_code
      LEFT JOIN rtv_return_reason_master AS rrm ON rh.rtv_reason_master_id = rrm.id
      WHERE 1=1 `;

    if (rtvNumbers?.length > 0) {
      headerQuery += ` AND rh.rtv_number IN(:rtvNumbers)`;
    }

    if (rtvStatus > 0) {
      headerQuery += ` AND rh.rtv_status = :rtvStatus`;
    } else if (rtvStatus === -1) {
      headerQuery += ` AND DATE(rh.shipping_by_date) = CURDATE()`;
    } else if (rtvStatus === -2) {
      headerQuery += ` AND DATE(rh.shipping_by_date) < CURDATE()`;
    }

    if (vendorCodes) {
      headerQuery += ` AND rh.supplier_code IN(:vendorCodes)`;
    }

    if (storeCodes) {
      headerQuery += ` AND rh.store_code IN(:storeCodes)`;
    }

    if (search) {
      headerQuery += ` AND (
      rh.rtv_number LIKE :search OR
      rh.store_code LIKE :search OR
      stm.store_description LIKE :search OR
      rh.supplier_code LIKE :search OR
      sm.supplier_company_name LIKE :search OR
      rrm.description LIKE :search
      )`;
    }

    if (startDate && endDate) {
      headerQuery += ` AND rh.created_at BETWEEN :startDate AND :endDate`;
    }

    if (role?.role) {
      if (role.role == 'vendor') {
        headerQuery += ` AND sm.supplier_code IN (${role.supplier_codes})`;
      } else if (role.role == 'store_manager') {
        headerQuery += ` AND stm.store_code IN (${role.store_codes})`;
      }
    }

    const data: { rtvHeaders: any[], rtvLines: any[] } = { rtvHeaders: [], rtvLines: [] };
    data.rtvHeaders = await db.sequelize.query(headerQuery, {
      type: db.sequelize.QueryTypes.SELECT,
      replacements: { rtvNumbers, search: `%${search}%`, rtvStatus, vendorCodes, storeCodes, startDate, endDate },
    });

    const lineQuery = `SELECT
      rl.rtv_number AS rtvNumber,
      rh.rtv_date AS rtvCreatedDate,
      rh.store_code AS storeCode,
      stm.store_description AS storeDescription,
      rl.product_code AS productCode,
      pm.product_short_desc AS productDescription,
      pm.unique_product_code AS barcode,
      rl.rtv_quantity AS rtvQuantity,
      ROUND(rl.rtv_unit_cost, 2) AS rtvUnitCost,
      rl.shipment_qty AS shipmentQty,
      ROUND(rl.rtv_total_cost, 2) AS rtvTotalCost
      FROM rtv_lines AS rl
      INNER JOIN rtv_headers AS rh ON rl.rtv_number = rh.rtv_number
      LEFT JOIN product_masters AS pm ON rl.product_code = pm.product_code
      LEFT JOIN store_masters AS stm ON rh.store_code = stm.store_code
      WHERE 1=1 ${data?.rtvHeaders.length ? ` AND rl.rtv_number IN(:rtvNumbers) ` : ''}  
      ${role?.role ?
        (role.role == 'vendor' ? ` AND rh.supplier_code IN (${role.supplier_codes})` :
          (role.role == 'store_manager' ? ` AND stm.store_code IN (${role.store_codes})` : ``)) : ``};`;


    if (is_header_only === false || is_header_only === undefined) {
      data.rtvLines = await db.sequelize.query(lineQuery, {
        type: db.sequelize.QueryTypes.SELECT,
        replacements: { rtvNumbers: data.rtvHeaders.map((header: any) => header.rtvNumber) || null },
      });
    }
    return { code: 1, message: 'RTV list fetched successfully', data };
  } catch (error) {
    throw error;
  }
}
export const getRtvCounts = async (role: any, filter?: any): Promise<any> => {
  try {
    const { rtvNumbers, search, storeCodes, vendorCodes, rtvStatus, startDate, endDate, is_header_only } = filter;
    let headerQuery = `SELECT 
      COUNT(*) AS total
      FROM rtv_headers AS rh
      LEFT JOIN supplier_masters AS sm ON rh.supplier_code = sm.supplier_code
      LEFT JOIN store_masters AS stm ON rh.store_code = stm.store_code
      LEFT JOIN rtv_return_reason_master AS rrm ON rh.rtv_reason_master_id = rrm.id
      WHERE 1=1 `;

    if (rtvNumbers) {
      headerQuery += ` AND rh.rtv_number IN(:rtvNumbers)`;
    }

    if (rtvStatus > 0) {
      headerQuery += ` AND rh.rtv_status = :rtvStatus`;
    } else if (rtvStatus === -1) {
      headerQuery += ` AND DATE(rh.shipping_by_date) = CURDATE()`;
    } else if (rtvStatus === -2) {
      headerQuery += ` AND DATE(rh.shipping_by_date) < CURDATE()`;
    }

    if (vendorCodes) {
      headerQuery += ` AND rh.supplier_code IN(:vendorCodes)`;
    }

    if (storeCodes) {
      headerQuery += ` AND rh.store_code IN(:storeCodes)`;
    }

    if (search) {
      headerQuery += ` AND (
      rh.rtv_number LIKE :search OR
      rh.store_code LIKE :search OR
      stm.store_description LIKE :search OR
      rh.supplier_code LIKE :search OR
      sm.supplier_company_name LIKE :search OR
      rrm.description LIKE :search
      )`;
    }

    if (startDate && endDate) {
      headerQuery += ` AND rh.created_at BETWEEN :startDate AND :endDate`;
    }

    if (role?.role) {
      if (role.role == 'vendor') {
        headerQuery += ` AND sm.supplier_code IN (${role.supplier_codes})`;
      } else if (role.role == 'store_manager') {
        headerQuery += ` AND stm.store_code IN (${role.store_codes})`;
      }
    }

    let lineQuery = `SELECT
      COUNT(*) AS total
      FROM rtv_lines AS rl
      INNER JOIN rtv_headers AS rh ON rl.rtv_number = rh.rtv_number
      LEFT JOIN product_masters AS pm ON rl.product_code = pm.product_code
      LEFT JOIN store_masters AS stm ON rh.store_code = stm.store_code
      LEFT JOIN supplier_masters AS sm ON rh.supplier_code = sm.supplier_code
      LEFT JOIN rtv_return_reason_master AS rrm ON rh.rtv_reason_master_id = rrm.id
      WHERE 1=1  
      ${role?.role ?
        (role.role == 'vendor' ? ` AND rh.supplier_code IN (${role.supplier_codes})` :
          (role.role == 'store_manager' ? ` AND stm.store_code IN (${role.store_codes})` : ``)) : ``} `;

    if (rtvNumbers) {
      lineQuery += ` AND rh.rtv_number IN(:rtvNumbers)`;
    }

    if (rtvStatus > 0) {
      lineQuery += ` AND rh.rtv_status = :rtvStatus`;
    } else if (rtvStatus === -1) {
      lineQuery += ` AND DATE(rh.shipping_by_date) = CURDATE()`;
    } else if (rtvStatus === -2) {
      lineQuery += ` AND DATE(rh.shipping_by_date) < CURDATE()`;
    }

    if (vendorCodes) {
      lineQuery += ` AND rh.supplier_code IN(:vendorCodes)`;
    }

    if (storeCodes) {
      lineQuery += ` AND rh.store_code IN(:storeCodes)`;
    }

    if (search) {
      lineQuery += ` AND (
            rh.rtv_number LIKE :search OR
            rh.store_code LIKE :search OR
            stm.store_description LIKE :search OR
            rh.supplier_code LIKE :search OR
            sm.supplier_company_name LIKE :search OR
            rrm.description LIKE :search
            )`;
    }

    if (startDate && endDate) {
      lineQuery += ` AND rh.created_at BETWEEN :startDate AND :endDate`;
    }

    const data: { rtvHeaders: any[], rtvLines: any[] } = { rtvHeaders: [], rtvLines: [] };

    data.rtvHeaders = await db.sequelize.query(headerQuery, {
      type: db.sequelize.QueryTypes.SELECT,
      replacements: { rtvNumbers, search: `%${search}%`, rtvStatus, vendorCodes, storeCodes, startDate, endDate },
    });

    if (is_header_only === false || is_header_only === undefined) {
      data.rtvLines = await db.sequelize.query(lineQuery, {
        type: db.sequelize.QueryTypes.SELECT,
        replacements: { rtvNumbers, search: `%${search}%`, rtvStatus, vendorCodes, storeCodes, startDate, endDate },
      });
    }

    return { code: 1, message: 'RTV list fetched successfully', data };
  } catch (error) {
    throw error;
  }
};

interface FormattedResult {
  rtvNumber: number[];
  vendorName: string[];
  storeName: string[];
}


export default {
  getRtvHeadersList,
  rtvDetails,
  rtvSchedule,
  getRtvCount,
  getKpiValue,
  getFilterValue,
};
