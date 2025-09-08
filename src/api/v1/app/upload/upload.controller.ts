import { redisClient } from "../../../../config/redis.con";
import httpStatusCodes from "http-status-codes";
import apiResponse from "../../../../utils/apiResponse";
import { retrieveModuleConfig } from "./upload.service";
import { sendEmailWithCsv } from './../../../../utils/apiUtils';
import { s3EventQueue } from '../../services/s3.event';
import logger from '../../../../logging/log';
import config from '../../../../config/global.constants';
const { S3_EVENT_INDEX_PREFIX, FILE_INTEGRATION_PROCESSING_ORDER, FILE_INTEGRATION_EVENT_MAP, INTRA_DAY_FILES_INTEGRATION_PROCESSING_ORDER, DAILY_EXTRACT_S3_FOLDER, INTRA_DAY_S3_FOLDER, EWT_LOGS_FOLDER } = config;
import { ListObjectsV2Command } from "@aws-sdk/client-s3";
import * as path from "path";
import { InterfaceLog } from "../../../../db/models/index";
import retailer from './../../../../retailer/retailer-info.json';
import s3 from "../../../../config/s3.config";

export const getConfigList = async (
  req: Express.Request | any,
  res: Express.Response | any
) => {
  try {
    apiResponse.result(res, null, httpStatusCodes.OK, null);
  } catch (error) {
    apiResponse.error(res, 400, error || "Error found in config list");
  }
}

/**
 * Retrieves the list of files in the specified S3 folder.
 * @param bucketName - The name of the S3 bucket.
 * @param prefix - The folder prefix.
 * @returns The list of file keys in the folder.
 */
const listFilesInFolder = async (bucketName: string, prefix: string): Promise<string[]> => {
  try {
    let continuationToken: string | undefined = undefined;
    const allKeys: string[] = [];

    do {
      const listResponse = await s3.send(
        new ListObjectsV2Command({
          Bucket: bucketName,
          Prefix: prefix,
          ContinuationToken: continuationToken,
          MaxKeys: 1000, // AWS hard limit
        })
      );

      if (listResponse.Contents) {
        const keys = listResponse.Contents
          .map((item) => item.Key!)
          .filter((key) => key && !key.endsWith("/"));
        allKeys.push(...keys);
      }

      continuationToken = listResponse.NextContinuationToken;
    } while (continuationToken);

    return allKeys;
  } catch (error) {
    logger.error("Error listing S3 objects:", error);
    console.error("Error listing S3 objects:", error);
    throw error;
  }
};

// Normalize the file name by converting it to lowercase after splitting on underscores
const extractAndNormalizeFileName = (filePath: string | undefined): string => {
  if (!filePath) {
    throw new Error("Invalid file path");
  }
  const fileName = filePath.substring(filePath.lastIndexOf('/') + 1); // Extract the file name from the full path
  const baseFileName = fileName
    .split('_')
    .slice(0, -1)  // Take all parts except the last one
    .join('_')  // Join them back with underscores
    .toLowerCase();  // Convert it to lowercase for consistent comparison
  // console.log("🚀 ~ extractAndNormalizeFileName ~ baseFileName:", baseFileName)
  return baseFileName;
};


/**
 * Checks if all required files are present in the specified S3 folder.
 * @param bucketName - The name of the S3 bucket.
 * @param folderPrefix - The folder prefix.
 * @returns True if all required files are present, otherwise false.
 */
const checkRequiredFiles = async (bucketName: string, folderPrefix: string) => {
  const files = await listFilesInFolder(bucketName, decodeURIComponent(folderPrefix));
  const requiredProcessingOrder = folderPrefix === INTRA_DAY_S3_FOLDER
    ? INTRA_DAY_FILES_INTEGRATION_PROCESSING_ORDER
    : FILE_INTEGRATION_PROCESSING_ORDER;
  logger.info(`Required Processing Order`, { requiredProcessingOrder, folderPrefix }, S3_EVENT_INDEX_PREFIX);
  for (const requiredFile of requiredProcessingOrder) {
    if (files?.length) {
      // Check if there is at least one file in the list that matches the required file name
      const isFilePresent = files.filter((file: any) => extractAndNormalizeFileName(file) == requiredFile.toLowerCase());

      // If the file is missing, log it and return false
      if (!isFilePresent?.length) {
        logger.warning(`Missing required file: ${requiredFile}`, null, S3_EVENT_INDEX_PREFIX);
        console.log(`Missing required file: ${requiredFile}`);
        return false;
      }
    } else {
      logger.warning(`Missing required file: ${requiredFile}`, null, S3_EVENT_INDEX_PREFIX);
      return false;
    }
  }
  return files;
};

const acquireLock = async (redisKey: string, ttlSeconds: number) => {
  const result = await redisClient.set(redisKey, "true", "EX", ttlSeconds, "NX");
  return result === "OK"; // If successful, Redis returns "OK"
};

export const processFolderNotification = async (bucketName: string, folderPrefix: string) => {
  if (folderPrefix.endsWith("/")) {
    console.log("No file name present after folder prefix.");
    logger.warning("No file name present after folder prefix.", null, S3_EVENT_INDEX_PREFIX);
    return;
  }
  folderPrefix = path.dirname(folderPrefix) + "/";
  const redisKey = `active_interval:${folderPrefix}`;

  const lockAcquired = await acquireLock(redisKey, 30 * 60);
  if (!lockAcquired) {
    logger.warning(`An interval is already running for folder: ${folderPrefix}`, null, S3_EVENT_INDEX_PREFIX);
    console.log(`An interval is already running for folder: ${folderPrefix}`);
    return;
  }

  logger.info(`Processing folder notification for: ${folderPrefix}`, decodeURIComponent(folderPrefix), S3_EVENT_INDEX_PREFIX);
  console.log(`Processing folder notification for: ${folderPrefix}`);

  const startTime = Date.now();
  const fileProcessingInterval = setInterval(async () => {
    const elapsedTime = Date.now() - startTime;
    if (elapsedTime > 30 * 60 * 1000) { // 30 minutes
      logger.info(`Stopping file processing after 30 minutes for folder: ${folderPrefix}`, null, S3_EVENT_INDEX_PREFIX);
      console.log(`Stopping file processing after 30 minutes for folder: ${folderPrefix}`);
      clearInterval(fileProcessingInterval);
      await redisClient.del(redisKey); // Remove from Redis
      return;
    }

    const allFilesPresent: any = await checkRequiredFiles(bucketName, folderPrefix);

    if (allFilesPresent?.length) {
      logger.info(`All required files are present in folder: ${folderPrefix}`, null, S3_EVENT_INDEX_PREFIX);
      console.log(`All required files are present in folder: ${folderPrefix}`);
      clearInterval(fileProcessingInterval);
      await redisClient.del(redisKey); // Remove from Redis

      allFilesPresent.sort((a: any, b: any) => {
        const keyA = extractAndNormalizeFileName(a);
        const keyB = extractAndNormalizeFileName(b);
        return FILE_INTEGRATION_PROCESSING_ORDER.indexOf(keyA) - FILE_INTEGRATION_PROCESSING_ORDER.indexOf(keyB);
      });

      for (const fileKey of allFilesPresent) {
        const fileName: any = fileKey.split('/').pop()?.split('.')[0].split('_').slice(0, -1).join('_').toLowerCase();
        if (!fileName) {
          logger.error(`Unrecognized file type: ${fileKey}`, null, S3_EVENT_INDEX_PREFIX);
          console.log(`Unrecognized file type: ${fileKey}`);
          continue;
        }

        const eventType: any = FILE_INTEGRATION_EVENT_MAP[fileName];
        if (eventType) {
          await InterfaceLog.upsert({
            fileName: fileKey,
            interfaceFileName: fileName,
            interfaceType: DAILY_EXTRACT_S3_FOLDER === folderPrefix ? 'DAILY' : 'INTRA_DAY',
            s3PoPath: fileKey
          });
          await s3EventQueue.add({ type: eventType, record: { bucketName: process.env.AWS_S3_BUCKET_NAME, objectKey: fileKey } }, { removeOnComplete: true, removeOnFail: true });
          logger.info(`Added event to queue: ${eventType} for file: ${fileKey}`, null, S3_EVENT_INDEX_PREFIX);
        } else {
          logger.error(`Unrecognized file type: ${fileKey}`, null, S3_EVENT_INDEX_PREFIX);
          console.log(`Unrecognized file type: ${fileKey}`);
        }
      }
      clearInterval(fileProcessingInterval);
      await redisClient.del(redisKey);
    } else {
      logger.warning(`Not all required files are present in folder: ${folderPrefix}. Retrying...`, null, S3_EVENT_INDEX_PREFIX);
      console.log(`Not all required files are present in folder: ${folderPrefix}. Retrying...`);
    }
    // return;
  }, 10000); // Check every 1 second
};

export const processEwtLogFolder = async (objectKey: string) => {
  try {
    if (objectKey.endsWith("/")) {
      console.log("No file name present after folder prefix.");
      logger.warning("No file name present after folder prefix.", null, S3_EVENT_INDEX_PREFIX);
      return;
    }
    const fileName: any = objectKey.split('/').pop()?.split('.')[0].split('_').slice(0, -1).join('_').toLowerCase();
    if (!fileName) {
      logger.error(`Unrecognized file: ${fileName}`, null, S3_EVENT_INDEX_PREFIX);
      console.log(`Unrecognized file: ${fileName}`);
      return;
    }

    const eventType: any = FILE_INTEGRATION_EVENT_MAP[fileName];
    if (eventType) {
      await InterfaceLog.upsert({
        fileName: fileName,
        interfaceFileName: fileName,
        interfaceType: 'EWT',
        s3PoPath: fileName
      });
      await s3EventQueue.add({ type: eventType, record: { bucketName: process.env.AWS_S3_BUCKET_NAME, objectKey } }, { removeOnComplete: true, removeOnFail: true });
      logger.info(`Added event to queue: ${eventType} for file: ${objectKey}`, null, S3_EVENT_INDEX_PREFIX);
    }
  } catch (error) {
    console.error('processEwtLogFolder error: ', error);
    logger.error(`Process ewt error for file: ${objectKey}`, error, S3_EVENT_INDEX_PREFIX);
  }
}

export const processFolderWithCron = async (bucketName: string, folderPrefix: string) => {
  const allFilesPresent: any = await checkRequiredFiles(bucketName, folderPrefix);
  if (allFilesPresent?.length) {
    logger.info(`All required files are present in folder: ${folderPrefix}`, null, S3_EVENT_INDEX_PREFIX);
    console.log(`All required files are present in folder: ${folderPrefix}`);
    allFilesPresent.sort((a: any, b: any) => {
      const keyA = extractAndNormalizeFileName(a);
      const keyB = extractAndNormalizeFileName(b);
      return FILE_INTEGRATION_PROCESSING_ORDER.indexOf(keyA) - FILE_INTEGRATION_PROCESSING_ORDER.indexOf(keyB);
    });

    for (const fileKey of allFilesPresent) {
      const fileName: any = fileKey.split('/').pop()?.split('.')[0].split('_').slice(0, -1).join('_').toLowerCase();
      if (!fileName) {
        logger.error(`Unrecognized file type: ${fileKey}`, null, S3_EVENT_INDEX_PREFIX);
        console.log(`Unrecognized file type: ${fileKey}`);
        continue;
      }

      const eventType: any = FILE_INTEGRATION_EVENT_MAP[fileName];
      if (eventType) {
        await InterfaceLog.upsert({
          fileName: fileKey,
          interfaceFileName: fileName,
          interfaceType: DAILY_EXTRACT_S3_FOLDER === folderPrefix ? 'DAILY' : 'INTRA_DAY',
          s3PoPath: fileKey
        });
        await s3EventQueue.add({ type: eventType, record: { bucketName: process.env.AWS_S3_BUCKET_NAME, objectKey: fileKey } }, { removeOnComplete: true, removeOnFail: true });
        logger.info(`Added event to queue: ${eventType} for file: ${fileKey}`, null, S3_EVENT_INDEX_PREFIX);
      } else {
        logger.error(`Unrecognized file type: ${fileKey}`, null, S3_EVENT_INDEX_PREFIX);
        console.log(`Unrecognized file type: ${fileKey}`);
      }
    }
  } else {
    sendEmailWithCsv(retailer.email, `Daily Extract Integration Notification.`, `All files are not uploaded for todays daily extract. Please check and verify.`, null, null, null, retailer.multi_emails);
    logger.warning(`Not all required files are present in folder: ${folderPrefix}. Retrying...`, null, S3_EVENT_INDEX_PREFIX);
    console.log(`Not all required files are present in folder: ${folderPrefix}. Retrying...`);
  }
}

// po stands for purchase order
export const processFileController = (
  req: Express.Request | any,
  res: Express.Response | any
) => {
  try {
    console.log("🚀 ~ processPoFile called ");
    const snsMessage = JSON.parse(req.body);
    console.log('Received SNS message:', snsMessage);

    // Check the type of the SNS message
    if (snsMessage.Type === 'SubscriptionConfirmation') {
      // Handle subscription confirmation
      const confirmUrl = snsMessage.SubscribeURL;
      // console.log('Subscription Confirmation URL:', confirmUrl);

      // Optionally, confirm the subscription automatically
      const https = require('https');
      https.get(confirmUrl, (resp: any) => {
        // console.log('Subscription confirmed');
        return apiResponse.result(res, null, httpStatusCodes.OK, null);
      }).on("error", (err: any) => {
        // console.log("🚀 ~ https Error confirming subscription ~ err:", err)
        logger.error('https Error confirming subscription.', err, S3_EVENT_INDEX_PREFIX)
        return apiResponse.error(res, 500, err || "https Error confirming subscription");
      });

    } else if (snsMessage.Type === 'Notification') {
      // Handle S3 event notifications
      const message = JSON.parse(snsMessage.Message);
      logger.info(`ℹ️ ~ Received S3 event:`, message, S3_EVENT_INDEX_PREFIX)
      // Extract S3 event details


      message.Records.forEach(async (record: any) => {
        const eventName = record?.eventName?.toLowerCase();
        if (!eventName.startsWith("objectcreated")) {
          logger.error('Different event called.', null, S3_EVENT_INDEX_PREFIX);
          return apiResponse.error(res, 400, `Different event called.`);
        }

        const objectKey = record?.s3?.object?.key;
        const isDailyExtract = objectKey.includes(DAILY_EXTRACT_S3_FOLDER);
        console.log("🚀 ~ message.Records.forEach ~ isDailyExtract:", isDailyExtract)

        logger.info(`🚀 ~  Is Daily Extract:`, { objectKey, isDailyExtract }, S3_EVENT_INDEX_PREFIX);
        const isEwsLogFolder: any = objectKey.includes(EWT_LOGS_FOLDER);
        console.log("🚀 ~ message.Records.forEach ~ isEwsLogFolder:", isEwsLogFolder)
        const bucketName = record?.s3?.bucket?.name;
        logger.info(`🚀 ~  message.Records.forEach`, objectKey, S3_EVENT_INDEX_PREFIX);
        // Retrieve folder path from the file key
        const folderPath = objectKey.substring(0, objectKey.lastIndexOf('/') + 1);
        logger.info(`🚀 ~ Folder Path`, folderPath, S3_EVENT_INDEX_PREFIX);
        if (!isDailyExtract && !isEwsLogFolder) {
          return await processFolderNotification(bucketName, objectKey);
        }
        if (isEwsLogFolder) {
          return await processEwtLogFolder(objectKey);
        }
      });

    }
  } catch (error) {
    console.log("🚀 ~ error:", error);
    logger.error(`Error in processPoHeaderFile`, error, S3_EVENT_INDEX_PREFIX);
    return apiResponse.error(res, 400, error.message);
  }
}

export const retrieveConfigController = async (
  req: Express.Request | any,
  res: Express.Response | any
) => {
  try {
    apiResponse.result(res, null, httpStatusCodes.OK, null);
  } catch (error) {
    apiResponse.error(res, 400, error || "Error found in retrieve config");
  }
}

export const upsertConfigController = async (
  req: Express.Request | any,
  res: Express.Response | any
) => {
  try {
    apiResponse.result(res, null, httpStatusCodes.OK, null);
  } catch (error) {
    apiResponse.error(res, 400, error || "Error found in upsert config");
  }
}

export const getModuleConfig = async (req: Express.Request | any, res: Express.Response | any) => {
  try {
    const { module_name: moduleName, id } = req.query as { module_name?: string; id?: number };

    apiResponse.result(res, await retrieveModuleConfig({ moduleName, id }), httpStatusCodes.OK, null);
  } catch (error) {
    apiResponse.error(res, 400, error || "Error found in get module config");
  }
}