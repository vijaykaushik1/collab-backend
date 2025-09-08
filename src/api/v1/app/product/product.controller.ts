import { getRoleWiseData } from '../../../../utils/HelperQuery';
import httpStatusCodes from "http-status-codes";
import apiResponse from "../../../../utils/apiResponse";
import db from "../../../../db";
import { getPagination } from "../../../../utils/pagination";
import IController from "../../../../middlewares/currentUserHandler";
import { generateExcelWorkbook } from "../../../../utils/apiUtils";
import { sendExcelFile } from "../../../../utils/apiResponse";
import config from '../../../../config/global.constants';
const { ROLES } = config;
import { getProductListService, getFilterListService, uploadProductFilesService, insertProductImagesService, detailsService, createCostRevisionService, getCostRevisionListService, uploadCostRevisionService, getCostRevisionDocumentDetails, downloadCostRevisionService, updateCostRevisionStatusService, getDashboardProductStatusService, deleteProductImageService, getCostRevisionApprovedDetails, getStoreAssortmentService } from "./product.service";

export const getProductList: IController = async (req: any, res: any) => {
    try {
        const { limit, offset } = getPagination(req);
        const { departments, classes, subClass } = req.query;
        if (subClass?.length > 0) {
            if (!departments?.length) {
                return apiResponse.error(res, httpStatusCodes.BAD_REQUEST, 'Please select department');
            }
            if (!classes?.length) {
                return apiResponse.error(res, httpStatusCodes.BAD_REQUEST, 'Please select class');
            }
        } else if (classes?.length > 0 && !departments?.length) {
            return apiResponse.error(res, httpStatusCodes.BAD_REQUEST, 'Please select department');
        }
        const data: any = await getProductListService(
            limit,
            offset,
            req.query.size,
            parseInt(req.query.page as string),
            await getRoleWiseData(req.currentUser, db),
            req,
        );
        if (req.query.isExporting) {
            if (data?.code === 0) {
                return apiResponse.error(res, httpStatusCodes.BAD_REQUEST, data?.message || 'No data found');
            }
            const sheetData = [
                {
                    sheetName: 'Product List',
                    columns: [
                        { header: 'Product Code', key: 'product_code', width: 20 },
                        { header: 'Short Description', key: 'product_short_desc', width: 30 },
                        { header: 'Long Description', key: 'product_full_desc', width: 30 },
                        { header: 'Barcode', key: 'barcode', width: 30 },
                        { header: 'Supplier Code', key: 'supplier_code', width: 20 },
                        { header: 'Supplier Name', key: 'vendor_name', width: 30 },
                        { header: 'Status', key: 'status', width: 20 },
                        { header: 'Department', key: 'department', width: 20 },
                        { header: 'Class', key: 'class', width: 20 },
                        { header: 'Subclass', key: 'subclass', width: 20 },
                        { header: 'Product Type', key: 'product_type', width: 20 },
                        { header: 'Created On', key: 'created_on', width: 20 },
                        { header: 'Brand Code', key: 'brand_code', width: 20 },
                        { header: 'Weight', key: 'weight', width: 10 },
                        { header: 'Height', key: 'height', width: 10 },
                        { header: 'Width', key: 'width', width: 10 },
                        { header: 'Depth', key: 'depth', width: 10 },
                        { header: 'Buying UOM', key: 'buying_uom', width: 20 },
                        { header: 'Selling UOM', key: 'selling_uom', width: 20 },
                    ],
                    rows: data?.data || [],
                },
            ];

            sheetData.push({
                sheetName: 'Filters',
                columns: [
                    { header: 'Filter Name', key: 'filterName', width: 20 },
                    { header: 'Filter Value', key: 'filterValue', width: 30 },
                ],
                rows: [
                    { filterName: 'search', filterValue: req.query.search },
                    { filterName: 'supplier status', filterValue: req.query.supplierStatus },
                    { filterName: 'supplier codes', filterValue: req.query.supplierCodes?.join(', ') },
                    { filterName: 'start date', filterValue: req.query.startDate },
                    { filterName: 'end date', filterValue: req.query.endDate },
                    { filterName: 'sort', filterValue: req.query.sort },
                    { filterName: 'order', filterValue: req.query.order },
                    { filterName: 'product codes', filterValue: req.query.productCodes?.join(', ') },
                    { filterName: 'product status', filterValue: req.query.productStatus },
                    { filterName: 'product type', filterValue: req.query.productType?.join(', ') },
                ],
            });

            const workbook = generateExcelWorkbook(sheetData);
            const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
            const filename = `Product_Download_${timestamp}.xlsx`;
            sheetData.forEach((sheet, index) => {
                const worksheet = workbook.getWorksheet(index + 1);
                const headerRow = worksheet.getRow(1);
                headerRow.eachCell((cell) => {
                    cell.fill = {
                        type: 'pattern',
                        pattern: 'solid',
                        fgColor: { argb: '000080' },
                    };
                    cell.font = {
                        bold: true,
                        color: { argb: 'FFFFFF' },
                    };
                    cell.alignment = {
                        horizontal: 'center',
                        vertical: 'middle',
                    };
                });
                headerRow.commit();
            });
            return await sendExcelFile(res, workbook, filename);
        }
        apiResponse.result(res, data, httpStatusCodes.OK);
    } catch (error) {
        console.log("🚀 ~ getSupplierList:IController= ~ error:", error)
        return apiResponse.error(res, 400, "Something went wrong");
    }
};

export const getFilterList: IController = async (req: any, res: any) => {
    try {
        const role = await getRoleWiseData(req.currentUser, db);
        
        const data: any = await getFilterListService(req, role);
        if (data?.code === 0) {
            return apiResponse.error(res, httpStatusCodes.BAD_REQUEST, data?.message || 'No data found');
        }
        apiResponse.result(res, data, httpStatusCodes.OK);
    } catch (error) {
        console.log("🚀 ~ getFilterList:IController= ~ error:", error);
        return apiResponse.error(res, 400, "Something went wrong");
    }
};

export const uploadProductFiles = async (req: any, res: any) => {
    try {
        const data = await uploadProductFilesService(req);
        if (data?.length) {
            await insertProductImagesService(req.body.productCode, data);
        }
        apiResponse.result(res, data, httpStatusCodes.OK);
    } catch (error) {
        console.log("🚀 ~ uploadProductFiles ~ error:", error);
        apiResponse.error(res, 400, error.message || "Something went wrong");
    }
}

export const getProductDetails: IController = async (req: any, res: any) => {
    try {
        const data: any = await detailsService(req.params.productCode, await getRoleWiseData(req.currentUser, db));
        if (!data) {
            return apiResponse.error(res, httpStatusCodes.BAD_REQUEST, data?.message || 'No data found');
        }
        apiResponse.result(res, data, httpStatusCodes.OK);
    } catch (error) {
        console.log("🚀 ~ getProductDetails:IController= ~ error:", error);
        return apiResponse.error(res, 400, "Something went wrong");
    }
};

export const createCostRevision: IController = async (req: any, res: any) => {
    try {
        const role = await getRoleWiseData(req.currentUser, db);
        if (role?.role !== ROLES.VENDOR) {
            return apiResponse.error(res, httpStatusCodes.BAD_REQUEST, 'You are not authorized to perform this action, Please login as supplier');
        }
        const uploaded = await uploadCostRevisionService(req.file);
        req.body.file_name = uploaded?.name;
        req.body.unique_file_name = uploaded?.uniqueName;
        const data: any = await createCostRevisionService(req, role);
        if (data?.code === 0) {
            return apiResponse.error(res, httpStatusCodes.BAD_REQUEST, data?.message || 'Failed to create cost revision');
        }
        apiResponse.result(res, data, httpStatusCodes.CREATED);
    } catch (error) {
        console.log("🚀 ~ createCostRevision:IController= ~ error:", error);
        return apiResponse.error(res, 400, "Something went wrong");
    }
};

export const getCostRevisionList: IController = async (req: any, res: any) => {
    try {
        const role = await getRoleWiseData(req.currentUser, db);
        const { limit, offset } = getPagination(req);
        const data: any = await getCostRevisionListService(
            limit,
            offset,
            req.query.size,
            parseInt(req.query.page as string),
            role,
            req
        );
        if (data?.code === 0) {
            return apiResponse.error(res, httpStatusCodes.BAD_REQUEST, data?.message || 'No data found');
        }
        if (req.query.isExporting) {
            if (data?.code === 0) {
                return apiResponse.error(res, httpStatusCodes.BAD_REQUEST, data?.message || 'No data found');
            }
            const sheetData = [
                {
                    sheetName: 'Cost Revision List',
                    columns: [
                        { header: 'ID', key: 'id', width: 10 },
                        { header: 'Supplier Code', key: 'supplier_code', width: 20 },
                        // { header: 'Remarks', key: 'remarks', width: 50 },
                        { header: 'Initiate Date', key: 'initiate_date', width: 20 },
                        { header: 'File Name', key: 'file_name', width: 30 },
                        // { header: 'Unique File Name', key: 'unique_file_name', width: 30 },
                    ],
                    rows: data?.data || [],
                },
            ];

            sheetData.push({
                sheetName: 'Filters',
                columns: [
                    { header: 'Filter Name', key: 'filterName', width: 20 },
                    { header: 'Filter Value', key: 'filterValue', width: 30 },
                ],
                rows: [
                    { filterName: 'Search', filterValue: req.query.search },
                    { filterName: 'Supplier Codes', filterValue: req.query.supplierCodes?.join(', ') },
                    { filterName: 'Start Date', filterValue: req.query.startDate },
                    { filterName: 'End Date', filterValue: req.query.endDate },
                ],
            });

            const workbook = generateExcelWorkbook(sheetData);
            const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
            const filename = `Cost_Revision_Request_Download_${timestamp}.xlsx`;
            sheetData.forEach((sheet, index) => {
                const worksheet = workbook.getWorksheet(index + 1);
                const headerRow = worksheet.getRow(1);
                headerRow.eachCell((cell) => {
                    cell.fill = {
                        type: 'pattern',
                        pattern: 'solid',
                        fgColor: { argb: '000080' },
                    };
                    cell.font = {
                        bold: true,
                        color: { argb: 'FFFFFF' },
                    };
                    cell.alignment = {
                        horizontal: 'center',
                        vertical: 'middle',
                    };
                });
                headerRow.commit();
            });
            return await sendExcelFile(res, workbook, filename);
        }
        apiResponse.result(res, data, httpStatusCodes.OK);
    } catch (error) {
        console.log("🚀 ~ getCostRevisionList:IController= ~ error:", error);
        return apiResponse.error(res, 400, "Something went wrong");
    }
};

// while approval need to upload file in cost revision
// download file
export const downloadDocumentFile: IController = async (req: any, res: any) => {
    try {
        const role = await getRoleWiseData(req.currentUser, db);

        if (![ROLES.VENDOR, ROLES.ADMIN, ROLES.BUYER, ROLES.STORE_MANAGER, ROLES.DEPARTMENT].includes(role?.role)) {
            return apiResponse.error(res, 400, "You are not authorized to perform this action");
        }

        const documentData = await getCostRevisionDocumentDetails(req.params.fileName);

        let supplierCodes = role?.supplier_codes?.split(',');

        if (role?.role === ROLES.VENDOR && !supplierCodes.includes(documentData?.supplier_code)) {
            return apiResponse.error(res, 400, "This document is not associated with your account");
        }
        const Body: any = await downloadCostRevisionService(documentData.unique_file_name);

        res.setHeader('Content-Disposition', `attachment; filename="${documentData.file_name}"`);
        res.setHeader('Content-Type', Body.contentType || 'application/octet-stream');
        Body.pipe(res);
    } catch (error) {
        console.log("🚀 ~ constdownloadDocumentFile:IController= ~ error:", error);
        return apiResponse.error(res, 400, "Something went wrong");
    }
};

export const approvedDownloadFile: IController = async (req: any, res: any) => {
    try {
        const role = await getRoleWiseData(req.currentUser, db);

        if (![ROLES.VENDOR, ROLES.ADMIN, ROLES.STORE_MANAGER, ROLES.DEPARTMENT].includes(role?.role)) {
            return apiResponse.error(res, 400, "You are not authorized to perform this action");
        }

        const documentData = await getCostRevisionApprovedDetails(req.params.fileName);

        const Body: any = await downloadCostRevisionService(documentData.approval_unique_file_name);

        res.setHeader('Content-Disposition', `attachment; filename="${documentData.approval_file_name}"`);
        res.setHeader('Content-Type', Body.contentType || 'application/octet-stream');
        Body.pipe(res);
    } catch (error) {
        console.log("🚀 ~ approvedDownloadFile:IController= ~ error:", error);
        return apiResponse.error(res, 400, "Something went wrong");
    }
};

export const updateCostRevisionStatus: IController = async (req: any, res: any) => {
    try {
        const role = await getRoleWiseData(req.currentUser, db);
        if (![ROLES.DEPARTMENT].includes(role?.role)) {
            return apiResponse.error(res, httpStatusCodes.BAD_REQUEST, 'You are not authorized to perform this action, Please login as department');
        }
        const data: any = await updateCostRevisionStatusService(req, role);
        if (data?.code === 0) {
            return apiResponse.error(res, httpStatusCodes.BAD_REQUEST, data?.message || 'Failed to update cost revision status');
        }
        apiResponse.result(res, data, httpStatusCodes.OK);
    } catch (error) {
        console.log("🚀 ~ updateCostRevisionStatus:IController= ~ error:", error);
        return apiResponse.error(res, 400, "Something went wrong");
    }
};

export const getDashboardProductStatus: IController = async (req: any, res: any) => {
    try {
        const data: any = await getDashboardProductStatusService(await getRoleWiseData(req.currentUser, db));
        if (data?.code === 0) {
            return apiResponse.error(res, httpStatusCodes.BAD_REQUEST, data?.message || 'No data found');
        }
        apiResponse.result(res, data, httpStatusCodes.OK);
    } catch (error) {
        console.log("🚀 ~ getDashboardProductStatus:IController= ~ error:", error);
        return apiResponse.error(res, 400, "Something went wrong");
    }
};

export const deleteProductImage: IController = async (req: any, res: any) => {
    try {
        const { imageName } = req.params;
        const data: any = await deleteProductImageService(imageName, await getRoleWiseData(req.currentUser, db));
        if (data?.code === 0) {
            return apiResponse.error(res, httpStatusCodes.BAD_REQUEST, data?.message || 'Failed to delete product image');
        }
        apiResponse.result(res, data, httpStatusCodes.OK);
    } catch (error) {
        console.log("🚀 ~ deleteProductImage:IController= ~ error:", error);
        return apiResponse.error(res, 400, "Something went wrong");
    }
};

export const uploadCostRevisionByBuyer: IController = async (req: any, res: any) => {
    try {
        const role = await getRoleWiseData(req.currentUser, db);
        if (role?.role !== ROLES.DEPARTMENT) {
            return apiResponse.error(res, httpStatusCodes.BAD_REQUEST, 'You are not authorized to perform this action, please login as department');
        }
        const uploaded = await uploadCostRevisionService(req.file);
        if (!uploaded) {
            return apiResponse.error(res, httpStatusCodes.BAD_REQUEST, 'Failed to upload cost revision file');
        }
        apiResponse.result(res, uploaded, httpStatusCodes.OK);
    } catch (error) {
        console.log("🚀 ~ uploadCostRevision:IController= ~ error:", error);
        return apiResponse.error(res, 400, "Something went wrong");
    }
};

export const getStoreAssortment: any = async (req: any, res: any) => {
    try {
        const { limit, offset } = getPagination(req);
        const role = await getRoleWiseData(req.currentUser || { role: 1, userId: 1 }, db);
        const data: any = await getStoreAssortmentService(
            limit,
            offset,
            req.query.size,
            parseInt(req.query.page as string),
            role,
            req,
        );
        if (req.query.isExporting) {
            if (data?.code === 0) {
                return apiResponse.error(res, httpStatusCodes.BAD_REQUEST, data?.message || 'No data found');
            }
            const sheetData = [
                {
                    sheetName: 'Store Assortment List',
                    columns: [
                        { header: 'Product Code', key: 'product_code', width: 20 },
                        { header: 'Full Description', key: 'product_full_desc', width: 30 },
                        { header: 'Store Code', key: 'store_code', width: 20 },
                        { header: 'Store Name', key: 'store_name', width: 30 },
                        { header: 'Supplier Code', key: 'supplier_code', width: 20 },
                        { header: 'Supplier Name', key: 'supplier_name', width: 30 },
                        { header: 'Product Status', key: 'product_status', width: 20 },
                        { header: 'Selling Cost UOM', key: 'selling_cost_uom', width: 20 },
                        { header: 'Buying Cost UOM', key: 'buying_cost_uom', width: 20 },
                        { header: 'Barcode', key: 'barcode', width: 30 },
                        { header: 'Orderable Flag', key: 'orderable_flag', width: 20 },
                    ],
                    rows: data?.data || [],
                },
            ];

            sheetData.push({
                sheetName: 'Filters',
                columns: [
                    { header: 'Filter Name', key: 'filterName', width: 20 },
                    { header: 'Filter Value', key: 'filterValue', width: 30 },
                ],
                rows: [
                    { filterName: 'search', filterValue: req.query.search },
                    { filterName: 'supplier codes', filterValue: req.query.supplierCodes?.join(', ') },
                    { filterName: 'sort', filterValue: req.query.sort },
                    { filterName: 'order', filterValue: req.query.order },
                    { filterName: 'product codes', filterValue: req.query.productCodes?.join(', ') },
                    { filterName: 'Store codes', filterValue: req.query.storeCodes?.join(', ') },
                    { filterName: 'Orderable Flag', filterValue: req.query.orderableFlag },

                ],
            });

            const workbook = generateExcelWorkbook(sheetData);
            const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
            const filename = `Product_Download_${timestamp}.xlsx`;
            sheetData.forEach((sheet, index) => {
                const worksheet = workbook.getWorksheet(index + 1);
                const headerRow = worksheet.getRow(1);
                headerRow.eachCell((cell) => {
                    cell.fill = {
                        type: 'pattern',
                        pattern: 'solid',
                        fgColor: { argb: '000080' },
                    };
                    cell.font = {
                        bold: true,
                        color: { argb: 'FFFFFF' },
                    };
                    cell.alignment = {
                        horizontal: 'center',
                        vertical: 'middle',
                    };
                });
                headerRow.commit();
            });
            return await sendExcelFile(res, workbook, filename);
        }
        apiResponse.result(res, data, httpStatusCodes.OK);
    } catch (error) {
        console.log("🚀 ~ storeAssortmentService:IController= ~ error:", error);
        return apiResponse.error(res, 400, "Something went wrong");
    }
};