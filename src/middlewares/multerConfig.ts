// src/middlewares/multerConfig.ts
import multer, { FileFilterCallback } from "multer";
import fs from "fs";
import { Request } from "express";
import path from "path";
import config from "../config/global.constants";
const { productFilesAllowedExtensions } = config;
import s3 from "../config/s3.config"; // Ensure this imports your S3 configuration
import { DeleteObjectCommand } from "@aws-sdk/client-s3";
import multerS3 from "multer-s3";

const s3Storage = multerS3({
  s3: s3,
  bucket: process.env.AWS_S3_BUCKET_NAME!,
  key: (
    req: Express.Request,
    file: Express.Multer.File,
    cb: (error: any, key?: string) => void
  ) => {
    // console.log("File metadata:", file);
    const folder = process.env.TEMP_UPLOAD_STORAGE || "temp-upload-storage"; // Specify the folder here
    const uniqueKey = `${folder}/${Date.now()}-${file.originalname}`;
    if (!file.originalname) {
      console.error("File originalname is missing!");
      cb(new Error("Invalid file data"), undefined);
    } else {
      // console.log("Generated key:", uniqueKey);
      cb(null, uniqueKey);
    }
  },
});
// Function to delete a file from S3
export const deleteFileFromS3 = async (fileUrl: string): Promise<void> => {
  const bucketName = process.env.AWS_S3_BUCKET_NAME!;
  const url = new URL(fileUrl);
  const key = url.pathname.substring(1); // Remove the leading '/'

  if (!key) {
    throw new Error("Invalid file URL");
  }

  try {
    await s3.send(
      new DeleteObjectCommand({
        Bucket: bucketName,
        Key: key,
      })
    );
    // console.log(`File deleted successfully: ${fileUrl}`);
  } catch (error) {
    console.error("Error deleting file:", error);
    throw new Error("Error deleting file from S3");
  }
};

// Set storage engine
const storage = multer.diskStorage({
  destination: (req: Request, file: Express.Multer.File, cb) => {
    const uploadDir = "uploads/";

    // Check if the directory exists, if not, create it
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req: Request, file: Express.Multer.File, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

// Check file type
// function checkFileType(
//   file: Express.Multer.File,
//   cb: multer.FileFilterCallback
// ) {
//   const filetypes = /xlsx|xls|pdf|csv/;
//   const extname = filetypes.test(path.extname(file.originalname).toLowerCase());

//   const mimetype = file.mimetype === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
//     file.mimetype === 'application/vnd.ms-excel' || filetypes.test(file.mimetype);

//   if (mimetype && extname) {
//     return cb(null, true);
//   } else {
//     cb(new Error("CSV only!"));
//   }
// }

function checkFileType(
  file: Express.Multer.File | undefined,
  cb: FileFilterCallback
) {
  if (!file) {
    return cb(new Error("File is not provided!")); // If no file is uploaded, return an error
  }

  const extname = path.extname(file.originalname).toLowerCase();

  if (extname) {
    return cb(null, true); // Accept the file if an extension exists
  } else {
    return cb(new Error("Invalid file type!")); // Reject files without an extension
  }
}

// Initialize upload variable
const upload = multer({
  storage: s3Storage,
  limits: { fileSize: 1000000 * 100 }, // 100MB file size limit
  fileFilter: (
    req,
    file: Express.Multer.File | undefined,
    cb: FileFilterCallback
  ) => {
    checkFileType(file, cb); // Pass the file to the checkFileType function
  },
});

// Update checkFileType function to use allowedExtensions
function validateProductFileType(
  file: Express.Multer.File | undefined,
  cb: FileFilterCallback
) {
  if (!file) {
    return cb(new Error("File is not provided!")); // If no file is uploaded, return an error
  }

  const extname = path.extname(file.originalname).toLowerCase();

  if (productFilesAllowedExtensions.includes(extname)) {
    return cb(null, true); // Accept the file if the extension is allowed
  } else {
    return cb(new Error("Invalid file type!")); // Reject files with disallowed extensions
  }
}

export const uploadProductImages = multer({
  storage: s3Storage,
  limits: { fileSize: 1000000 * 100 }, // 100MB file size limit
  fileFilter: (
    req,
    file: Express.Multer.File | undefined,
    cb: FileFilterCallback
  ) => {
    validateProductFileType(file, cb); // Pass the file to the checkFileType function
  },
});

export default upload;
