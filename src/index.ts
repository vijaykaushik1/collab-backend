import dotenv from "dotenv";
import express, { Request, Response } from "express";
import cors from "cors";
import compression from "compression";
import helmet from "helmet";
import xss from "xss-clean";
import cookieParser from "cookie-parser";
import bodyParser from "body-parser";
//custom
import joiErrorHandler from "./middlewares/joiErrorHandler";
import * as errorHandler from "./middlewares/apiErrorHandler";
import apiV1Router from "./api/v1/index.route";

import db from "./db";
import { initModels } from "./db/models";
import authenticate from "./middlewares/authenticate";
import cron from "node-cron";
import { processFolderWithCron } from './api/v1/app/upload/upload.controller';
import logger from './logging/log';
import config from './config/global.constants';
const { S3_EVENT_INDEX_PREFIX, DAILY_EXTRACT_S3_FOLDER } = config;
import { sendScheduleCancelEmail } from './api/v1/app/schedule/schedule.service';
// import { updatePaymentStatus, updateDeliveredPo, RejectDeliverySchedule } from './api/v1/app/cron/cronJob.service';

dotenv.config();

const app = express();
const port =
  process.env.NODE_ENV === "production"
    ? process.env.PORT_PROD
    : process.env.PORT || 4001;

// parse body request

app.use(express.json());

// parse urlencoded request
app.use(express.urlencoded({ extended: true }));
app.use(bodyParser.json());

app.use('/static/images', express.static('./src/views/images'));

/**
 * CORS configuration
 */
app.use(
  cors({
    origin: process.env.CLIENT_URL || "*", // allow CORS
    methods: "GET,HEAD,PUT,PATCH,POST,DELETE",
    credentials: true, // allow session cookie from browser to pass through
  })
);

// set security HTTP headers
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false, // set this false to prevent bug in new browser
  })
);

// sanitize
app.use(xss());

// use GZIP compression
app.use(compression());

// parse cookie
app.use(cookieParser());

/**
 * authenticate
 */
app.use(authenticate);

app.get('/', (req: Request, res: Response) => {
  return res.status(200).json({
    status: 'success',
    message: 'Healthy check completed successfully',
  });
});

/**
 * Routes definitions
 */
app.use(`/api/v1/`, apiV1Router);

// Joi Error Handler
app.use(joiErrorHandler);
// Error Handler
app.use(errorHandler.notFoundErrorHandler);
// all others
app.use(errorHandler.errorHandler);

//db init
initModels(db.sequelize);

/**
 * Cron Job: Runs daily at 5:45 AM PHT (Asia/Manila)
 */
cron.schedule("45 5 * * *", async () => {
  // cron.schedule("14 12 * * *", async () => {
  try {
    logger.info(`ℹ️ Cron job started.`, { cronJobExecutionTime: new Date() }, S3_EVENT_INDEX_PREFIX)
    await processFolderWithCron(process.env.AWS_S3_BUCKET_NAME, DAILY_EXTRACT_S3_FOLDER);
    logger.info(`✅ Cron job Daily Integration completed successfully.`, { cronJobExecutionTime: new Date() }, S3_EVENT_INDEX_PREFIX);
  } catch (error) {
    logger.error(`❌ Error in cron job:`, { cronJobExecutionTime: new Date(), error }, S3_EVENT_INDEX_PREFIX)
  }
}, {
  scheduled: true,
  timezone: "Asia/Manila" // Ensures it runs at 5:45 AM PHT
  // timezone: "Asia/Kolkata"
});

cron.schedule('0 * * * *', async () => { /** It will run every hour */
  sendScheduleCancelEmail();
  console.log('Running task every hour:', new Date().toLocaleTimeString());
});


// start server
app.listen(port, () => {
  console.log(`App is listening on port ${port}`);
});
