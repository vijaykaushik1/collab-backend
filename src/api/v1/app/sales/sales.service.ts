import db from "../../../../db";
import { redisClient } from "../../../../config/redis.con";

function makeCacheKey(viewMode: string, fromDate: string, toDate: string) {
  return `sales_insights:${viewMode}:${fromDate}:${toDate}`;
}

export const weeklySalesInsights = async (
  tableName: string,
  fromDate: any,
  toDate: any
): Promise<any> => {
  try {
    const cacheKey = makeCacheKey(tableName, fromDate as string, toDate as string);

     // Try cache first
    const cached = await redisClient.get(cacheKey);
    if (cached) {
      console.log('Cache hit:', cacheKey);
      return JSON.parse(cached);
    }
    const data = await db.sequelize.query(
      `
      SELECT 
        product_level1 AS department,
        product_level2 AS sub_department,
         product_level3 AS class,
          product_level4 AS sub_class,
        WEEK(period_start_date, 3) AS week,
         month(period_start_date) AS month,
        YEAR(period_start_date) AS year,
        SUM(total_sale_qty) AS net_sales_units,
        SUM(total_sale_net_val) AS net_sales
      FROM ${tableName}
      WHERE period_start_date BETWEEN :fromDate AND :toDate
      GROUP BY department, sub_department,class,sub_class, year, month, week
      ORDER BY department, sub_department,class,sub_class, year, month, week
    `,
      {
        replacements: { fromDate, toDate },
        type: db.Sequelize.QueryTypes.SELECT,
      }
    );

    await redisClient.set(cacheKey, JSON.stringify(data), 'EX', 600);


    return data;
  } catch (error) {
    console.error(error);
    throw error;
  }
};
