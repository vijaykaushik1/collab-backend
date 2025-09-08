import helperQuery from '../../../../utils/HelperQuery';
import { getPagination } from '../../../../utils/pagination';
import httpStatusCodes from "http-status-codes";
import apiResponse from "../../../../utils/apiResponse";
import { SupplierMaster } from "../../../../db/models";
import { fetchStoreProductVendorInfoRaw, fetchValidStoreCodes, fetchValidProductCodes, insertOrderSuggestions, fetchOrderSuggestions, fetchOrderSuggestionsDetails, changeStatusService, exportOrderSuggestionsService, downloadOrderSuggestionFileService, createTemplateService, getProductListService } from "./orderSuggestion.service";
import config from '../../../../config/global.constants';
const { EMAIL_S3_TEMPLATE, ROLES, MAX_EXPORT_LIMIT_ROWS } = config;
import db from '../../../../db/index';
import { OrderSuggestionItem } from './orderSuggestion.interface';
import { generateExcelWorkbook, streamToBuffer, retrieveXlData, sendEmailWithCsv } from "../../../../utils/apiUtils";
import { sendExcelFile, } from "../../../../utils/apiResponse";
import { deleteFileFromS3 } from "../../../../middlewares/multerConfig";
import { suggestedOrderSubmissionEmail } from "../../../../views/emailTemplates/suggestionOrder/suggestedOrderSubmission";


export const processOrderSuggestionFile = async (

    req: Express.Request | any,
    res: Express.Response | any
) => {
    try {
        const role = await helperQuery.getRoleWiseData(req.currentUser, db);
        if (role.role !== ROLES.VENDOR) {
            return apiResponse.error(res, 400, "You are not authorized to perform this action, Please login as vendor");
        }

        const validSupplierCodes = role.supplier_codes.split(',').map((code: any) => code.trim());
        if (!req?.file?.location) {
            return apiResponse.error(res, 400, "File not found");
        }
        const expectedSheetColumns = ['Vendor_Code', 'Store_Code', 'Product_Code', 'Suggested_Quantity'];
        const orderSuggestionData: any = await downloadOrderSuggestionFileService(req.file.key);
        const buffer = await streamToBuffer(orderSuggestionData);
        const rawData = await retrieveXlData(buffer);
        const sheetData = rawData[0]?.data || [];

        // Check for missing values in the expected columns
        const rowsWithMissingValues = sheetData.filter((row: any) =>
            expectedSheetColumns.some(col => col !== 'Suggested_Quantity' && !row[col])
        );
        if (rowsWithMissingValues.length > 0) {
            return apiResponse.error(res, 400, "Some rows have missing values in the expected columns");
        }

        if (sheetData.length === 0) {
            return apiResponse.error(res, 400, "Sheet has no data");
        }

        // Check if the columns in the sheet match the expected columns
        const sheetColumns = Object.keys(sheetData[0] || {});
        const missingColumns = expectedSheetColumns.filter(col => !sheetColumns.includes(col));

        if (missingColumns.length > 0) {
            return apiResponse.error(res, 400, `Missing columns in the sheet: ${missingColumns.join(', ')}`);
        }

        // Ensure Suggested_Quantity is a valid number after retrieving the data
        sheetData.forEach((row: any) => {
            row.Suggested_Quantity = Number(row.Suggested_Quantity) || 0;
        });

        // Check for invalid values
        // const rowsWithInvalidSuggestedQuantity = sheetData.filter((row: any) => row.Suggested_Quantity < 1);

        // if (rowsWithInvalidSuggestedQuantity.length > 0) {
        //     return apiResponse.error(res, 400, "Some rows have Suggested_Quantity values less than 1 or invalid.");
        // }

        // Collect unique codes for validation
        const productCodes = [...new Set(sheetData.map((item: any) => item.Product_Code))];
        const storeCodes = [...new Set(sheetData.map((item: any) => item.Store_Code))];

        // Fetch valid data for these specific codes
        const validProductCodes = await fetchValidProductCodes(productCodes, validSupplierCodes);
        const validStoreCodes = await fetchValidStoreCodes(storeCodes);

        const invalidVendorCodes: string[] = [];
        const invalidProductCodes: string[] = [];
        const invalidStoreCodes: string[] = [];

        const aggregatedData = sheetData.reduce((acc: any, item: any) => {
            const { Vendor_Code, Store_Code, Product_Code } = item;

            // Validate vendor code
            if (!validSupplierCodes.includes(Vendor_Code.toString())) {
                invalidVendorCodes.push(Vendor_Code);
                return acc;
            }

            // Validate product and store codes
            if (validProductCodes[Product_Code] !== Vendor_Code.toString()) {
                invalidProductCodes.push(Product_Code);
                return acc;
            }

            if (!validStoreCodes.includes(Store_Code.toString())) {
                invalidStoreCodes.push(Store_Code);
                return acc;
            }

            const key = `${Vendor_Code}_${Store_Code}_${Product_Code}`;
            if (!acc[key]) {
                acc[key] = {
                    Vendor_Code: item.Vendor_Code,
                    Store_Code: item.Store_Code,
                    Product_Code: item.Product_Code,
                    Total_Suggested_Quantity: 0,
                };
            }
            acc[key].Total_Suggested_Quantity += item.Suggested_Quantity;
            return acc;
        }, {} as any);

        // Handle errors if invalid codes found
        if (invalidVendorCodes.length || invalidProductCodes.length || invalidStoreCodes.length) {
            return apiResponse.error(res, 400, `Invalid codes: 
                Vendor Codes: ${invalidVendorCodes.join(', ')}, 
                Product Codes: ${invalidProductCodes.join(', ')}, 
                Store Codes: ${invalidStoreCodes.join(', ')}`);
        }

        const resultArray = Object.values(aggregatedData);
        const enrichedResults = await Promise.all(
            resultArray.map(async (item: any) => {
                const vendorInfo = await fetchStoreProductVendorInfoRaw(item.Store_Code, item.Vendor_Code, item.Product_Code);
                return {
                    ...({ vendor_code: item.Vendor_Code }),
                    ...({ store_code: item.Store_Code }),
                    ...({ product_code: item.Product_Code }),
                    ...({ qty: item.Total_Suggested_Quantity }),
                    ...vendorInfo,
                };
            })
        );

        apiResponse.result(res, enrichedResults, httpStatusCodes.OK);
        await deleteFileFromS3(req.file.location);
    } catch (error) {
        if (req.file?.path) await deleteFileFromS3(req.file.location);
        apiResponse.error(res, 400, error.message || "Invalid format of file");
    }
};

export const submitOrderSuggestion = async (
    req: Express.Request | any,
    res: Express.Response | any
) => {
    try {
        // Check the user's role
        const role = await helperQuery.getRoleWiseData(req.currentUser, db);
        if (role.role !== 'vendor') {
            return apiResponse.error(res, 400, "You are not authorized to perform this action");
        }

        // Validate and filter supplier codes
        const validSupplierCodes: string[] = role.supplier_codes.split(',').map((code: string) => code.trim());
        const { data, remarks } = req.body;

        // Filter `data` to ensure only valid supplier codes are processed
        const filteredData: OrderSuggestionItem[] = data.filter((item: OrderSuggestionItem) => validSupplierCodes.includes(item.vendor_code.toString()));

        // Group filtered data by vendor_code and store_code
        const orderGroups = filteredData.reduce((acc: any, item: OrderSuggestionItem) => {
            const key = `${item.vendor_code}-${item.store_code}`;
            if (!acc[key]) {
                acc[key] = {
                    vendor_code: item.vendor_code,
                    store_code: item.store_code,
                    remarks: remarks,
                    so_lines: []
                };
            }
            acc[key].so_lines.push({
                product_code: item.product_code,
                qty: item.qty,
                upc: item.upc
            });
            return acc;
        }, {});

        // Prepare the final arrays for insertion
        const so_headers: any[] = [];
        const so_lines: any[] = [];

        Object.values(orderGroups).forEach((group: any) => {
            so_headers.push({
                supplierCode: group.vendor_code,
                storeCode: group.store_code,
                // remarks: { 1: { type: 'vendor', userId: role.userId, user_name: role.user_name, message: data.remarks, created_at: new Date() } },
            });

            group.so_lines.forEach((line: any) => {
                so_lines.push({
                    supplierCode: group.vendor_code,
                    storeCode: group.store_code,
                    qty: line.qty,
                    productCode: line.product_code,
                    upcCode: line.upc
                });
            });
        });

        // Insert order suggestions if there's valid data
        if (so_headers.length > 0 && so_lines.length > 0) {
            await insertOrderSuggestions(so_headers, so_lines, role, remarks);
            const supplierData = await SupplierMaster.findOne({ where: { supplierCode: so_headers[0].supplierCode }, attributes: ['supplierCompanyName', 'supplierEmail', 'supplierAttribute2'] });

            const allBuyerUser = await db.sequelize.query(
                `SELECT u.id, u.email, u.emails, u.first_name as firstName, u.middle_name as middleName, u.last_name as lastName 
                    FROM users u 
                    JOIN user_buyers ub ON u.id = ub.userId 
                    WHERE ub.buyer_code = :buyerCode AND u.role = 5 AND u.active = 1`,
                {
                    type: db.sequelize.QueryTypes.SELECT,
                    replacements: {
                        buyerCode: supplierData?.supplierAttribute2
                    }
                }
            );

            for (const user of allBuyerUser) {
                if (!user?.email) continue;
                let emails: any = [];
                if (user.emails) {
                    emails = user.emails.split(',').map((email: string) => email.trim());
                }

                const buyerName = `${user.firstName}${user.middleName ? ` ${user.middleName}` : ''} ${user.lastName} `.trim();
                await sendEmailWithCsv(user.email, 'Order Suggestion Submitted', suggestedOrderSubmissionEmail({ buyerName, supplierName: supplierData.supplierCompanyName }, {
                    'prince_logo': `${EMAIL_S3_TEMPLATE}/prince-logo.png`,
                    'et_banner': `${EMAIL_S3_TEMPLATE}/et-banner.jpg`,
                    'check_circle': `${EMAIL_S3_TEMPLATE}/check_circle.jpg`
                }), null, null, null, emails);
            }
            return apiResponse.result(res, null, httpStatusCodes.OK);
        } else {
            return apiResponse.error(res, 400, "No valid supplier codes in data.");
        }
    } catch (error) {
        console.error("Error in submitOrderSuggestion:", error);
        return apiResponse.error(res, 400, error.message || "Invalid format data");
    }
};

export const getSuggestionForBuyer = async (
    req: Express.Request | any,
    res: Express.Response | any
) => {
    try {
        const role = await helperQuery.getRoleWiseData(req.currentUser, db);
        const { page, size } = req.query;
        const { limit, offset } = getPagination(req.query);
        const suggestion_ids = req.query.suggestion_ids || [];
        const storeCodes = req.query.store_codes || [];
        const supplierCodes = req.query.supplier_codes || [];
        const start_date = req.query.start_date || null;
        const end_date = req.query.end_date || null;
        const list_type = req.query.list_type || 'pending';

        // Verify if given store_codes and supplier_codes are matching according to role
        if (role.role === ROLES.VENDOR) {
            const validSupplierCodes = role.supplier_codes.split(',').map((code: any) => code.trim());
            if (!supplierCodes.every((code: any) => validSupplierCodes.includes(code))) {
                return apiResponse.error(res, 400, "Invalid supplier codes for your role");
            }
        } else if (role.role === ROLES.STORE_MANAGER) {
            const validStoreCodes = role.store_codes.split(',').map((code: any) => code.trim());
            if (!storeCodes.every((code: any) => validStoreCodes.includes(code))) {
                return apiResponse.error(res, 400, "Invalid store codes for your role");
            }
        }
        const suggestions: any = await fetchOrderSuggestions(limit, offset, { column: req.query.sort, direction: req.query.order }, req.query.search, { suggestion_ids, storeCodes, supplierCodes, start_date, end_date, list_type }, role, page, size);
        return apiResponse.result(res, suggestions, httpStatusCodes.OK);
    } catch (error) {
        console.log("🚀 ~ error:", error)
        return apiResponse.error(res, 400, "Something went wrong.");
    }
}

export const getSuggestionOrderDetails = async (
    req: Express.Request | any,
    res: Express.Response | any
) => {
    try {
        const role = await helperQuery.getRoleWiseData(req.currentUser, db);
        const data = await fetchOrderSuggestionsDetails(req.params.id, role);
        if (data) {
            return apiResponse.result(res, data, httpStatusCodes.OK);
        }
        return apiResponse.error(res, 400, 'Order Suggestion details not found');
    } catch (error) {
        console.log("🚀 ~ error:", error)
        return apiResponse.error(res, 400, error.message);
    }
}

export const changeStatus = async (
    req: Express.Request | any,
    res: Express.Response | any
) => {
    try {
        const role = await helperQuery.getRoleWiseData(req.currentUser, db);
        if (![ROLES.BUYER].includes(role?.role)) {
            return apiResponse.error(res, 400, "You are not authorized to perform this action");
        }
        const { so_header } = await fetchOrderSuggestionsDetails(req.body.id, role);
        if (!so_header) {
            return apiResponse.error(res, 400, "Order Suggestion details found");
        }
        if (so_header.status !== 'pending') {
            return apiResponse.error(res, 400, "Status can only be changed for pending suggestions");
        }
        const updatedData: any = await changeStatusService(req.body.id, req.body.status, role, req.body.remarks);
        return apiResponse.result(res, updatedData, httpStatusCodes.OK);
    } catch (error) {
        return apiResponse.error(res, 400, error.message);
    }
}

export const exportOrderSuggestions = async (
    req: Express.Request | any,
    res: Express.Response | any
) => {
    try {
        const role = await helperQuery.getRoleWiseData(req.currentUser, db);
        if (![ROLES.ADMIN, ROLES.BUYER, ROLES.VENDOR, ROLES.STORE_MANAGER].includes(role?.role)) {
            return apiResponse.error(res, 400, "You are not authorized to perform this action");
        }
        const data: any = await exportOrderSuggestionsService(role, req);
        if (data?.code === 0) {
            return apiResponse.error(res, httpStatusCodes.BAD_REQUEST, data?.message || 'No data found');
        }
        const sheetData = [
            {
                sheetName: 'SO Header',
                columns: [
                    { header: 'ID', key: 'id', width: 20 },
                    { header: 'Supplier Code', key: 'supplier_code', width: 15 },
                    { header: 'Store Code', key: 'store_code', width: 15 },
                    { header: 'Store Description', key: 'store_description', width: 30 },
                    { header: 'Supplier Company Name', key: 'supplier_company_name', width: 30 },
                    { header: 'Status', key: 'status', width: 15 },
                    { header: 'Created At', key: 'created_at', width: 20 },
                ],
                rows: data.data.header || [],
            },
        ];

        if (req.query.isHeaderOnly === false || req.query.isHeaderOnly === undefined) {
            sheetData.push({
                sheetName: 'SO Line',
                columns: [
                    { header: 'SOH ID', key: 'so_id', width: 20 },
                    { header: 'Product Code', key: 'product_code', width: 20 },
                    { header: 'UPC Code', key: 'upc_code', width: 20 },
                    { header: 'Quantity', key: 'qty', width: 15 },
                    { header: 'Product Description', key: 'product_description', width: 30 },
                    { header: 'Buying UOM', key: 'buying_uom', width: 15 },
                    { header: 'PO Total Quantity', key: 'po_total_qty', width: 20 },
                ],
                rows: data.data.line || [],
            });
        }
        const _listName = req.query.list_type == 'pending' ? 'Review' : `View`;
        sheetData.push({
            sheetName: 'Filters',
            columns: [
                { header: 'Filter Name', key: 'filterName', width: 20 },
                { header: 'Filter Value', key: 'filterValue', width: 30 },
            ],
            rows: [
                { filterName: 'list_type', filterValue: _listName },
                { filterName: 'search', filterValue: req.query.search },
                { filterName: 'poNumbers', filterValue: req.query.poNumbers?.join(', ') },
                { filterName: 'vendorCodes', filterValue: req.query.supplier_codes?.join(', ') },
                { filterName: 'storeCodes', filterValue: req.query.store_codes?.join(', ') },
                { filterName: 'startDate', filterValue: req.query.startDate },
                { filterName: 'endDate', filterValue: req.query.endDate },
            ],
        });

        const workbook = generateExcelWorkbook(sheetData);
        const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);

        const filename = `SO_${_listName}_${timestamp}.xlsx`;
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
        await sendExcelFile(res, workbook, filename);
    } catch (error) {
        // console.error("Error in exportOrderSuggestions:", error);
        return apiResponse.error(res, 400, error.message || "Failed to export order suggestions");
    }
};

export const createTemplate = async (
    req: Express.Request | any,
    res: Express.Response | any
) => {
    try {
        const role = await helperQuery.getRoleWiseData(req.currentUser, db);
        if (role.role !== ROLES.VENDOR) {
            return apiResponse.error(res, 400, "You are not authorized to perform this action, Please login as vendor");
        }

        if (req.body.isSelectedAll) {
            const { productCode, productDescObj, productUpcObj, productSubDepartment } = await getProductListService(role, req);
            req.body.productCodes = productCode;
            req.body.productDescObj = productDescObj;
            req.body.productUpcObj = productUpcObj;
            req.body.productSubDepartment = productSubDepartment;
            if (req.body.productCodes.length > MAX_EXPORT_LIMIT_ROWS) {
                return { code: 0, message: `Please narrow down your filters as number of rows exceeded beyond downloadable limit ${MAX_EXPORT_LIMIT_ROWS}` };
            }
            req.body.supplierCodes = [req.body.supplierCode];
        }
        const data = await createTemplateService(role, req.body);
        if (data?.code === 0) {
            if (['storeCodeDoesNotExist', 'productsAreInactive', 'productCodeDoesNotExist'].includes(data?.type)) {
                return apiResponse.error(res, httpStatusCodes.BAD_REQUEST, `${data?.message} ${data?.data?.toString()}`);
            }
            return apiResponse.error(res, httpStatusCodes.BAD_REQUEST, data?.message || 'No data found');
        }
        const sheetData = [
            {
                sheetName: 'Order Suggestion Template',
                columns: [
                    { header: 'Vendor_Code', key: 'supplierCode', width: 20 },
                    { header: 'Vendor_Name', key: 'supplierName', width: 35 },
                    { header: 'Store_Code', key: 'storeCode', width: 15 },
                    { header: 'Store_Name', key: 'storeName', width: 35 },
                    { header: 'Product_Code', key: 'productCode', width: 15 },
                    { header: 'Product_Description', key: 'productShortDesc', width: 35 },
                    { header: 'Bar_Code', key: 'productUpcCode', width: 30 },
                    { header: 'Suggested_Quantity', key: 'suggestedQuantity', width: 30 },
                    { header: 'Sub-Department', key: 'productSubDepartment', width: 45 }
                ],
                rows: data.data || [],
            },
        ];
        const workbook = generateExcelWorkbook(sheetData);
        const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);

        const filename = `SO_template_${timestamp}.xlsx`;

        sheetData.forEach((sheet, index) => {
            const worksheet = workbook.getWorksheet(index + 1);
            const headerRow = worksheet.getRow(1);

            // Get column indexes for red headers
            const redHeaderKeys = ['storeName', 'productShortDesc', 'productSubDepartment'];
            const redHeaderIndexes = redHeaderKeys.map(key =>
                sheet.columns.findIndex(col => col.key === key) + 1
            ).filter(index => index > 0); // Ensure valid indexes

            // Format the header row
            headerRow.eachCell((cell, colNumber) => {
                cell.fill = {
                    type: 'pattern',
                    pattern: 'solid',
                    fgColor: { argb: redHeaderIndexes.includes(colNumber) ? 'FF0000' : '000080' }, // Red or Blue
                };
                cell.font = {
                    bold: true,
                    color: { argb: 'FFFFFF' }, // White text
                };
                cell.alignment = {
                    horizontal: 'center',
                    vertical: 'middle',
                };
            });

            headerRow.commit();
        });
        await sendExcelFile(res, workbook, filename);
    } catch (error) {
        console.log("🚀 ~ error:", error)
        return apiResponse.error(res, 400, "Failed to create combination.");
    }
}