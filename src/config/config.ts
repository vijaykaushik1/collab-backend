import dotenv from "dotenv";
import config from "./global.constants";
const { USER_COOKIE_EXPIRY } = config;

dotenv.config();

const dbConfig = {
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
    password: process.env.MYSQL_DB_PASSWORD || "root",
    host: process.env.MYSQL_DB_HOST || "localhost",
    port: parseInt(process.env.MYSQL_DB_PORT || "3306"),
  },
  production: {
    dialect: "mysql",
    database: process.env.MYSQL_DB_PROD_NAME,
    username: process.env.MYSQL_DB_PROD_USERNAME,
    password: process.env.MYSQL_DB_PROD_PASSWORD,
    host: process.env.MYSQL_DB_PROD_HOST || "localhost",
    port: parseInt(process.env.MYSQL_DB_PORT || "3306"),
  },
};

const base: string = "/api/v1";

export const app = {
  env: {
    authSecret:
      process.env.TOKEN_SECRET_KEY ||
      (() => {
        throw new Error("TOKEN_SECRET_KEY environment variable is required");
      })(),
  },
  timers: {
    userCookieExpiry: USER_COOKIE_EXPIRY,
  },
  authorizationIgnorePath: [
    `${base}/auth/login`,
    `${base}/auth/register`,
    `${base}/auth/forgotPassword`,
    `${base}/auth/resetPassword`,
    `${base}/upload/po-s3-event-listener`,
  ],
};

export default dbConfig;
