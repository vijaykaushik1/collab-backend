import { User, CommonConfig } from '../db/models';
import { Request } from 'express';
import fs from 'fs';
import xlsx from 'xlsx';
import { json2csv as jsonToCsvConverter } from 'json-2-csv'; // this can convert json to csv and also csv to json
import { GetObjectCommand, DeleteObjectCommand, HeadObjectCommand, CopyObjectCommand, ListObjectsV2Command, PutObjectCommand, ObjectCannedACL } from '@aws-sdk/client-s3';
import { Readable } from 'stream';
import transporter from '../config/email.config';
import { parse } from "csv-parse/sync";
import ExcelJS from 'exceljs';
import crypto from "crypto";
import logger from './../logging/log';
import config from '../config/global.constants';
import { InterfaceLog } from '../db/models';
import generator from 'generate-password';
import unzipper from 'unzipper';
import stream from 'stream';
import retailer from '../retailer/retailer-info.json';
import s3 from '../config/s3.config';
import { v4 as uuidv4 } from "uuid";
import path from "path";
import { deleteFileFromS3 } from '../middlewares/multerConfig';
const { S3_EVENT_INDEX_PREFIX, MODULE_LOAD_TIMESTAMP } = config;
const ccEmails = process.env.SUPPORT_EMAILS
  ? process.env.SUPPORT_EMAILS.split(',').filter(email => email.trim() !== '')
  : [];

export const sanitizeUser = (user: User) => {
  const { id, firstName, lastName, middleName, role, active } = user;
  return { id, firstName, lastName, middleName, role, active };
};


export const extractCookieFromRequest = (req: Request, key: string) => {
  if (req.headers.authorization) {
    return req.headers.authorization;
  }
  if (req.headers.cookie) {
    const results = req.headers.cookie.split(';');
    const filtered = results.filter((result: string) => {
      return result.startsWith(`${key}=`);
    });
    if (filtered.length > 0) {
      return filtered[0].split('=')[1];
    }
  }
  return null;
};


export const excelDateToJSDate = (serial: number): Date => {
  // const utc_days = Math.floor(serial - 25569);
  // const utc_value = utc_days * 86400;
  // return new Date(utc_value * 1000);
  if (!Number.isFinite(serial)) return null;
  const epoch = new Date(1899, 11, 30);
  const days = Math.floor(serial);
  const milliseconds = (serial - days) * 24 * 60 * 60 * 1000;
  return new Date(epoch.getTime() + days * 24 * 60 * 60 * 1000 + milliseconds);
}

export const excelDateToMySQLDate = (input: number | string, includeTime = false): string => {
  if (typeof input === 'string') {
    // If input is already in YYYY-MM-DD or YYYY-MM-DD HH:MM:SS, return as-is
    if (/^\d{4}-\d{2}-\d{2}$/.test(input) || /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(input)) {
      return includeTime && input.length === 10 ? `${input} 00:00:00` : input;
    }
  }

  // Handle Excel serial number conversion
  const serial = Number(input);
  if (isNaN(serial)) return '';

  const utcDays = Math.floor(serial - 25569);
  const utcValue = utcDays * 86400;
  const timeInSeconds = Math.round((serial - Math.floor(serial)) * 86400);
  const date = new Date((utcValue + timeInSeconds) * 1000);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  if (includeTime) {
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  } else {
    return `${year}-${month}-${day}`;
  }
};

export const removeUploadedFile = (filePath: string) => {
  // This will only delete file when file exists
  fs.access(filePath, fs.constants.F_OK, (err) => {
    if (err) {
      console.error(`File not found: ${filePath}`);
      return;
    }
    try {
      fs.unlinkSync(filePath);
      console.log(`File removed: ${filePath}`);
    } catch (unlinkErr) {
      console.error(`Error removing file: ${unlinkErr}`);
    }
  });
};

export const retrieveXlData = (buffer: any) => {
  const workbook = xlsx.read(buffer, { type: "buffer" });
  const sheetNames = workbook.SheetNames;
  return sheetNames.map((sheetName: string) => {
    const sheet = workbook.Sheets[sheetName];
    return {
      sheetName: sheetName,
      data: xlsx.utils.sheet_to_json(sheet)
    };
  });
}

export const convertJsonToCsv = (data: any, options: any) => {
  return jsonToCsvConverter(data, options)
};

export const retrieveRemoteFileData = async (filePath: string) => {
  let fileBuffer: Buffer;

  // Check if the file path is an S3 URI
  if (filePath.startsWith('s3://')) {
    const s3Params = parseS3Uri(filePath);
    const getObjectCommand = new GetObjectCommand(s3Params);

    // Fetch the object from S3
    const s3Object = await s3.send(getObjectCommand);

    // Convert the S3 object body (stream) to a Buffer
    const stream = s3Object.Body as Readable;
    const chunks: Uint8Array[] = [];
    for await (let chunk of stream) {
      chunks.push(chunk);
    }
    fileBuffer = Buffer.concat(chunks);
  } else {
    // Local file reading
    fileBuffer = fs.readFileSync(filePath);
  }

  // Determine file type based on the extension
  if (filePath.endsWith('.csv')) {
    // Detect delimiter
    const fileContent = fileBuffer.toString();
    const firstLine = fileContent.split('\n')[0];
    const commaCount = (firstLine.match(/,/g) || []).length;
    const pipeCount = (firstLine.match(/\|/g) || []).length;
    const delimiter = commaCount > pipeCount ? ',' : '|';

    // Parse CSV with detected delimiter
    const csvData = parse(fileContent, { columns: true, delimiter, relax_quotes: true });
    return [{ sheetName: "CSV Data", data: csvData }];
  } else {
    // Parse Excel
    const workbook = xlsx.read(fileBuffer);
    const sheetNames = workbook.SheetNames;
    return sheetNames.map((sheetName: string) => {
      const sheet = workbook.Sheets[sheetName];
      return {
        sheetName: sheetName,
        data: xlsx.utils.sheet_to_json(sheet),
      };
    });
  }
};

// export const retrieveRemoteXlData = async (filePath: string) => {
//   let workbook: any;

//   // Check if the file path is an S3 URI
//   if (filePath.startsWith('s3://')) {
//     const s3Params = parseS3Uri(filePath);
//     const getObjectCommand = new GetObjectCommand(s3Params);

//     // Fetch the object from S3
//     const s3Object = await s3.send(getObjectCommand);

//     // Convert the S3 object body (stream) to a Buffer
//     const stream = s3Object.Body as Readable;
//     const chunks: Uint8Array[] = [];
//     for await (let chunk of stream) {
//       chunks.push(chunk);
//     }
//     const fileBuffer = Buffer.concat(chunks);

//     // Read the workbook from the buffer
//     workbook = xlsx.read(fileBuffer);
//   } else {
//     // Local file reading
//     workbook = xlsx.readFile(filePath);
//   }

//   const sheetNames = workbook.SheetNames;
//   return sheetNames.map((sheetName: string) => {
//     const sheet = workbook.Sheets[sheetName];
//     return {
//       sheetName: sheetName,
//       data: xlsx.utils.sheet_to_json(sheet),
//     };
//   });
// };

export const moveS3FileToArchive = async (bucketName: string, objectKey: string) => {
  try {
    // Determine the archive path based on the original path
    let archiveKey;
    if (objectKey.includes('daily')) {
      archiveKey = `po-archive/daily/${objectKey.split('/').pop()}`;
    } else if (objectKey.includes('intra-day') || objectKey.toLowerCase().includes('intra')) {
      archiveKey = `po-archive/intra-day/${objectKey.split('/').pop()}`;
    } else if (objectKey.includes('EWT_logs')) {
      archiveKey = `po-archive/EWT/EWT_logs/${objectKey.split('/').pop()}`;
    } else if (objectKey.includes('EWT_pdf_file')) {
      archiveKey = `po-archive/EWT/EWT_pdf_file/${objectKey.split('/').pop()}`;
    } else {
      // throw new Error('Unknown folder type');
      archiveKey = `po-archive/daily/${objectKey.split('/').pop()}`;
    }

    // Copy the file to the archive location
    await s3.send(new CopyObjectCommand({
      Bucket: bucketName,
      CopySource: `${bucketName}/${objectKey}`,
      Key: archiveKey,
    }));

    // Delete the original file
    await s3.send(new DeleteObjectCommand({
      Bucket: bucketName,
      Key: objectKey,
    }));

    console.log(`File ${objectKey} moved successfully to ${archiveKey} in bucket ${bucketName}.`);
  } catch (error) {
    console.error('Error moving file:', error);
    throw error;
  }
};

/**
 * Lists objects in an S3 bucket with a given prefix.
 * @param bucketName The name of the S3 bucket.
 * @param prefix The prefix (folder path) to list objects from.
 * @returns A list of object keys.
 */
export const listS3Objects = async (bucketName: string, prefix: string): Promise<string[]> => {
  try {
    const listResponse = await s3.send(
      new ListObjectsV2Command({
        Bucket: bucketName, // Bucket name doesn't need encoding
        Prefix: prefix,     // Folder prefix passed as-is
      })
    );

    if (!listResponse.Contents) {
      return [];
    }

    return listResponse.Contents.map((item) => item.Key!);
  } catch (error) {
    console.error('Error listing S3 objects:', error);
    throw error;
  }
};



/**
 * Deletes a file from an S3 bucket
 * @param bucketName The name of the S3 bucket
 * @param objectKey The key (path) of the file within the S3 bucket
 */
export const deleteS3File = async (bucketName: string, objectKey: string) => {
  try {
    // Define the parameters for the S3 delete operation
    const s3Params = {
      Bucket: bucketName,
      Key: objectKey,
    };

    // Create and send the delete command
    const deleteObjectCommand = new DeleteObjectCommand(s3Params);
    await s3.send(deleteObjectCommand);

    console.log(`File ${objectKey} deleted successfully from bucket ${bucketName}.`);
  } catch (error) {
    console.error('Error deleting file:', error);
    throw error;
  }
};



export const checkFileExists = async (bucketName: string, objectKey: string): Promise<boolean> => {
  try {
    await s3.send(new HeadObjectCommand({
      Bucket: bucketName,
      Key: objectKey,
    }));
    return true;
  } catch (error) {
    if (error.name === 'NotFound') {
      // File does not exist
      console.error(`File not found: ${objectKey}`);
      return false;
    }
    throw error; // Re-throw error for other cases
  }
};

// Helper function to parse S3 URI into bucket and key
function parseS3Uri(s3Uri: string) {
  const s3UriParts = s3Uri.replace('s3://', '').split('/');
  const bucket = s3UriParts.shift();
  const key = s3UriParts.join('/');
  return {
    Bucket: bucket!,
    Key: key,
  };
}

export const sendEmailWithCsv = async (toEmail: string | string[], subject: string, text: string, csvData?: string, csvFilename?: string, imagePaths?: { cid: string; path: string }[], ccEmails?: any) => {
  // Check if the text is HTML
  const isHtml = /<\/?[a-z][\s\S]*>/i.test(text);
  // Define the email options with CSV attachment
  let mailOptions: any = {
    from: process.env.EMAIL,
    to: toEmail,
    ...(ccEmails && ccEmails.length && { cc: ccEmails }),
    subject,
    ...(isHtml ? { html: text } : { text }),
    ...(csvData && csvFilename && {
      attachments: [
        {
          filename: csvFilename,
          content: csvData,
          contentType: 'text/csv',
        },
      ],
    })
  };

  if (imagePaths && imagePaths.length > 0) {
    const imageAttachments = imagePaths.map(({ cid, path }) => ({
      filename: path.split('/').pop(),
      path,
      cid,
    }));
    mailOptions.attachments = [
      ...(mailOptions.attachments || []),
      // ...imageAttachments,
    ];
  }

  // Send the email
  try {
    let info = await transporter.sendMail(mailOptions);
    logger.info(`Email sent Successfully`, mailOptions, S3_EVENT_INDEX_PREFIX);
    console.log('Email sent: ' + info.response);
  } catch (error) {
    console.log('Error sending email: ' + error.message);
    logger.error(`Email not sent`, { error, mailOptions }, S3_EVENT_INDEX_PREFIX);
  }
}

export const streamToBuffer = (stream: Readable | null): Promise<Buffer> => {
  return new Promise((resolve, reject) => {
    const chunks: Uint8Array[] = []; // Use Uint8Array to handle binary data
    if (!stream) {
      return reject(new Error("Stream is null or undefined"));
    }
    stream.on("data", (chunk) => chunks.push(chunk));
    stream.on("end", () => resolve(Buffer.concat(chunks)));
    stream.on("error", (err) => reject(err));
  });
};

/**
 * Helper function to generate an Excel workbook.
 * @param {Array} sheetData - Data for creating sheets.
 * @returns {ExcelJS.Workbook} - The created workbook.
 */
export const generateExcelWorkbook = (sheetData: any): ExcelJS.Workbook => {
  const workbook = new ExcelJS.Workbook();
  sheetData.forEach((sheet: any) => {
    const worksheet = workbook.addWorksheet(sheet.sheetName);
    worksheet.columns = sheet.columns;
    worksheet.addRows(sheet.rows);
  });
  return workbook;
}

/**
 * Formats a given Date object into a string in the format 'YYYY-MM-DD'.
 *
 * @param dateString - The Date object to be formatted.
 * @returns A string representing the formatted date.
 */
export const formatDate = (dateString: Date) => {
  const date = new Date(dateString);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are 0-based
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Retrieves the last file from an S3 bucket that starts with the given prefix.
 * @param bucketName - The name of the S3 bucket.
 * @param prefix - The prefix to filter the files.
 * @returns The key of the most recent file that starts with the given prefix.
 */
export const getLastFileWithPrefix = async (bucketName: string, prefix: string): Promise<string | null> => {
  try {
    const listResponse = await s3.send(
      new ListObjectsV2Command({
        Bucket: bucketName,
        Prefix: prefix, // Folder prefix
      })
    );

    if (!listResponse.Contents || listResponse.Contents.length === 0) {
      return null;
    }

    // Filter and sort the objects by LastModified date
    const sortedContents = listResponse.Contents
      .filter((item) => item.Key && item.Key.startsWith(prefix))
      .sort((a, b) => (a.LastModified && b.LastModified ? b.LastModified.getTime() - a.LastModified.getTime() : 0));

    // Return the key of the most recent file
    return sortedContents.length > 0 ? sortedContents[0].Key! : null;
  } catch (error) {
    console.error('Error listing S3 objects:', error);
    throw error;
  }
};

/**
 * Downloads a file from S3 and returns its content as a stream.
 * @param bucketName - The name of the S3 bucket.
 * @param key - The key of the file in the S3 bucket.
 * @returns The file content as a stream.
 */
const downloadFileFromS3 = async (bucketName: string, key: string): Promise<Readable> => {
  const command = new GetObjectCommand({ Bucket: bucketName, Key: key });
  const response = await s3.send(command);
  return response.Body as Readable;
};

/**
 * Computes the hash of a file content.
 * @param stream - The file content as a stream.
 * @returns The hash of the file content.
 */
const computeHash = (stream: Readable): Promise<string> => {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash("sha256");
    stream.on("data", (data) => hash.update(data));
    stream.on("end", () => resolve(hash.digest("hex")));
    stream.on("error", reject);
  });
};
// const computeHash = (stream: Readable): Promise<string> => {
//   return new Promise((resolve, reject) => {
//     const shasum = spawn("shasum", ["-a", "256"]);

//     stream.pipe(shasum.stdin);
//     let hash = "";

//     shasum.stdout.on("data", (data) => {
//       hash += data.toString();
//     });

//     shasum.on("close", () => {
//       resolve(hash.split(" ")[0]); // Extract hash from output
//     });

//     shasum.on("error", reject);
//   });
// };

/**
 * Compares two CSV files by their S3 file paths and returns all rows that are not matched.
 * @param bucketName - The name of the S3 bucket.
 * @param key1 - The key of the first CSV file in the S3 bucket.
 * @param key2 - The key of the second CSV file in the S3 bucket.
 * @returns The rows that are not matched.
 */
export const compareCsvFiles = async (bucketName: string, key1: string, key2: string, columns: any): Promise<string[]> => {
  try {
    await InterfaceLog.update({ comparedFileName: key2 }, { where: { s3PoPath: key1 } });
    logger.info(`${key1} comparing file with ${key2}, ${key1} is uploaded file, ${key2} is existing file.`, null, S3_EVENT_INDEX_PREFIX);
    const stream1 = await downloadFileFromS3(bucketName, key1);
    logger.info(`stream1 loaded successfully, ${key1}`, { key1, key2 }, S3_EVENT_INDEX_PREFIX);
    const stream2 = await downloadFileFromS3(bucketName, key2);
    logger.info(`stream2 loaded successfully, ${key2}`, { key1, key2 }, S3_EVENT_INDEX_PREFIX);
    const hash1 = await computeHash(stream1);
    logger.info(`hash1 created successfully, ${key1}`, { key1, key2 }, S3_EVENT_INDEX_PREFIX);
    const hash2 = await computeHash(stream2);
    logger.info(`hash2 created successfully, ${key2}`, { key1, key2 }, S3_EVENT_INDEX_PREFIX);

    if (hash1 !== hash2) {
      const rows1 = await getFileRows(bucketName, key1);
      logger.info(`rows1 created successfully, ${key1}`, { key1, key2 }, S3_EVENT_INDEX_PREFIX);
      const rows2 = await getFileRows(bucketName, key2);
      logger.info(`rows2 created successfully`, { key1, key2 }, S3_EVENT_INDEX_PREFIX);
      logger.info(`${key1} rows ${rows1?.length}, ${key2} rows ${rows2?.length}`, null, S3_EVENT_INDEX_PREFIX);
      const unmatchedRows = rows1.filter(row => !rows2.includes(row)).concat(rows2.filter(row => !rows1.includes(row)));
      logger.info(`Returned from parse data. ${key1} & ${key2}`, { key1, key2 }, S3_EVENT_INDEX_PREFIX);
      return parseData(unmatchedRows, columns);
    } else {
      logger.info(`Files are identical. ${key1} & ${key2}`, { key1, key2 }, S3_EVENT_INDEX_PREFIX);
      return [];
    }
  } catch (error) {
    console.error(`Error comparing CSV files:`, error);
    logger.error(`❌ Error comparing CSV files, ${key1} compared with ${key2}`, error, S3_EVENT_INDEX_PREFIX);
    throw error;
  }
};

const parseData = (data: string[], columns: any) => {
  return data.map(line => {
    // Detect delimiter dynamically
    const commaCount = (line.match(/,/g) || []).length;
    const pipeCount = (line.match(/\|/g) || []).length;
    const delimiter = commaCount > pipeCount ? ',' : '|';

    // Split each line by detected delimiter
    const values = line.replace(/\r/g, '').split(delimiter);

    // Map each value to its corresponding column
    const rowObject = columns.reduce((obj: any, column: any, index: any) => {
      obj[column] = values[index] === "" ? null : values[index];  // Set blank values to null
      return obj;
    }, {});

    return rowObject;
  });
};

/**
 * Retrieves the last file from the 'po-archive' folder by a given prefix.
 * @param bucketName - The name of the S3 bucket.
 * @param prefix - The prefix to filter the files.
 * @returns The key of the most recent file that starts with the given prefix.
 */
export const getLastFileFromPoArchive = async (bucketName: string, prefix: string): Promise<string | null> => {
  try {
    // Determine the archive path based on the prefix
    let archivePrefix;
    if (prefix.toLowerCase().includes('daily')) {
      archivePrefix = 'po-archive/daily/';
    } else if (prefix.toLowerCase().includes('intra') || prefix.toLowerCase().includes('day')) {
      archivePrefix = 'po-archive/intra-day/';
    } else {
      // throw new Error('Unknown folder type');
      archivePrefix = 'po-archive/daily/';
    }

    const allFiles = await listS3Objects(bucketName, archivePrefix);
    const filteredFiles = allFiles.filter(file => file.toLowerCase().includes(prefix.toLowerCase().split('/').pop()!));

    if (filteredFiles.length === 0) {
      return null;
    }

    // Sort files by timestamp in the filename and return the last one
    const sortedFiles = filteredFiles.sort((a, b) => {
      const timestampA = new Date(a.match(/(\d{8})/g)![0]);
      const timestampB = new Date(b.match(/(\d{8})/g)![0]);
      return timestampB.getTime() - timestampA.getTime();
    });

    console.log("🚀 ~ getLastFileFromPoArchive ~ sortedFiles[0]:", sortedFiles[0])
    return sortedFiles[0];
    // return `${archivePrefix}${sortedFiles[0]}`;
  } catch (error) {
    console.error('Error retrieving last file from po-archive:', error);
    throw error;
  }
};

/**
 * Retrieves the rows of a file from S3.
 * @param bucketName - The name of the S3 bucket.
 * @param key - The key of the file in the S3 bucket.
 * @returns The rows of the file.
 */
const getFileRows = async (bucketName: string, key: string): Promise<string[]> => {
  const stream = await downloadFileFromS3(bucketName, key);
  const chunks: Buffer[] = [];
  for await (const chunk of stream) {
    chunks.push(chunk);
  }
  const fileContent = Buffer.concat(chunks as Uint8Array[]).toString("utf-8");
  return fileContent.split("\n");
};

export const generatePassword = (length: number) => {
  if (length <= 1) {
    throw new Error("Password length should be greater than 1");
  }
  return generator.generate({
    length, // Minimum length of 10 characters
    numbers: true, // Include at least one number
    uppercase: true, // Include uppercase letters
    lowercase: true, // Include lowercase letters
    symbols: true, // Include special characters
    exclude: '"#$%&\'()*+,-./:;<=>?[]\\^`{|}~', // Exclude all symbols except @, _, and !
  });
}

export const getCommonConfig = async (key: string) => {
  return await CommonConfig.findOne({ where: { key } })
}

/**
 * Unzips EWS files from S3, extracts contents, and archives the original ZIP files
 */
// Main unzip function
export const unzipEws = async () => {
  const Bucket = process.env.AWS_S3_BUCKET_NAME;

  if (!Bucket) {
    throw new Error('AWS_S3_BUCKET_NAME environment variable is not set');
  }

  const sourcePrefix = 'po/EWT/EWT_pdf_file/';
  const destPrefix = 'po/EWT/EWT_pdf_file/extracted/';
  const archivePrefix = 'po-archive/EWT/EWT_pdf_file/';

  const existingNames = new Set<string>();

  try {
    const listResp = await s3.send(new ListObjectsV2Command({
      Bucket,
      Prefix: sourcePrefix,
    }));

    const zipFiles = (listResp.Contents || []).filter(obj =>
      obj.Key?.endsWith('.zip') && obj.Key !== sourcePrefix
    );

    if (!zipFiles.length) {
      logger.warning('No ZIP files found in S3 folder.', null, S3_EVENT_INDEX_PREFIX);
      return;
    }

    logger.info(`Found ${zipFiles.length} ZIP file(s) to process.`, null, S3_EVENT_INDEX_PREFIX);

    for (const zipFile of zipFiles) {
      const zipKey = zipFile.Key!;
      const baseName = zipKey.replace(sourcePrefix, '');

      try {
        logger.info(`Starting to process: ${zipKey}`, null, S3_EVENT_INDEX_PREFIX);

        const zipObj = await s3.send(new GetObjectCommand({ Bucket, Key: zipKey }));

        if (!zipObj.Body) {
          throw new Error(`No body found for ZIP file: ${zipKey}`);
        }

        const zipBuffer = await streamToBuffer(zipObj.Body as stream.Readable);

        logger.info(`ZIP file loaded into buffer: ${zipBuffer.length} bytes`, null, S3_EVENT_INDEX_PREFIX);

        const directory = await unzipper.Open.buffer(zipBuffer);

        logger.info(`ZIP contains ${directory.files.length} files`, null, S3_EVENT_INDEX_PREFIX);

        let processedFiles = 0;
        let skippedFiles = 0;

        for (const entry of directory.files) {
          if (entry.type === 'File' && !isSystemFile(entry.path)) {
            try {
              const fileBuffer = await entry.buffer();
              const fileName = extractFileName(entry.path);

              if (!fileName) {
                logger.warning(`Skipping file with empty filename after extraction: ${entry.path}`, null, S3_EVENT_INDEX_PREFIX);
                skippedFiles++;
                continue;
              }

              const finalFileName = generateUniqueFileName(fileName, entry.path, existingNames);
              const destKey = `${destPrefix}${finalFileName}`;

              await s3.send(new PutObjectCommand({
                Bucket,
                Key: destKey,
                Body: fileBuffer,
                ContentType: getContentType(finalFileName),
              }));

              processedFiles++;
              logger.info(`Extracted file: ${finalFileName} (${fileBuffer.length} bytes) from ${entry.path}`, null, S3_EVENT_INDEX_PREFIX);
            } catch (fileError: any) {
              logger.error(`Failed to process file ${entry.path} from ${zipKey}`, fileError, S3_EVENT_INDEX_PREFIX);
              skippedFiles++;
            }
          } else if (entry.type === 'Directory') {
            logger.info(`Found directory: ${entry.path}`, null, S3_EVENT_INDEX_PREFIX);
          } else {
            skippedFiles++;
            logger.info(`Skipped: ${entry.path}`, null, S3_EVENT_INDEX_PREFIX);
          }
        }

        logger.info(`Summary - Extracted: ${processedFiles}, Skipped: ${skippedFiles}`, null, S3_EVENT_INDEX_PREFIX);

        // Archive the original ZIP file
        try {
          await s3.send(new CopyObjectCommand({
            Bucket,
            CopySource: `${Bucket}/${zipKey}`,
            Key: `${archivePrefix}${baseName}`,
          }));

          await s3.send(new DeleteObjectCommand({
            Bucket,
            Key: zipKey,
          }));

          logger.info(`📦 Archived ${zipKey} to ${archivePrefix}${baseName}`, null, S3_EVENT_INDEX_PREFIX);
        } catch (archiveError: any) {
          logger.error(`Failed to archive ${zipKey}`, archiveError, S3_EVENT_INDEX_PREFIX);
        }

      } catch (err: any) {
        logger.error(`❌ Failed to unzip: ${zipKey}`, err, S3_EVENT_INDEX_PREFIX);

        await sendEmailWithCsv(
          retailer.email,
          `❌ Unzip Failed for: ${zipKey}`,
          `Error unzipping file: ${zipKey}\n\nError: ${err.message || err}\n\nStack:\n${err.stack || 'N/A'}`,
          null, null, null,
          ccEmails
        );
      }
    }

    logger.info(`🎉 Completed processing all ZIP files`, null, S3_EVENT_INDEX_PREFIX);

  } catch (err: any) {
    logger.error(`🔴 unzipEws failed at list stage`, err, S3_EVENT_INDEX_PREFIX);

    await sendEmailWithCsv(
      retailer.email,
      `🔴 unzipEws list error`,
      `Error listing/processing ZIP files:\n\n${err.message || err}\n\nStack:\n${err.stack || 'N/A'}`,
      null, null, null,
      ccEmails
    );

    throw err;
  }
};

// Helper: Extract just the file name
const extractFileName = (filePath: string): string => {
  if (!filePath) return '';
  return filePath.replace(/\\/g, '/').split('/').pop()?.replace(/^[\.]+/, '').trim() || '';
};

// Helper: Skip system files
const isSystemFile = (filePath: string): boolean => {
  const systemPatterns = [
    '__MACOSX/', '.DS_Store', 'Thumbs.db', '._.', '~', '.tmp', '.temp',
  ];

  return systemPatterns.some(pattern =>
    filePath.includes(pattern) || filePath.startsWith(pattern) || filePath.endsWith(pattern)
  );
};

// Helper: Get MIME type
const getContentType = (filename: string): string => {
  const ext = filename.toLowerCase().split('.').pop();
  const contentTypes: { [key: string]: string } = {
    'pdf': 'application/pdf',
    'txt': 'text/plain',
    'csv': 'text/csv',
    'json': 'application/json',
    'xml': 'application/xml',
    'jpg': 'image/jpeg',
    'jpeg': 'image/jpeg',
    'png': 'image/png',
    'gif': 'image/gif',
    'doc': 'application/msword',
    'docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'xls': 'application/vnd.ms-excel',
    'xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  };
  return contentTypes[ext || ''] || 'application/octet-stream';
};

// Helper: Generate unique filename to avoid duplicates
const generateUniqueFileName = (fileName: string, originalPath: string, existingNames: Set<string>): string => {
  const ext = fileName.split('.').pop()!;
  const base = fileName.slice(0, -(ext.length + 1));
  let uniqueName = fileName;
  let counter = 1;

  while (existingNames.has(uniqueName)) {
    uniqueName = `${base}_${counter}.${ext}`;
    counter++;
  }

  existingNames.add(uniqueName);
  return uniqueName;
};

export const uploadMultiFilesService = async (req: any, folderName: string) => {
  const uploadedFiles: any[] = [];
  if (req.files && Array.isArray(req.files)) {
    const uploadPromises = req.files.map(async (file: any) => {
      const fileExtension = path.extname(file.originalname);
      const uniqueFileName = `${uuidv4()}-${Date.now()}${fileExtension}`;
      const getCommand = new GetObjectCommand({
        Bucket: process.env.AWS_S3_BUCKET_NAME,
        Key: file.key,
      });

      const { Body }: any = await s3.send(getCommand);
      const fileContent = await streamToBuffer(Body);
      const normalizedFolderName = folderName.endsWith('/') ? folderName : `${folderName}/`;
      const uploadParams = {
        Bucket: process.env.AWS_S3_BUCKET_NAME,
        Key: `${normalizedFolderName}${uniqueFileName}`,
        Body: fileContent,
        ContentType: file.mimetype,
        ACL: "private" as ObjectCannedACL,
      };

      await s3.send(new PutObjectCommand(uploadParams));

      await deleteFileFromS3(file.location);

      return {
        uniqueName: uniqueFileName,
        name: file.originalname,
        type: file.mimetype.split("/")[1],
        size: file.size,
        path: `${normalizedFolderName}${uniqueFileName}`
      };
    });

    const results = await Promise.all(uploadPromises);
    uploadedFiles.push(...results);
  }

  return uploadedFiles;
};

export const getDocService = async (folderName: string, fileName: string) => {
  const normalizedFolderName = folderName.endsWith('/') ? folderName : `${folderName}/`;
  const downloadParams = {
    Bucket: process.env.AWS_S3_BUCKET_NAME,  // replace with process.env.AWS_S3_BUCKET_NAME if environment variable is used
    Key: `${normalizedFolderName}${fileName}`,
  };

  return await s3.send(new GetObjectCommand(downloadParams));
}