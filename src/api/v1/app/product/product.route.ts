import express from "express";
import authenticate from "../../../../middlewares/authenticate";
import { celebrate } from "celebrate";
import { getProductList, getFilterList, uploadProductFiles, getProductDetails, createCostRevision, getCostRevisionList, downloadDocumentFile, updateCostRevisionStatus, getDashboardProductStatus, deleteProductImage, uploadCostRevisionByBuyer, approvedDownloadFile, getStoreAssortment } from "./product.controller";
import { productListFilter, imageValidation, getFilterValidator, details, costRevision, costRevisionList, updateCostRevisionStatusSchema, downloadFileParam, deleteProductImageSchema, storeAssortmentSchema } from "./product.schema";
import upload, { uploadProductImages } from "../../../../middlewares/multerConfig";

const productRoute = express.Router();

productRoute.get("/getProductList", authenticate, celebrate(productListFilter), getProductList);
productRoute.get("/getFilterList", authenticate, celebrate(getFilterValidator), getFilterList);
productRoute.post("/uploadProductFiles", authenticate, uploadProductImages.array("files", 100), celebrate(imageValidation), uploadProductFiles);
productRoute.get("/getProductDetails/:productCode", authenticate, celebrate(details), getProductDetails);
productRoute.post("/createCostRevision", authenticate, upload.single("file"), celebrate(costRevision), createCostRevision);
productRoute.get("/getCostRevisionList", authenticate, celebrate(costRevisionList), getCostRevisionList);
productRoute.get("/downloadDocumentFile/:fileName", authenticate, celebrate(downloadFileParam), downloadDocumentFile);
productRoute.put("/updateCostRevisionStatus", authenticate, celebrate(updateCostRevisionStatusSchema), updateCostRevisionStatus);
productRoute.get("/getDashboardProductStatus", authenticate, getDashboardProductStatus);
productRoute.delete("/deleteProductImage/:imageName", authenticate, celebrate(deleteProductImageSchema), deleteProductImage);
productRoute.post("/uploadCostRevisionByBuyer", authenticate, upload.single("file"), uploadCostRevisionByBuyer);
productRoute.get("/approvedDownloadFile/:fileName", authenticate, celebrate(downloadFileParam), approvedDownloadFile);
productRoute.get("/getStoreAssortment", authenticate, celebrate(storeAssortmentSchema), getStoreAssortment);

export default productRoute;