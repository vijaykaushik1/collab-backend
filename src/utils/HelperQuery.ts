import { PoTracking } from '../db/models/index'; // Adjust the import path as necessary
import config from '../config/global.constants';
const { ROLES } = config;

/**
 * 
 * @param user -- ( 1: 'admin', 2: 'store manger', 3: 'supplier/vendor', 4: 'department')
 * @param db 
 * @param joiningTable 
 * @param joiningColumn 
 * @param parentTable 
 * @param parentColumn 
 * @param supplierMaster 
 * @param isRtv 
 * @param rtvNumber 
 * @returns 
 */
export const userFilters2 = async (
  user: any,
  db: any,
  joiningTable: string,
  joiningColumn: string,
  parentTable: string,
  parentColumn: string,
  supplierMaster: string = "sm",
  isRtv: Boolean = false,
  rtvNumber: string = null
) => {
  try {
    //  old -> 1-department, 2-vender, 3-store_manager, 4-admin
    //  New -> 1-admin, 2-store_manager, 3-vender, 4-department
    if (user.role === 1 || user.role === 6) {
      return [` JOIN ${joiningTable} ON ${joiningColumn} = ${parentColumn} `, null];
    } else if (user.role === 2) {
      //store manger
      const query = `SELECT store_code FROM user_stores WHERE userId = :userId GROUP BY store_code`;
      const storeData = await db.sequelize.query(query, {
        type: db.sequelize.QueryTypes.SELECT,
        replacements: { userId: user.id }
      });

      let storeCodes = [];
      if (storeData.length) {
        storeCodes = storeData.map((store: any) => store.store_code);
        const joinQuery = `join ${joiningTable}  on ${joiningColumn} = ${parentColumn}`;

        return [joinQuery, `${supplierMaster}.store_code IN(${storeCodes})`];
      } else {
        // through new error bad request
        throw "no record found";
      }
    } else if (user.role === 3) {
      //supplier/vendor
      const query = `SELECT sm.supplier_code as supplier_code FROM user_supplier us JOIN supplier_masters sm on sm.supplier_code = us.supplier_code WHERE us.userId=${user.id} GROUP BY us.supplier_code`;
      const supplierData = await db.sequelize.query(query, {
        type: db.sequelize.QueryTypes.SELECT,
      });

      let supplierCodes = [];
      if (supplierData.length) {
        supplierCodes = supplierData.map((store: any) => store.supplier_code);
        const joinQuery = `join ${joiningTable} on ${joiningColumn} = ${parentColumn}`;

        return [
          joinQuery,
          `${supplierMaster}.supplier_code IN(${supplierCodes})`,
        ];
      } else {
        // through new error bad request
        throw "no record found";
      }
    } else if (user.role === 4 && !isRtv) {
      // department
      const query = `SELECT d.name name FROM user_departments ud JOIN department d on d.id = ud.department_code JOIN po_headers ph on ph.po_department = d.name WHERE userId=${user.id} GROUP BY ud.department_code`;
      const departmentData = await db.sequelize.query(query, {
        type: db.sequelize.QueryTypes.SELECT,
      });

      let departmentIds = [];
      if (departmentData.length) {
        departmentIds = departmentData.map((store: any) => `'${store.name}'`);
        const joinQuery = `join ${joiningTable}  on ${joiningColumn} = ${parentColumn}`;

        return [
          joinQuery,
          `${supplierMaster}.po_department IN(${departmentIds})`,
        ];
      } else {
        // through new error bad request
        throw "no record found";
      }
    } else if (user.role === 4 && isRtv && rtvNumber) {
      let query = `SELECT pm.department_code name FROM  product_masters pm JOIN rtv_lines rl on rl.product_code = pm.product_code  JOIN department d on d.name = pm.department_code JOIN user_departments ud on ud.departmentId = d.id WHERE rl.rtv_number=:rtvNumber AND ud.userId=:userId GROUP BY ud.departmentId `;

      const departmentData = await db.sequelize.query(query, {
        type: db.sequelize.QueryTypes.SELECT,
        replacements: {
          userId: user.id,
          rtvNumber,
        },
      });

      let departmentIds = [];
      if (departmentData.length) {
        departmentIds = departmentData.map((store: any) => `'${store.name}'`);

        const joinQuery = `join ${joiningTable}  on ${joiningColumn} = ${parentColumn}`;

        return [joinQuery, `pm.department_code IN(${departmentIds})`];
      } else {
        // through new error bad request
        throw "no record found";
      }
    } else if (user.role === 5) {
      return [` JOIN ${joiningTable} ON ${joiningColumn} = ${parentColumn} `, null];
    }
  } catch (error) {
    throw error;
  }
};

export const userFiltersWithJoin = async (
  user: any,
  db: any,
  primaryTable: string, // Alias of primary table
  storeColumn: string = "",
  departmentColumn: string = "",
  supplierColumn: string = "",
  buyerColumn: string = "",
  isAdmin: boolean = false,
) => {
  try {
    //  old -> 1-department, 2-vender, 3-store_manager, 4-admin
    //  New -> 1-admin, 2-store_manager, 3-vender, 4-department

    //store manger
    const query = `SELECT store_code FROM user_stores WHERE userId=${user.id} GROUP BY store_code`;
    const storeData = await db.sequelize.query(query, {
      type: db.sequelize.QueryTypes.SELECT,
    });

    let storeCodes: any = [];
    if (storeData.length) {
      storeCodes = storeData.map((store: any) => store.store_code);
    } else {
      // through new error bad request
      throw "no record found";
    }
  } catch (error) {
    throw error;
  }
};

export const getUserRole = async (db: any, userId: number, transaction?: any) => {
  let query = `SELECT r.role FROM users as u INNER JOIN roles as r ON r.id = u.role WHERE u.id = :userId`;
  return await db.sequelize.query(query, {
    type: db.sequelize.QueryTypes.SELECT,
    replacements: {
      userId,
    },
    ...(transaction && { transaction })
  });
};

export const getRoleWiseData = async (user: any, db: any, transaction?: any) => {
  try {
    if (user.role === 1) {
      return { role: ROLES.ADMIN };
    }
    if (user.role === 6) {
      return { role: ROLES.SUB_ADMIN }
    }
    if (user.role === 2) {
      // Store
      let query = `
      SELECT 
        r.id as roleId, 
        r.role, 
        GROUP_CONCAT(DISTINCT sm.store_code) as store_codes, 
        GROUP_CONCAT(DISTINCT usp.supplier_code) as supplier_codes, 
        GROUP_CONCAT(DISTINCT ud.department_code) as department_codes, 
        GROUP_CONCAT(DISTINCT ubr.buyer_code) as buyer_codes,
        CONCAT(u.first_name,' ',u.last_name) AS user_name, 
        u.id AS userId 
      FROM users as u 
      INNER JOIN roles as r ON r.id = u.role 
      INNER JOIN user_stores as usr ON usr.userId = u.id 
      INNER JOIN store_masters as sm ON sm.store_code = usr.store_code 
      LEFT JOIN user_supplier as usp ON usp.userId = u.id 
      LEFT JOIN user_departments as ud ON ud.userId = u.id       
      LEFT JOIN user_buyers as ubr ON ubr.userId = u.id         
      WHERE u.id = :userId`;
      const data = await db.sequelize.query(query, {
        type: db.sequelize.QueryTypes.SELECT,
        replacements: {
          userId: user.id,
        },
        ...(transaction && { transaction })
      });
      return data[0];
    }
    if (user.role === 3) {
      // Supplier/Vendor
      let query = `
      SELECT 
        r.id as roleId, 
        r.role, 
        GROUP_CONCAT(DISTINCT sm.supplier_code) as supplier_codes, 
        GROUP_CONCAT(DISTINCT ust.store_code) as store_codes, 
        GROUP_CONCAT(DISTINCT ud.department_code) as department_codes, 
        GROUP_CONCAT(DISTINCT ubr.buyer_code) as buyer_codes,
        CONCAT(u.first_name,' ',u.last_name) AS user_name, 
        u.id as userId 
      FROM users as u 
      INNER JOIN roles as r ON r.id = u.role 
      INNER JOIN user_supplier as usr ON usr.userId = u.id 
      INNER JOIN supplier_masters as sm ON sm.supplier_code = usr.supplier_code 
      LEFT JOIN user_stores as ust ON ust.userId = u.id
      LEFT JOIN user_departments as ud ON ud.userId = u.id       
      LEFT JOIN user_buyers as ubr ON ubr.userId = u.id         
      WHERE u.id = :userId`;
      const data = await db.sequelize.query(query, {
        type: db.sequelize.QueryTypes.SELECT,
        replacements: {
          userId: user.id,
        },
        ...(transaction && { transaction })
      });
      return data[0];
    }
    if (user.role === 4) {
      // return { role: 'department' }
      // Department
      let query = `
        SELECT 
          r.id as roleId, 
          r.role, 
          GROUP_CONCAT(DISTINCT ud.department_code) as department_codes, 
          GROUP_CONCAT(DISTINCT ust.store_code) as store_codes, 
          GROUP_CONCAT(DISTINCT usr.supplier_code) as supplier_codes, 
          GROUP_CONCAT(DISTINCT ubr.buyer_code) as buyer_codes,
          CONCAT(u.first_name,' ',u.last_name) AS user_name, 
          u.id as userId 
        FROM users as u 
        INNER JOIN roles as r ON r.id = u.role 
        INNER JOIN user_departments as ud ON ud.userId = u.id 
        INNER JOIN product_level_master as plm ON plm.code1 = ud.department_code 
        LEFT JOIN user_supplier as usr ON usr.userId = u.id         
        LEFT JOIN user_stores as ust ON ust.userId = u.id 
        LEFT JOIN user_buyers as ubr ON ubr.userId = u.id     
        WHERE u.id = :userId`;

      const data = await db.sequelize.query(query, {
        type: db.sequelize.QueryTypes.SELECT,
        replacements: {
          userId: user.id,
        },
        ...(transaction && { transaction })
      });
      return data[0];
    }
    if (user.role === 5) {
      // return { role: 'buyer' };
      // Buyer
      let query = `
      SELECT 
        r.id as roleId, 
        r.role, 
        GROUP_CONCAT(DISTINCT ubr.buyer_code) as buyer_codes, 
        GROUP_CONCAT(DISTINCT ust.store_code) as store_codes, 
        GROUP_CONCAT(DISTINCT usr.supplier_code) as supplier_codes, 
        GROUP_CONCAT(DISTINCT ud.department_code) as department_codes, 
        CONCAT(u.first_name,' ',u.last_name) AS user_name, 
        u.id as userId 
      FROM users as u 
      INNER JOIN roles as r ON r.id = u.role 
      INNER JOIN user_buyers as ubr ON ubr.userId = u.id 
      INNER JOIN buyer as byr ON byr.code = ubr.buyer_code
      LEFT JOIN user_supplier as usr ON usr.userId = u.id 
      LEFT JOIN user_stores as ust ON ust.userId = u.id  
      LEFT JOIN user_departments as ud ON ud.userId = u.id
      WHERE u.id = :userId`;
      const data = await db.sequelize.query(query, {
        type: db.sequelize.QueryTypes.SELECT,
        replacements: {
          userId: user.id,
        },
        ...(transaction && { transaction })
      });
      return data[0];
    } else {
      return null;
    }
  } catch (error) {
    throw error;
  }
}

type poTrackingStatus = 'created' | 'confirmed' | 'scheduled_created' | 'scheduled_approved' | 'invoiced' | 'asn' | 'delivered' | 'payment';

export const addPoTracking = async (poNumber: any, status: poTrackingStatus, transaction?: any) => {
  await PoTracking.upsert(
    { poNumber, status, createdAt: new Date() },
    { ...(transaction && { transaction }) }
  );
}
export const addPoTrackingBulk = async (poNumbers: any[], status: poTrackingStatus, transaction?: any) => {
  const poTrackingData = poNumbers.map(poNumber => ({ poNumber, status }));
  await PoTracking.bulkCreate(poTrackingData, { ...(transaction && { transaction }) });
};

export default {
  userFilters2,
  getRoleWiseData,
  getUserRole,
};
