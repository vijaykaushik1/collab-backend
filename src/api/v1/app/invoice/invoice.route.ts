import express from "express";
import authenticate from "../../../../middlewares/authenticate";
import { celebrate } from "celebrate";
import schemaSchema, { invoiceListValidation, documentDetailValidation, getAllFilesListOfInvoiceValidation, downloadAllInvoiceDocumentsValidation } from "./invoice.schema";
import upload from "../../../../middlewares/multerConfig";
import invoiceController, { getInvoiceList, downloadDocumentFile, getAllFilesListOfInvoice, downloadAllInvoiceDocuments } from "./invoice.controller";

const invoiceRoute = express.Router();

invoiceRoute.post(
  "/uploadMultipleInvoices",
  authenticate,
  upload.array("files", 100),
  invoiceController.uploadMultipleDocumentFiles
);

invoiceRoute.post(
  "/createMultipleInvoices",
  authenticate,
  celebrate(schemaSchema.createInvoiceSchema),
  invoiceController.createMultiPoDeliveryInvoice
);

invoiceRoute.get('/list', authenticate, celebrate(invoiceListValidation), getInvoiceList);

invoiceRoute.get(
  "/:poNumber",
  authenticate,
  invoiceController.getInvoiceDetails
);

invoiceRoute.get("/downloadDocumentFile/:fileName", authenticate, celebrate(documentDetailValidation), downloadDocumentFile);

invoiceRoute.get("/getAllFilesListOfInvoice/:invoiceId", authenticate, celebrate(getAllFilesListOfInvoiceValidation), getAllFilesListOfInvoice);

invoiceRoute.get("/downloadAllInvoiceDocuments/:invoiceId", authenticate, celebrate(downloadAllInvoiceDocumentsValidation), downloadAllInvoiceDocuments);

export default invoiceRoute;
