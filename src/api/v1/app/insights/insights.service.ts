import { clickhouse } from "../../../../config/clickhouse.config";
import moment from "moment";
import config from './../../../../config/global.constants';
const { ROLES } = config;
export const getDailySalesInsightsService: any = async (req: any) => {
    const {
        supplierCode,
        productCode,
        storeCode,
        startDate,
        endDate,
        prodLevel1Code,
        prodLevel2Code,
        prodLevel3Code,
        prodLevel4Code,
    } = req.query;

    const selectedTable: string = "sales_line_daily_agg";

    // Handle default date logic for daily data
    let finalStartDate: Date = startDate;
    let finalEndDate: Date = endDate;

    if (!startDate && !endDate) {
        // Get current date in YYYY-MM-DD format
        const today: Date = new Date();
        const currentYear: number = today.getFullYear();
        const lastYear: number = currentYear - 1;
        const monthDay: string = today.toISOString().substring(5, 10); // MM-DD format

        // Set date range to include current day and same day last year
        finalStartDate = new Date(`${lastYear}-${monthDay}`);
        finalEndDate = new Date(`${currentYear}-${monthDay}`);
    }

    // Build dynamic WHERE conditions
    let whereConditions = [];
    let queryParams: any = {
        params: {},
        // format: 'JSON',
        raw: false,
    };

    // Required filters
    if (supplierCode) {
        whereConditions.push("supplier_code = {supplierCode:String}");
        queryParams.params.supplierCode = supplierCode;
    }

    if (productCode) {
        whereConditions.push("product_code = {productCode:String}");
        queryParams.params.productCode = productCode;
    }

    if (storeCode) {
        whereConditions.push("store_code = {storeCode:String}");
        queryParams.params.storeCode = storeCode;
    }

    // Date filters with special logic for default requests
    if (finalStartDate) {
        if (!startDate && !endDate) {
            // For default request, get current day and same day last year
            const today = moment().startOf("day");
            const currentYear = today.year();
            const lastYear = currentYear - 1;
            const monthDay = today.format("MM-DD"); // MM-DD format

            whereConditions.push(
                "(agg_date = {currentDate:String} OR agg_date = {lastYearDate:String})"
            );
            queryParams.params.currentDate = `${currentYear}-${monthDay}`;
            queryParams.params.lastYearDate = `${lastYear}-${monthDay}`;
        } else {
            whereConditions.push("agg_date >= {startDate:Date}");
            queryParams.params.startDate = finalStartDate;
        }
    }

    if (finalEndDate && (startDate || endDate)) {
        // Only add end date filter if explicit dates were provided
        whereConditions.push("agg_date <= {endDate:Date}");
        queryParams.params.endDate = finalEndDate;
    }

    // Product level filters
    if (prodLevel1Code) {
        whereConditions.push("prod_level1_code = {prodLevel1Code:String}");
        queryParams.params.prodLevel1Code = prodLevel1Code;
    }

    if (prodLevel1Code && prodLevel2Code) {
        whereConditions.push("prod_level1_code = {prodLevel1Code:String}");
        queryParams.params.prodLevel1Code = prodLevel1Code;

        whereConditions.push("prod_level2_code = {prodLevel2Code:String}");
        queryParams.params.prodLevel2Code = prodLevel2Code;
    }

    if (prodLevel1Code && prodLevel2Code && prodLevel3Code) {
        whereConditions.push("prod_level1_code = {prodLevel1Code:String}");
        queryParams.params.prodLevel1Code = prodLevel1Code;

        whereConditions.push("prod_level2_code = {prodLevel2Code:String}");
        queryParams.params.prodLevel2Code = prodLevel2Code;

        whereConditions.push("prod_level3_code = {prodLevel3Code:String}");
        queryParams.params.prodLevel3Code = prodLevel3Code;
    }

    if (prodLevel1Code && prodLevel2Code && prodLevel3Code && prodLevel4Code) {
        whereConditions.push("prod_level1_code = {prodLevel1Code:String}");
        queryParams.params.prodLevel1Code = prodLevel1Code;

        whereConditions.push("prod_level2_code = {prodLevel2Code:String}");
        queryParams.params.prodLevel2Code = prodLevel2Code;

        whereConditions.push("prod_level3_code = {prodLevel3Code:String}");
        queryParams.params.prodLevel3Code = prodLevel3Code;

        whereConditions.push("prod_level4_code = {prodLevel4Code:String}");
        queryParams.params.prodLevel4Code = prodLevel4Code;
    }

    const whereClause =
        whereConditions.length > 0 ? `WHERE ${whereConditions.join(" AND ")}` : "";

    // Dynamic grouping: default by prod_level1; if both level1 and level2 codes passed, group by both
    const groupByFields: string[] = [];
    // Default to prod_level1
    if (!prodLevel1Code) {
        groupByFields.push("prod_level1_code");
    }
    // when drill downed on first level
    if (prodLevel1Code) {
        groupByFields.push("prod_level2_code");
    }
    // when drill downed on second level
    if (prodLevel1Code && prodLevel2Code) {
        groupByFields.push("prod_level3_code");
    }
    // when drill downed on third level
    if (prodLevel1Code && prodLevel2Code && prodLevel3Code) {
        groupByFields.push("prod_level4_code");
    }

    // If default daily (two dates: today and same day last year), split results by year label
    const isDefaultDailyDualDates = !startDate && !endDate && !!finalStartDate;
    const yearComparisonExpr =
        "if(toYear(agg_date) = toYear(now()), 'Current Year', 'Previous Year')";
    const selectDimensionExprs: string[] = [...groupByFields];
    const groupByExprs: string[] = [...groupByFields];
    if (isDefaultDailyDualDates) {
        selectDimensionExprs.push(`${yearComparisonExpr} AS year_comparison`);
        groupByExprs.push(yearComparisonExpr);
    }
    const selectDimensions = selectDimensionExprs.join(",\n            ");
    const query: string = `
        SELECT 
            ${selectDimensions},
            SUM(total_qty) AS total_qty,
            SUM(total_net_value) AS total_net_value,
            SUM(total_extended_price) AS total_extended_price,
            SUM(total_vat_value) AS total_vat_value,
            SUM(total_discount_value) AS total_discount_value,
            SUM(total_cost_value) AS total_cost_value,
            SUM(transaction_count) AS transaction_count,
            SUM(line_count) AS line_count
        FROM ${selectedTable}
        ${whereClause}
    GROUP BY ${groupByExprs.join(", ")}
        ORDER BY total_net_value DESC
    `;

    const cursor: any = clickhouse.query(query, queryParams);
    const data: any = await cursor.toPromise();
    if (data && data.length > 0) {
        return { code: 1, message: "Data fetched successfully", data: data };
    } else {
        return { code: 2, message: "No data found", data: [] };
    }
};

export const getWeeklySalesInsightsService: any = async (req: any) => {
    const {
        supplierCode,
        productCode,
        storeCode,
        startDate, // YYYY-MM-DD, will be applied to week_start_date
        endDate, // YYYY-MM-DD, will be applied to week_end_date
        prodLevel1Code,
        prodLevel2Code,
        prodLevel3Code,
        prodLevel4Code,
        aggYear, // optional numeric year filter
        aggWeek, // optional numeric week filter (1-53)
    } = req.query;

    const selectedTable: string = "sales_line_weekly_agg";

    // Build dynamic WHERE conditions
    const whereConditions: string[] = [];
    const queryParams: any = {
        params: {},
        raw: false,
    };

    if (supplierCode) {
        whereConditions.push("supplier_code = {supplierCode:String}");
        queryParams.params.supplierCode = supplierCode;
    }

    if (productCode) {
        whereConditions.push("product_code = {productCode:String}");
        queryParams.params.productCode = productCode;
    }

    if (storeCode) {
        whereConditions.push("store_code = {storeCode:String}");
        queryParams.params.storeCode = storeCode;
    }

    // Product hierarchy filters (cascading)
    if (prodLevel1Code) {
        whereConditions.push("prod_level1_code = {prodLevel1Code:String}");
        queryParams.params.prodLevel1Code = prodLevel1Code;
    }
    if (prodLevel1Code && prodLevel2Code) {
        whereConditions.push("prod_level2_code = {prodLevel2Code:String}");
        queryParams.params.prodLevel2Code = prodLevel2Code;
    }
    if (prodLevel1Code && prodLevel2Code && prodLevel3Code) {
        whereConditions.push("prod_level3_code = {prodLevel3Code:String}");
        queryParams.params.prodLevel3Code = prodLevel3Code;
    }
    if (prodLevel1Code && prodLevel2Code && prodLevel3Code && prodLevel4Code) {
        whereConditions.push("prod_level4_code = {prodLevel4Code:String}");
        queryParams.params.prodLevel4Code = prodLevel4Code;
    }

    // Year / week filters
    if (aggYear) {
        whereConditions.push("agg_year = {aggYear:Int32}");
        queryParams.params.aggYear = Number(aggYear);
    }
    if (aggWeek) {
        whereConditions.push("agg_week = {aggWeek:Int32}");
        queryParams.params.aggWeek = Number(aggWeek);
    }

    // Date range mapped to week boundaries
    if (startDate) {
        whereConditions.push("week_start_date >= {startDate:Date}");
        queryParams.params.startDate = new Date(startDate);
    }
    if (endDate) {
        whereConditions.push("week_end_date <= {endDate:Date}");
        queryParams.params.endDate = new Date(endDate);
    }

    const whereClause =
        whereConditions.length > 0 ? `WHERE ${whereConditions.join(" AND ")}` : "";

    const selectColumns = `
       agg_year,
       agg_week,
       week_start_date,
       week_end_date,
       store_code,
       store_description,
       store_short_description,
       geo_level1_code,
       geo_level1_desc,
       geo_level2_code,
       geo_level2_desc,
       geo_level3_code,
       geo_level3_desc,
       geo_level4_code,
       geo_level4_desc,
       geo_level5_code,
       geo_level5_desc,
       product_code,
       product_short_desc,
       product_full_desc,
       prod_level1_code,
       prod_level1_desc,
       prod_level2_code,
       prod_level2_desc,
       prod_level3_code,
       prod_level3_desc,
       prod_level4_code,
       prod_level4_desc,
       supplier_code,
       supplier_company_name,
       product_brand_value,
       total_qty,
       total_net_value,
       total_extended_price,
       total_vat_value,
       total_discount_value,
       total_cost_value,
       transaction_count,
       line_count,
       created_at,
       updated_at`;

    const query: string = `
        SELECT ${selectColumns}
        FROM "default".${selectedTable}
        ${whereClause}
        ORDER BY agg_year DESC, agg_week DESC, total_net_value DESC
    `;

    const cursor: any = clickhouse.query(query, queryParams);
    const data: any = await cursor.toPromise();

    if (data && data.length > 0) {
        return { code: 1, message: "Data fetched successfully", data };
    } else {
        return { code: 2, message: "No data found", data: [] };
    }
};

export const getStoreInsightsService = async (
    roleConfig: any,
    queryParams: any,
    limit: number,
    offset: number
) => {
    const { store_codes, supplier_codes, department_codes, buyer_codes } = roleConfig;

    const { sort, order, periodType, storeCodes, supplierCodes, from, to, departments, classes, subClasses, search } = queryParams;

    const { fromDate, toDate, fromDateLY, toDateLY } = getDateRange(periodType, from, to);

    const chQueryParams: any = { params: { limit, offset } };

    const columnMappings: { [key: string]: string } = {
        sector_code: "toInt32(sl.geo_level3_code)",
        sector_description: "sl.geo_level3_desc",
        store_code: "toInt32(sl.store_code)",
        store_description: "sl.store_description",
        net_sale_value: "net_sale_value",
        net_sale_value_ly: "net_sale_value_ly",
        net_sale_unit: "net_sale_unit",
        net_sale_unit_ly: "net_sale_unit_ly",
        net_sale_value_growth_pct: "net_sale_value_growth_pct",
        net_sale_unit_growth_pct: "net_sale_unit_growth_pct"
    };

    const orderColumn = columnMappings[sort] || columnMappings["store_code"];
    const orderDirection = order?.toUpperCase() === "DESC" ? "DESC" : "ASC";

    let where = `WHERE 1=1`;
    if (search && search.trim() !== '') {
        where += `
        AND (
            sl.geo_level3_code LIKE {search:String}
            OR sl.geo_level3_desc LIKE {search:String}
            OR sl.store_code LIKE {search:String}
            OR sl.store_description LIKE {search:String}
        )
    `;
        chQueryParams.params.search = `%${search || ''}%`;
    }

    if (storeCodes?.length) {
        where += ` AND sl.store_code IN ({storeCodes:Array(String)})`;
        chQueryParams.params.storeCodes = storeCodes;
    }
    if (supplierCodes?.length) {
        where += ` AND sl.supplier_code IN ({supplierCodes:Array(String)})`;
        chQueryParams.params.supplierCodes = supplierCodes;
    }
    if (supplier_codes) {
        const suppliers = supplier_codes.split(",").map((s: string) => s.trim());
        where += ` AND sl.supplier_code IN ({supplier_codes:Array(String)})`;
        chQueryParams.params.supplier_codes = suppliers;
    }
    if (store_codes) {
        const stores = store_codes.split(",").map((s: string) => s.trim());
        where += ` AND sl.store_code IN ({store_codes:Array(String)})`;
        chQueryParams.params.store_codes = stores;
    }
    if (department_codes) {
        const departments = department_codes.split(",").map((s: string) => s.trim());
        where += ` AND sl.prod_level1_code IN ({department_codes:Array(String)})`;
        chQueryParams.params.department_codes = departments;
    }
    if (departments?.length) {
        where += ` AND sl.prod_level1_code IN ({departments:Array(String)})`;
        chQueryParams.params.departments = departments;
    }
    if (classes?.length) {
        where += ` AND sl.prod_level2_code IN ({classes:Array(String)})`;
        chQueryParams.params.classes = classes;
    }
    if (subClasses?.length) {
        where += ` AND sl.prod_level3_code IN ({subClasses:Array(String)})`;
        chQueryParams.params.subClasses = subClasses;
    }
    const query = `
        SELECT 
            sl.geo_level3_code as sector_code,
            sl.geo_level3_desc as sector_description,
            sl.store_code, 
            sl.store_description, 
            SUM(CASE WHEN toDate(sl.sale_trans_date) BETWEEN toDate('${fromDate}') AND toDate('${toDate}') 
                     THEN sl.sale_net_val ELSE 0 END) AS net_sale_value,
            SUM(CASE WHEN toDate(sl.sale_trans_date) BETWEEN toDate('${fromDateLY}') AND toDate('${toDateLY}') 
                     THEN sl.sale_net_val ELSE 0 END) AS net_sale_value_ly,
            SUM(CASE WHEN toDate(sl.sale_trans_date) BETWEEN toDate('${fromDate}') AND toDate('${toDate}') 
             THEN sl.sale_tot_qty ELSE 0 END) AS net_sale_unit,
            SUM(CASE WHEN toDate(sl.sale_trans_date) BETWEEN toDate('${fromDateLY}') AND toDate('${toDateLY}') 
             THEN sl.sale_tot_qty ELSE 0 END) AS net_sale_unit_ly,
                   -- growth percentages
            (CASE WHEN SUM(CASE WHEN toDate(sl.sale_trans_date) BETWEEN toDate('${fromDateLY}') AND toDate('${toDateLY}') 
                                THEN sl.sale_net_val ELSE 0 END) = 0
                  THEN NULL
                  ELSE (
                      (SUM(CASE WHEN toDate(sl.sale_trans_date) BETWEEN toDate('${fromDate}') AND toDate('${toDate}') 
                                THEN sl.sale_net_val ELSE 0 END)
                      -
                      SUM(CASE WHEN toDate(sl.sale_trans_date) BETWEEN toDate('${fromDateLY}') AND toDate('${toDateLY}') 
                                THEN sl.sale_net_val ELSE 0 END))
                      /
                      SUM(CASE WHEN toDate(sl.sale_trans_date) BETWEEN toDate('${fromDateLY}') AND toDate('${toDateLY}') 
                                THEN sl.sale_net_val ELSE 0 END) * 100
                  )
             END) AS net_sale_value_growth_pct,

            (CASE WHEN SUM(CASE WHEN toDate(sl.sale_trans_date) BETWEEN toDate('${fromDateLY}') AND toDate('${toDateLY}') 
                                THEN sl.sale_tot_qty ELSE 0 END) = 0
                  THEN NULL
                  ELSE (
                      (SUM(CASE WHEN toDate(sl.sale_trans_date) BETWEEN toDate('${fromDate}') AND toDate('${toDate}') 
                                THEN sl.sale_tot_qty ELSE 0 END)
                      -
                      SUM(CASE WHEN toDate(sl.sale_trans_date) BETWEEN toDate('${fromDateLY}') AND toDate('${toDateLY}') 
                                THEN sl.sale_tot_qty ELSE 0 END))
                      /
                      SUM(CASE WHEN toDate(sl.sale_trans_date) BETWEEN toDate('${fromDateLY}') AND toDate('${toDateLY}') 
                                THEN sl.sale_tot_qty ELSE 0 END) * 100
                  )
             END) AS net_sale_unit_growth_pct
        FROM "default".sales_line AS sl
        ${where}
        GROUP BY sl.geo_level3_code, sl.geo_level3_desc, sl.store_code, sl.store_description
        ORDER BY ${orderColumn} ${orderDirection}
        LIMIT {limit:Int32} OFFSET {offset:Int32}
    `;

    const cursor: any = clickhouse.query(query, chQueryParams);
    const data: any = await cursor.toPromise();

    if (data && data.length > 0) {
        return { code: 1, message: "Data fetched successfully", data };
    } else {
        return { code: 2, message: "No data found", data: [] };
    }
};


const getDateRange = (period: string, from: string, to?: string) => {
    let fromDate: string, toDate: string;

    switch (period) {
        case "daily": {
            fromDate = moment(from, "YYYY-MM-DD").format("YYYY-MM-DD");
            toDate = moment(to, "YYYY-MM-DD").format("YYYY-MM-DD");
            break;
        }
        case "weekly": {
            const [fromWeek, fromYear] = from.split("-").map(Number);
            const [toWeek, toYear] = to!.split("-").map(Number);

            const start = moment().year(fromYear).isoWeek(fromWeek).startOf("isoWeek");
            const end = moment().year(toYear).isoWeek(toWeek).endOf("isoWeek");

            fromDate = start.format("YYYY-MM-DD");
            toDate = end.format("YYYY-MM-DD");
            break;
        }
        case "monthly": {
            const [fromMonth, fromYear] = from.split("-").map(Number);
            const [toMonth, toYear] = to!.split("-").map(Number);

            const start = moment(`${fromYear}-${fromMonth}`, "YYYY-M").startOf("month");
            const end = moment(`${toYear}-${toMonth}`, "YYYY-M").endOf("month");

            fromDate = start.format("YYYY-MM-DD");
            toDate = end.format("YYYY-MM-DD");
            break;
        }
        case "quarterly": {
            const [fromQuarter, fromYear] = from.split("-").map(Number);
            const [toQuarter, toYear] = to!.split("-").map(Number);

            const start = moment().year(fromYear).quarter(fromQuarter).startOf("quarter");
            const end = moment().year(toYear).quarter(toQuarter).endOf("quarter");

            fromDate = start.format("YYYY-MM-DD");
            toDate = end.format("YYYY-MM-DD");
            break;
        }
        case "yearly": {
            const year = Number(from);
            const start = moment().year(year).startOf("year");
            const end = moment().year(year).endOf("year");

            fromDate = start.format("YYYY-MM-DD");
            toDate = end.format("YYYY-MM-DD");
            break;
        }
        default:
            throw new Error("Unsupported period");
    }

    // last year range
    const fromDateLY = moment(fromDate).subtract(1, "year").format("YYYY-MM-DD");
    const toDateLY = moment(toDate).subtract(1, "year").format("YYYY-MM-DD");

    return { fromDate, toDate, fromDateLY, toDateLY };
}

export const getFilterListService = async (req: any, roleConfig: any) => {
    const { departments, classes, subClasses, productTypes } = req.query;
    let { store_codes, supplier_codes, department_codes, buyer_codes } = roleConfig;

    store_codes = store_codes ? store_codes.map((s: string) => s) : [];
    supplier_codes = supplier_codes ? supplier_codes.map((s: string) => s) : [];
    department_codes = department_codes ? department_codes.map((s: string) => s) : [];
    buyer_codes = buyer_codes ? buyer_codes.map((s: string) => s) : [];

    let query = '';
    let queryParams: any = {};
    let filterType = '';
    let where = ' WHERE 1=1';
    where += department_codes.length ? ` AND plm.prod_level1_code IN ({department_codes:Array(String)})` : ``;

    queryParams.department_codes = department_codes;
    if (!departments) {

        query = `SELECT plm.prod_level1_code as code, plm.prod_level1_desc as description FROM sales_line as plm `;
        where += departments ? ` AND plm.prod_level1_code IN ({departments:Array(String)})` : ``;
        query += where;
        filterType = 'departments';
        queryParams.department = departments;

    } else if (departments && !classes) {

        let where = ' WHERE 1=1';
        query = `SELECT plm.prod_level2_code as code, plm.prod_level2_desc as description FROM sales_line as plm `;
        where += departments.length ? ` AND plm.prod_level1_code IN ({departments:Array(String)})` : ``;
        query += where;
        queryParams.departments = departments;
        filterType = 'classes';

    } else if (departments && classes && !subClasses) {

        query = `SELECT plm.prod_level3_code as code, plm.prod_level3_desc as description FROM sales_line as plm  `;
        where += ` AND plm.prod_level1_code IN ({departments:Array(String)}) AND plm.prod_level2_code IN ({classes:Array(String)})`
        query += where;
        queryParams.departments = departments;
        queryParams.classes = classes;
        filterType = 'subClasses';

    } else if (departments && classes && subClasses && !productTypes) {

        query = `SELECT plm.prod_level4_code as code, plm.prod_level4_desc as description FROM sales_line as plm `;
        where += ` AND plm.prod_level1_code IN ({departments:Array(String)}) AND plm.prod_level2_code IN ({classes:Array(String)}) AND plm.prod_level3_code IN ({subClasses:Array(String)})`;
        query += where;
        queryParams.departments = departments;
        queryParams.classes = classes;
        queryParams.subClasses = subClasses;
        filterType = 'productTypes';

    }

    if (supplier_codes?.length) {
        query += ` AND plm.supplier_code IN ({supplier_codes:Array(String)})`;
    }

    if (store_codes?.length) {
        query += ` AND plm.store_code IN ({store_codes:Array(String)})`;
    }

    query += ` GROUP BY ${filterType === 'departments' ? 'plm.prod_level1_code, plm.prod_level1_desc' : filterType === 'classes' ? 'plm.prod_level2_code, plm.prod_level2_desc' : filterType === 'subClasses' ? 'plm.prod_level3_code, plm.prod_level3_desc' : 'plm.prod_level4_code, plm.prod_level4_desc'}`;

    const cursor: any = clickhouse.query(query, { params: queryParams });
    const data: any = await cursor.toPromise();

    return { filterType, data };
};