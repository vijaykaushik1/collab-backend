import express from "express";
import authenticate from "../../../../middlewares/authenticate";
import { celebrate } from "celebrate";
import { getSupplierList, getSupplierDetail, addEditSupplier, uploadDocumentFiles, getSupplierDashboard, downloadDocumentFile } from "./supplier.controller";
import { supplierListFilter, supplierDetail, addEditSupplierValidation, documentDetailValidation } from "./supplier.schema";
import upload from "../../../../middlewares/multerConfig";

const supplierRoute = express.Router();

supplierRoute.get("/getSupplierList", authenticate, celebrate(supplierListFilter), getSupplierList);
supplierRoute.get("/getSupplierDetail/:supplierCode", authenticate, celebrate(supplierDetail), getSupplierDetail);
supplierRoute.put("/addEditSupplier", authenticate, celebrate(addEditSupplierValidation), addEditSupplier);
supplierRoute.post("/uploadDocumentFiles", authenticate, upload.array("files", 100), uploadDocumentFiles);
supplierRoute.get("/getSupplierDashboard", authenticate, getSupplierDashboard);
supplierRoute.get("/downloadDocumentFile/:fileName", authenticate, celebrate(documentDetailValidation), downloadDocumentFile);

export default supplierRoute;