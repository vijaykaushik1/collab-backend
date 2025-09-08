module.exports = {
  development: {
    dialect: "mysql",
    database: process.env.MYSQL_DB_NAME || "app_dev",
    username: process.env.MYSQL_DB_USERNAME || "root",
    password: process.env.MYSQL_DB_PASSWORD || "",
    host: process.env.MYSQL_DB_HOST || "localhost",
    port: parseInt(process.env.MYSQL_DB_PORT || "3306"),
  },
  test: {
    dialect: "mysql",
    database: process.env.MYSQL_DB_NAME || "app_dev",
    username: process.env.MYSQL_DB_USERNAME || "root",
    password: process.env.MYSQL_DB_PASSWORD || "",
    host: process.env.MYSQL_DB_HOST || "localhost",
    port: parseInt(process.env.MYSQL_DB_PORT || "3306"),
  },
  production: {
    dialect: "mysql",
    database: process.env.MYSQL_DB_PROD_NAME,
    username: process.env.MYSQL_DB_PROD_USERNAME,
    password: process.env.MYSQL_DB_PROD_PASSWORD,
    host: process.env.MYSQL_DB_PROD_HOST,
    port: parseInt(process.env.MYSQL_DB_PORT || "3306"),
  },
};
