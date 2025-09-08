import db from "../../../../db";
import HelperQuery from "../../../../utils/HelperQuery";
import { User, UserLock, StoreMaster } from "../../../../db/models";
export const getFilterDataService = async (user: any) => {
    const userData = await HelperQuery.getRoleWiseData(user, db);
    let storeCodes = userData?.store_codes?.split(",") || [];
    const storeQuery = `
        SELECT store_code, store_description 
        FROM store_masters
        WHERE 1=1 ${storeCodes.length ? ` AND store_code IN (${storeCodes.map((code: string) => `'${code}'`).join(", ")})` : ``} 
    `;
    const vendorQuery = `
        SELECT supplier_code, supplier_company_name 
        FROM supplier_masters
        WHERE 1=1 ${userData?.supplier_codes ? ` AND supplier_code IN (${userData.supplier_codes})` : ``} 
    `;

    const [stores, vendors] = await Promise.all([
        db.sequelize.query(storeQuery, { type: db.sequelize.QueryTypes.SELECT }),
        db.sequelize.query(vendorQuery, { type: db.sequelize.QueryTypes.SELECT })
    ]);

    // Transform the output to the desired format
    const formattedStores = stores.map((store: any) => ({
        [store.store_code]: store.store_description,
    }));

    const formattedVendors = vendors.map((vendor: any) => ({
        [vendor.supplier_code]: vendor.supplier_company_name,
    }));

    return { stores: formattedStores, vendors: formattedVendors };
};

export const getAllRolesListService = async () => {
    // const userData = await HelperQuery.getRoleWiseData(user, db);

    const storeQuery = `
        SELECT store_code, store_description 
        FROM store_masters        
    `;
    const vendorQuery = `
        SELECT supplier_code, supplier_company_name 
        FROM supplier_masters
    `;
    const buyerQuery = `SELECT code, description FROM buyer`;
    const departmentQuery = `SELECT plg.code1 as department_code, plg.description1 as name FROM product_level_master as plg GROUP BY plg.code1, plg.description1`;

    const [stores, vendors, buyers, departments] = await Promise.all([
        db.sequelize.query(storeQuery, { type: db.sequelize.QueryTypes.SELECT }),
        db.sequelize.query(vendorQuery, { type: db.sequelize.QueryTypes.SELECT }),
        db.sequelize.query(buyerQuery, { type: db.sequelize.QueryTypes.SELECT }),
        db.sequelize.query(departmentQuery, { type: db.sequelize.QueryTypes.SELECT }),
    ]);

    // Transform the output to the desired format
    const formattedStores = stores.map((store: any) => ({
        [store.store_code]: store.store_description,
    }));

    const formattedVendors = vendors.map((vendor: any) => ({
        [vendor.supplier_code]: vendor.supplier_company_name,
    }));

    const formattedBuyers = buyers.map((buyer: any) => ({
        [buyer.code]: buyer.description,
    }));

    const formattedDepartments = departments.map((department: any) => ({
        [department.department_code]: department.name,
    }));

    return { stores: formattedStores, vendors: formattedVendors, buyers: formattedBuyers, departments: formattedDepartments };
};

export const getUserDetailsByIdService = async (id: number) => {
    try {
        const userData: any = await User.findOne({ where: { id }, attributes: { exclude: ['password'] } });
        if (!userData) {
            return { code: 0, message: 'User not found.' };
        }
        const user = userData?.toJSON();
        const userLock = await UserLock.findOne({ where: { username: user.username }, attributes: ['tillLocked'] });
        user.isLocked = !!(userLock && userLock.tillLocked);
        const roleQuery = 'SELECT * FROM roles AS r WHERE r.id = ?';
        const userStoresQuery = 'SELECT sm.store_code, sm.store_description as store_name FROM user_stores AS us JOIN store_masters AS sm ON us.store_code = sm.store_code WHERE us.userId = ?';
        const userSuppliersQuery = 'SELECT sm.supplier_code, sm.supplier_company_name as supplier_name FROM user_supplier AS us JOIN supplier_masters AS sm ON us.supplier_code = sm.supplier_code WHERE us.userId = ?';
        const userDepartmentsQuery = 'SELECT plm.code2 AS department_code, plm.description2 as department_name FROM user_departments AS ud JOIN product_level_master AS plm ON ud.department_code = plm.code2 WHERE ud.userId = ? GROUP BY plm.code2, plm.description2';
        const userBuyersQuery = 'SELECT b.code AS buyer_code, b.description as buyer_name FROM user_buyers AS ub JOIN buyer AS b ON ub.buyer_code = b.code WHERE ub.userId = ?';

        const [role, userStores, userSuppliers, userDepartments, userBuyers] = await Promise.all([
            db.sequelize.query(roleQuery, { replacements: [user.role], type: db.Sequelize.QueryTypes.SELECT }),
            db.sequelize.query(userStoresQuery, { replacements: [id], type: db.Sequelize.QueryTypes.SELECT }),
            db.sequelize.query(userSuppliersQuery, { replacements: [id], type: db.Sequelize.QueryTypes.SELECT }),
            db.sequelize.query(userDepartmentsQuery, { replacements: [id], type: db.Sequelize.QueryTypes.SELECT }),
            db.sequelize.query(userBuyersQuery, { replacements: [id], type: db.Sequelize.QueryTypes.SELECT })
        ]);

        const userDetails = {
            ...user,
            roleData: role?.[0],
            userStores,
            userSuppliers,
            userDepartments,
            userBuyers
        };

        return { code: 1, message: 'User details fetched successfully.', data: userDetails };
    } catch (error) {
        throw error;
    }
};

export const generateInsights = async (interval: 'daily' | 'weekly' | 'monthly') => {
    // change interval_type to numeric.
    let query: string = '';

    if (interval === 'daily') {
        query = `
        INSERT INTO sales_header_insights (
          store_code, interval_type, period_start, period_end,
          sale_tot_qty, sale_net_val, sale_recd_val, item_pack_count
        )
        SELECT 
          store_code,
          'daily',
          CURDATE() - INTERVAL 1 DAY,
          CURDATE() - INTERVAL 1 DAY,
          SUM(sale_tot_qty),
          SUM(sale_net_val),
          SUM(sale_recd_val),
          SUM(item_pack_count)
        FROM sale_header
        WHERE sale_trans_date = CURDATE() - INTERVAL 1 DAY
        GROUP BY store_code
        ON DUPLICATE KEY UPDATE
          sale_tot_qty = VALUES(sale_tot_qty),
          sale_net_val = VALUES(sale_net_val),
          sale_recd_val = VALUES(sale_recd_val),
          item_pack_count = VALUES(item_pack_count),
          updated_at = CURRENT_TIMESTAMP;
      `;
    } else if (interval === 'weekly') {
        query = `
        INSERT INTO sales_header_insights (
          store_code, interval_type, period_start, period_end,
          sale_tot_qty, sale_net_val, sale_recd_val, item_pack_count
        )
        SELECT 
          store_code,
          'weekly',
          DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) + 7 DAY),
          DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) + 1 DAY),
          SUM(sale_tot_qty),
          SUM(sale_net_val),
          SUM(sale_recd_val),
          SUM(item_pack_count)
        FROM sale_header
        WHERE sale_trans_date BETWEEN
          DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) + 7 DAY) AND
          DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) + 1 DAY)
        GROUP BY store_code
        ON DUPLICATE KEY UPDATE
          sale_tot_qty = VALUES(sale_tot_qty),
          sale_net_val = VALUES(sale_net_val),
          sale_recd_val = VALUES(sale_recd_val),
          item_pack_count = VALUES(item_pack_count),
          updated_at = CURRENT_TIMESTAMP;
      `;
    } else if (interval === 'monthly') {
        query = `
        INSERT INTO sales_header_insights (
          store_code, interval_type, period_start, period_end,
          sale_tot_qty, sale_net_val, sale_recd_val, item_pack_count
        )
        SELECT 
          store_code,
          'monthly',
          DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH), '%Y-%m-01'),
          LAST_DAY(DATE_SUB(CURDATE(), INTERVAL 1 MONTH)),
          SUM(sale_tot_qty),
          SUM(sale_net_val),
          SUM(sale_recd_val),
          SUM(item_pack_count)
        FROM sale_header
        WHERE sale_trans_date BETWEEN
          DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 1 MONTH), '%Y-%m-01') AND
          LAST_DAY(DATE_SUB(CURDATE(), INTERVAL 1 MONTH))
        GROUP BY store_code
        ON DUPLICATE KEY UPDATE
          sale_tot_qty = VALUES(sale_tot_qty),
          sale_net_val = VALUES(sale_net_val),
          sale_recd_val = VALUES(sale_recd_val),
          item_pack_count = VALUES(item_pack_count),
          updated_at = CURRENT_TIMESTAMP;
      `;
    }
}