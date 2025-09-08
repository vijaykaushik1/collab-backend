import db from "../../../../db";
import { SoHeader, SoLine, SupplierMaster, Buyer, StoreMaster, ProductMaster } from "../../../../db/models";
import { getPagingData } from "../../../../utils/pagination";
import config from "../../../../config/global.constants";
const { COMMON_PAGE_NO, COMMON_PAGE_SIZE, EMAIL_S3_TEMPLATE, MAX_EXPORT_LIMIT_ROWS, ROLES } = config;
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { sendEmailWithCsv } from "../../../../utils/apiUtils";
import { suggestedOrderApprovalEmail } from "../../../../views/emailTemplates/suggestionOrder/suggestedOrderApproval";
import { suggestedOrderRejectionEmail } from "../../../../views/emailTemplates/suggestionOrder/suggestedOrderRejection";
import s3 from "../../../../config/s3.config";

export const fetchStoreProductVendorInfoRaw = async (storeCode: string, supplierCode: string, productCode: string) => {
    const storeQuery = `
        SELECT 
            sm.store_description AS store_name
        FROM 
            store_masters sm
        WHERE 
            sm.store_code = :storeCode;
    `;

    const productQuery = `
        SELECT 
            pm.product_full_desc AS product_name, unique_product_code as upc, buying_uom
        FROM 
            product_masters pm
        WHERE 
            pm.product_code = :productCode;
    `;

    const vendorQuery = `
        SELECT 
            sp.supplier_company_name AS vendor_name
        FROM 
            supplier_masters sp
        WHERE 
            sp.supplier_code = :supplierCode;
    `;

    // Execute all three queries in parallel
    const [storeResult] = await db.sequelize.query(storeQuery, {
        replacements: { storeCode },
        type: db.sequelize.QueryTypes.SELECT,
    });

    const [productResult] = await db.sequelize.query(productQuery, {
        replacements: { productCode },
        type: db.sequelize.QueryTypes.SELECT,
    });

    const [vendorResult] = await db.sequelize.query(vendorQuery, {
        replacements: { supplierCode },
        type: db.sequelize.QueryTypes.SELECT,
    });

    // Combine the results into a single object
    return {
        store_name: storeResult ? storeResult.store_name : null,
        product_name: productResult ? productResult.product_name : null,
        upc: productResult ? productResult.upc : null,
        buying_uom: productResult ? productResult.buying_uom : null,
        vendor_name: vendorResult ? vendorResult.vendor_name : null,
    };
};


export const fetchValidStoreCodes = async (storeCodes: string[]): Promise<string[]> => {
    const query = `
        SELECT 
            sm.store_code 
        FROM 
            store_masters sm
        WHERE 
            sm.store_code IN (:storeCodes);
    `;

    const results = await db.sequelize.query(query, {
        replacements: { storeCodes },
        type: db.sequelize.QueryTypes.SELECT,
    });

    return results.map((result: any) => result.store_code);
};


export const fetchValidProductCodes = async (
    productCodes: string[],
    supplierCodes: string[]
): Promise<Record<string, string>> => {
    const query = `
        SELECT 
            pm.product_code, pm.supplier_code 
        FROM 
            product_masters pm
        WHERE 
            pm.product_code IN (:productCodes) AND pm.supplier_code IN (:supplierCodes);
    `;

    const results = await db.sequelize.query(query, {
        replacements: { productCodes, supplierCodes },
        type: db.sequelize.QueryTypes.SELECT,
    });

    return results.reduce((acc: Record<string, string>, result: any) => {
        acc[result.product_code] = result.supplier_code;
        return acc;
    }, {});
};


export const insertOrderSuggestions = async (headers: Array<any>, lines: Array<any>, role: any, remarks?: Array<string>) => {
    await db.sequelize.transaction(async (transaction: any) => {
        for (const header of headers) {
            // Create a header entry
            const createdHeader = await SoHeader.create({
                supplierCode: header.supplierCode,
                storeCode: header.storeCode,
                remarks: Array.isArray(remarks) ? remarks.map((remark: string) => {
                    return { type: 'vendor', userId: role.userId, user_name: role.user_name, message: remark, created_at: new Date() };
                }) : {},
            }, { transaction });
            // Log the lines being filtered
            const linesForHeader = lines.filter(line => {
                return line.supplierCode === header.supplierCode && line.storeCode === header.storeCode;
            });

            // Insert associated line entries
            for (const line of linesForHeader) {
                await SoLine.create({
                    soId: createdHeader.id, // Assume SoHeader has an `id` primary key
                    qty: line.qty,
                    productCode: line.productCode,
                    upcCode: line.upcCode
                }, { transaction });
            }
        }
    });

};


export const fetchOrderSuggestions = async (limit: number, offset: number, order: { column: string, direction: string }, search: string, filter: any, role: any, page: number = COMMON_PAGE_NO, size: number = COMMON_PAGE_SIZE) => {
    const { suggestion_ids, storeCodes, supplierCodes, start_date, end_date, list_type } = filter;
    const { store_codes, supplier_codes, role: userRole } = role;
    const columnMappings: { [key: string]: string } = {
        id: 'sh.id',
        created_at: 'sh.created_at',
        supplier_code: 'sh.supplier_code',
        store_code: 'sh.store_code',
        store_description: 'sm.store_description',
        supplier_company_name: 'sp.supplier_company_name',
        status: 'sh.status',
    };
    const orderColumn = columnMappings[order.column] || 'sh.created_at';
    const orderDirection = order.direction.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

    let where = ``;
    where += list_type === 'pending' ? ` AND sh.status='pending' ` : ``;
    where += list_type === 'approved' ? ` AND sh.status IN ('rejected', 'approved') ` : ``;
    where += search ? `AND (sh.supplier_code LIKE :search OR sm.store_description LIKE :search OR sp.supplier_company_name LIKE :search)` : ``;
    where += storeCodes?.length ? `AND sh.store_code IN (:storeCodes)` : ``;
    where += supplierCodes?.length ? `AND sh.supplier_code IN (:supplierCodes)` : ``;
    where += suggestion_ids?.length ? `AND sh.id IN (:suggestionIds)` : ``;
    where += start_date ? `AND DATE(sh.created_at) >= :startDate` : ``;
    where += end_date ? `AND DATE(sh.created_at) <= :endDate` : ``;
    where += userRole == ROLES.STORE_MANAGER ? `AND sh.store_code IN (${store_codes})` : ``;
    where += userRole == ROLES.VENDOR ? `AND sh.supplier_code IN (${supplier_codes})` : ``;


    const query = `
        SELECT 
            sh.id, DATE(sh.created_at) as created_at, sh.supplier_code, sh.store_code, 
            sm.store_description, sp.supplier_company_name, sh.status
        FROM 
            so_header sh
        INNER JOIN store_masters as sm ON sh.store_code = sm.store_code
        INNER JOIN supplier_masters as sp ON sh.supplier_code = sp.supplier_code
        WHERE 
            sh.deleted_at IS NULL ${where}                
        ORDER BY ${orderColumn} ${orderDirection}
        LIMIT :limit OFFSET :offset;
    `;

    const countQuery = `
        SELECT 
            COUNT(*) as total
        FROM 
            so_header sh
        INNER JOIN store_masters as sm ON sh.store_code = sm.store_code
        INNER JOIN supplier_masters as sp ON sh.supplier_code = sp.supplier_code
        WHERE 
            sh.deleted_at IS NULL ${where}
    `;

    const results = await db.sequelize.query(query, {
        replacements: {
            limit,
            offset,
            search: `%${search}%`,
            storeCodes: storeCodes,
            supplierCodes: supplierCodes,
            suggestionIds: suggestion_ids,
            startDate: start_date,
            endDate: end_date
        },
        type: db.sequelize.QueryTypes.SELECT,
    });

    const countResults = await db.sequelize.query(countQuery, {
        replacements: {
            search: `%${search}%`,
            storeCodes: storeCodes,
            supplierCodes: supplierCodes,
            suggestionIds: suggestion_ids,
            startDate: start_date,
            endDate: end_date
        },
        type: db.sequelize.QueryTypes.SELECT,
    });

    return getPagingData(results, countResults, page, size);
}

export const exportOrderSuggestionsService = async (role: any, req: any) => {
    const counts: any = await countFetchOrders(role, req);
    if (counts?.code === 1 && (counts?.data?.header > MAX_EXPORT_LIMIT_ROWS || counts?.data?.line > MAX_EXPORT_LIMIT_ROWS)) {
        return { code: 0, message: `Please narrow down your filters as number of rows exceeded beyond downloadable limit ${MAX_EXPORT_LIMIT_ROWS}` };
    }

    const { sort, order, search, suggestion_ids, storeCodes, supplierCodes, start_date, end_date, list_type, isHeaderOnly } = req.query;
    const { store_codes, supplier_codes, role: userRole } = role;
    const columnMappings: { [key: string]: string } = {
        id: 'sh.id',
        created_at: 'sh.created_at',
        supplier_code: 'sh.supplier_code',
        store_code: 'sh.store_code',
        store_description: 'sm.store_description',
        supplier_company_name: 'sp.supplier_company_name',
        status: 'sh.status',
    };
    const orderColumn = columnMappings[sort] || 'sh.created_at';
    const orderDirection = order?.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

    let where = ``;
    where += list_type === 'pending' ? ` AND sh.status='pending' ` : ``;
    where += list_type === 'approved' ? ` AND sh.status IN ('rejected', 'approved') ` : ``;
    where += search ? `AND (sh.supplier_code LIKE :search OR sm.store_description LIKE :search OR sp.supplier_company_name LIKE :search)` : ``;
    where += storeCodes?.length ? `AND sh.store_code IN (:storeCodes)` : ``;
    where += supplierCodes?.length ? `AND sh.supplier_code IN (:supplierCodes)` : ``;
    where += suggestion_ids?.length ? `AND sh.id IN (:suggestionIds)` : ``;
    where += start_date ? `AND DATE(sh.created_at) >= :startDate` : ``;
    where += end_date ? `AND DATE(sh.created_at) <= :endDate` : ``;
    where += userRole == ROLES.STORE_MANAGER ? `AND sh.store_code IN (${store_codes})` : ``;
    where += userRole == ROLES.VENDOR ? `AND sh.supplier_code IN (${supplier_codes})` : ``;

    const headerQuery = `
        SELECT 
            sh.id, DATE(sh.created_at) as created_at, sh.supplier_code, sh.store_code, 
            sm.store_description, sp.supplier_company_name, sh.status
        FROM 
            so_header sh
        LEFT JOIN store_masters as sm ON sh.store_code = sm.store_code
        LEFT JOIN supplier_masters as sp ON sh.supplier_code = sp.supplier_code
        WHERE 
            sh.deleted_at IS NULL ${where}                
        ORDER BY ${orderColumn} ${orderDirection}
    `;

    const lineQuery = `
        SELECT 
            sl.so_id, sl.product_code, sl.upc_code, sl.qty, 
            pm.product_full_desc as product_description,
            pm.buying_uom, pol.po_total_qty
        FROM 
            so_line sl
        INNER JOIN so_header sh ON sh.id = sl.so_id
        LEFT JOIN store_masters as sm ON sh.store_code = sm.store_code
        LEFT JOIN supplier_masters as sp ON sh.supplier_code = sp.supplier_code
        LEFT JOIN product_masters as pm ON pm.product_code = sl.product_code
        LEFT JOIN po_headers as poh ON poh.po_notes2 = sh.id
        LEFT JOIN po_lines as pol ON pol.po_number = poh.po_number AND pol.product_code = sl.product_code
        WHERE 
            sh.deleted_at IS NULL ${where}
            ORDER BY ${orderColumn} ${orderDirection}
    `;
    const data: any = {};
    const header = await db.sequelize.query(headerQuery, {
        replacements: {
            search: `%${search}%`,
            storeCodes: storeCodes,
            supplierCodes: supplierCodes,
            suggestionIds: suggestion_ids,
            startDate: start_date,
            endDate: end_date
        },
        type: db.sequelize.QueryTypes.SELECT,
    });
    data.header = header;
    if (isHeaderOnly) {
        return { code: 1, message: 'Data found', data }
    }
    const line = await db.sequelize.query(lineQuery, {
        replacements: {
            search: `%${search}%`,
            storeCodes: storeCodes,
            supplierCodes: supplierCodes,
            suggestionIds: suggestion_ids,
            startDate: start_date,
            endDate: end_date
        },
        type: db.sequelize.QueryTypes.SELECT,
    });
    data.line = line;
    return { code: 1, message: 'Data found', data }
}

export const countFetchOrders = async (role: any, req: any) => {
    const { search, suggestion_ids, storeCodes, supplierCodes, start_date, end_date, list_type, isHeaderOnly } = req.query;
    const { store_codes, supplier_codes, role: userRole } = role;

    let where = ``;
    where += list_type === 'pending' ? ` AND sh.status='pending' ` : ``;
    where += list_type === 'approved' ? ` AND sh.status IN ('rejected', 'approved') ` : ``;
    where += search ? `AND (sh.supplier_code LIKE :search OR sm.store_description LIKE :search OR sp.supplier_company_name LIKE :search)` : ``;
    where += storeCodes?.length ? `AND sh.store_code IN (:storeCodes)` : ``;
    where += supplierCodes?.length ? `AND sh.supplier_code IN (:supplierCodes)` : ``;
    where += suggestion_ids?.length ? `AND sh.id IN (:suggestionIds)` : ``;
    where += start_date ? `AND DATE(sh.created_at) >= :startDate` : ``;
    where += end_date ? `AND DATE(sh.created_at) <= :endDate` : ``;
    where += userRole == ROLES.STORE_MANAGER ? `AND sh.store_code IN (${store_codes})` : ``;
    where += userRole == ROLES.VENDOR ? `AND sh.supplier_code IN (${supplier_codes})` : ``;

    const headerQuery = `
        SELECT 
            COUNT(*) as total
        FROM 
            so_header sh
        LEFT JOIN store_masters as sm ON sh.store_code = sm.store_code
        LEFT JOIN supplier_masters as sp ON sh.supplier_code = sp.supplier_code
        WHERE 
            sh.deleted_at IS NULL ${where}
    `;

    const lineQuery = `
        SELECT 
            COUNT(*) as total
        FROM so_line sl
        INNER JOIN so_header sh
        LEFT JOIN product_masters as pm ON pm.product_code = sl.product_code
        LEFT JOIN po_headers as poh ON poh.po_notes2 = sh.id
        LEFT JOIN po_lines as pol ON pol.po_number = poh.po_number AND pol.product_code = sl.product_code
        WHERE 
            sh.deleted_at IS NULL ${where}       
    `;

    const data: any = {};

    const header = await db.sequelize.query(headerQuery, {
        replacements: {
            search: `%${search}%`,
            storeCodes: storeCodes,
            supplierCodes: supplierCodes,
            suggestionIds: suggestion_ids,
            startDate: start_date,
            endDate: end_date
        },
        type: db.sequelize.QueryTypes.SELECT,
    });

    data.header = header?.[0].total || 0;

    if (isHeaderOnly) {
        return { code: 1, message: 'Counts are found', data }
    }

    const line = await db.sequelize.query(lineQuery, {
        replacements: {
            search: `%${search}%`,
            storeCodes: storeCodes,
            supplierCodes: supplierCodes,
            suggestionIds: suggestion_ids,
            startDate: start_date,
            endDate: end_date
        },
        type: db.sequelize.QueryTypes.SELECT,
    });

    data.line = line?.[0].total || 0;

    return { code: 1, message: 'Counts are found', data }
}



export const fetchOrderSuggestionsDetails = async (so_id: number, role?: any) => {

    const query = `
        SELECT 
            sh.id, sh.created_at, sh.supplier_code, sh.store_code, 
            sm.store_description, sp.supplier_company_name, sh.status, poh.po_number, sh.remarks            
        FROM 
            so_header sh
        INNER JOIN store_masters as sm ON sh.store_code = sm.store_code
        INNER JOIN supplier_masters as sp ON sh.supplier_code = sp.supplier_code
        LEFT JOIN po_headers as poh ON poh.po_notes2 = sh.id
        WHERE 
            sh.deleted_at IS NULL AND sh.id = :soId
            ${role?.role ?
            (role.role === ROLES.VENDOR ? ` AND sh.supplier_code IN (${role.supplier_codes})` :
                (role.role === ROLES.STORE_MANAGER ? ` AND sh.store_code IN (${role.store_codes})` : ``)) : ``};
    `;

    const so_header = await db.sequelize.query(query, {
        replacements: {
            soId: so_id
        },
        type: db.sequelize.QueryTypes.SELECT,
    });

    const query2 = `
        SELECT 
            sl.id, sl.product_code, sl.upc_code, sl.qty, 
            pm.product_full_desc as product_description,
            pm.buying_uom, pol.po_total_qty
        FROM 
            so_line as sl
        INNER JOIN product_masters as pm ON pm.product_code = sl.product_code
        INNER JOIN so_header as sh ON sh.id = sl.so_id
        LEFT JOIN po_headers as poh ON poh.po_notes2 = sh.id
        LEFT JOIN po_lines as pol ON pol.po_number = poh.po_number AND pol.product_code = sl.product_code
        WHERE 
            sl.deleted_at IS NULL AND sl.so_id = :soId;
    `;

    const so_line = await db.sequelize.query(query2, {
        replacements: {
            soId: so_header?.[0]?.id || null
        },
        type: db.sequelize.QueryTypes.SELECT,
    });

    return { so_header: so_header[0], so_line };
}

export const changeStatusService = async (so_id: number, status: "pending" | "approved" | "rejected", role: any, remarks?: string[]) => {
    const soHeader = await SoHeader.findByPk(so_id);
    if (!soHeader) {
        throw new Error("Order suggestion not found");
    }

    let existingRemarks: any[] = Array.isArray(soHeader.remarks) ? soHeader.remarks : [];
    let newRemarks = [...existingRemarks];
    if (remarks && Array.isArray(remarks)) {
        remarks.forEach((remark: string) => {
            const newRemark = {
                type: 'buyer',
                userId: role.userId,
                user_name: role.user_name,
                message: remark,
                created_at: new Date(),
            };
            newRemarks.push(newRemark);
        });
    }
    const statusUpdate = await SoHeader.update({ status, remarks: newRemarks }, { where: { id: so_id } });
    const supplierData = await SupplierMaster.findOne({ where: { supplierCode: soHeader.supplierCode }, attributes: ['supplierCompanyName', 'supplierEmail', 'supplierAttribute2'] });
    const buyer = await Buyer.findOne({ where: { code: supplierData?.supplierAttribute2 }, attributes: ['description'] });
    const store = await StoreMaster.findOne({ where: { storeCode: soHeader.storeCode }, attributes: ['storeDescription'] });
    const allSupplierUser = await db.sequelize.query(
        `SELECT u.id, u.email, u.emails, u.first_name as firstName, u.middle_name as middleName, u.last_name as lastName 
        FROM users u 
        JOIN user_supplier us ON u.id = us.userId 
        WHERE us.supplier_code = :supplierCode AND u.role = 3 AND u.active = 1`,
        {
            type: db.sequelize.QueryTypes.SELECT,
            replacements: {
                supplierCode: soHeader?.supplierCode
            }
        }
    );
    if (status === 'approved') {
        for (const user of allSupplierUser) {
            if (!user?.email) continue;
            await sendEmailWithCsv(user.email, 'Order Suggestion Approved', suggestedOrderApprovalEmail({
                suggestionId: so_id,
                buyerName: buyer.description,
                supplierName: supplierData.supplierCompanyName,
                storeName: store.storeDescription
            }, {
                'prince_logo': `${EMAIL_S3_TEMPLATE}/prince-logo.png`,
                'et_banner': `${EMAIL_S3_TEMPLATE}/et-banner.jpg`,
                'check_circle': `${EMAIL_S3_TEMPLATE}/check_circle.jpg`
            }), null, null, null,
                user?.emails ? user.emails.split(',').map((e: string) => e.trim()) : null);
        }
    }

    if (status === 'rejected') {
        for (const user of allSupplierUser) {
            if (!user?.email) continue;
            await sendEmailWithCsv(user.email, 'Order Suggestion Rejected', suggestedOrderRejectionEmail({
                suggestionId: so_id,
                buyerName: buyer.description,
                supplierName: supplierData.supplierCompanyName,
                storeName: store.storeDescription
            }, {
                'prince_logo': `${EMAIL_S3_TEMPLATE}/prince-logo.png`,
                'et_banner': `${EMAIL_S3_TEMPLATE}/et-banner.jpg`,
                'check_circle': `${EMAIL_S3_TEMPLATE}/check_circle.jpg`
            }), null, null, null,
                user?.emails ? user.emails.split(',').map((e: string) => e.trim()) : null);
        }
    }
    return statusUpdate;

}

export const downloadOrderSuggestionFileService = async (Key: any) => {
    const downloadParams = {
        Bucket: process.env.AWS_S3_BUCKET_NAME,  // replace with process.env.AWS_S3_BUCKET_NAME if environment variable is used
        Key,
    };

    const { Body } = await s3.send(new GetObjectCommand(downloadParams));
    return Body;
};

export const createTemplateService: any = async (role: any, body: any) => {
    const { store_codes, supplier_codes } = role;
    const rStoreCodes = store_codes ? store_codes.split(',') : null;
    const rSupplierCodes = supplier_codes ? supplier_codes.split(',') : null;
    const { supplierCode, storeCodes, productCodes, productDescObj, productUpcObj, productSubDepartment, isSelectedAll } = body;
    if (!rSupplierCodes.includes(supplierCode.toString())) {
        return { code: 0, message: `${supplierCode} Supplier is not assigned to you.`, data: supplierCode };
    }
    const supplierInDB = await SupplierMaster.findOne({ where: { supplierCode }, attributes: ["supplierCompanyName"] });
    if (!supplierInDB) {
        return { code: 0, message: `${supplierCode} does not exist.`, data: supplierCode }
    }
    const storesInDB = await StoreMaster.findAll({
        attributes: ["storeCode", "storeDescription"],
        where: { storeCode: storeCodes, ...(rStoreCodes?.length && { storeCode: rStoreCodes }) },
    });
    const existingStoreCodes = storesInDB?.map(store => store.storeCode);
    const storeMapObj: any = {};
    storesInDB.forEach(store => { storeMapObj[store.storeCode] = store.storeDescription; });
    // Find missing store codes   
    const missingStoreCodes = storeCodes?.filter((code: any) => !existingStoreCodes.includes(code.toString()));


    if (missingStoreCodes?.length) {
        return { code: 0, message: 'Store codes does not exist.', data: missingStoreCodes, type: 'storeCodeDoesNotExist' };
    }

    const productDescObj2: any = {};
    const productUpcObj2: any = {};
    const productSubDepartment2: any = {}
    if (!isSelectedAll) {
        const productsInDB = await ProductMaster.findAll({
            attributes: ["productCode", "productShortDesc", "productStatus", "uniqueProductCode", "productLevelId"],
            where: { productCode: productCodes, supplierCode, ...(rSupplierCodes?.length && { supplierCode: rSupplierCodes }) },
        });

        let productQuery = `SELECT pm.product_code as productCode, plm.description2 as subDepartment FROM product_masters as pm INNER JOIN product_level_master as plm ON plm.id = pm.product_level_id WHERE plm.id IN(:productLevelId)`;

        const productSubDepResult = await db.sequelize.query(productQuery, {
            replacements: {
                productLevelId: productsInDB.map(item => item.productLevelId)
            },
            type: db.sequelize.QueryTypes.SELECT,
        });


        productsInDB.forEach((product: any) => {
            productDescObj2[product.productCode] = product.productShortDesc;
            productUpcObj2[product.productCode] = product.uniqueProductCode;
        })

        productSubDepResult.forEach((product: any) => {
            productSubDepartment2[product.productCode] = product.subDepartment;
        })

        // Extract product codes and statuses
        const productStatusMap = new Map(productsInDB?.map(p => [p.productCode, p.productStatus]));

        // Check if any product is Inactive ('I')
        const inactiveProducts = productCodes?.filter((code: any) => productStatusMap.get(code.toString()) === "I");

        if (inactiveProducts?.length) {
            return { code: 0, message: 'Product are inactive.', data: inactiveProducts, type: 'productsAreInactive' };
        }

        const existingProductCodes = productsInDB?.map(product => product.productCode);

        // Find missing product codes
        const missingProductCodes = productCodes?.filter((code: any) => !existingProductCodes.includes(code.toString()));

        if (missingProductCodes?.length > 0) {
            return { code: 0, message: 'Product codes does not exist.', data: missingProductCodes, type: 'productCodeDoesNotExist' };
        }
    }

    const storeProductData = storeCodes?.flatMap((store: any) =>
        productCodes?.map((product: any) => ({
            supplierCode,
            supplierName: supplierInDB?.supplierCompanyName,
            storeCode: store,
            storeName: storeMapObj[store],
            productCode: product,
            productShortDesc: !isSelectedAll ? productDescObj2[product] : productDescObj[product],
            productUpcCode: !isSelectedAll ? productUpcObj2[product] : productUpcObj[product],
            productSubDepartment: !isSelectedAll ? productSubDepartment2[product] : productSubDepartment[product],
            suggestedQuantity: "", // Blank value
        }))
    );
    return { code: 1, message: 'Combination created successfully.', data: storeProductData }
}

export const getProductListService = async (
    role?: any,
    req?: any,
) => {
    try {
        const { supplier_codes } = role;
        const { search, sort, order, productStatus, supplierCodes, productCodes, startDate, endDate, departments, classes, subClass, productType } = req?.body;
        // departments, classes, subClass, productType
        const columnMappings: { [key: string]: string } = {
            product_code: 'pm.product_code',
            product_short_desc: 'pm.product_short_desc',
            product_full_desc: 'pm.product_full_desc',
            supplier_code: 'pm.supplier_code',
            vendor_name: 'sm.supplier_company_name',
            department: 'plm.code1',
            class: 'plm.code2',
            subclass: 'plm.code3',
            product_type: 'pm.product_type',
            created_on: 'pm.created_on',
            brand_code: 'pm.brand_code',
            weight: 'pm.weight',
            height: 'pm.height',
            width: 'pm.width',
            depth: 'pm.depth',
            buying_uom: 'pm.buying_uom',
            selling_uom: 'pm.selling_uom',
            barcode: 'pm.barcode',
        };

        const orderColumn = columnMappings[sort] || 'pm.product_short_desc';
        const orderDirection = order?.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

        let whereFilter = " WHERE 1=1 AND (pim.is_default = 1 OR pim.is_default IS NULL) AND pim.deleted_at IS NULL ";
        if (search) {
            whereFilter += ` AND (                
                pm.product_short_desc LIKE :search OR 
                pm.product_code LIKE :search OR 
                sm.supplier_code LIKE :search OR 
                sm.supplier_company_name LIKE :search OR 
                CASE WHEN pm.active = 'A' THEN 'Active' WHEN pm.active = 'N' THEN 'New' ELSE 'Inactive' END LIKE :search OR 
                plm.description1 LIKE :search OR 
                plm.description2 LIKE :search OR 
                plm.description3 LIKE :search OR 
                plm.description4 LIKE :search OR 
                DATE_FORMAT(pm.created_on, '%Y-%m-%d') LIKE :search
            ) `;
        }

        (supplierCodes) && (whereFilter += ` AND pm.supplier_code IN (:supplierCodes) `);

        (productCodes.length) && (whereFilter += ` AND pm.product_code IN (:productCodes) `);

        (startDate && endDate) && (whereFilter += ` AND pm.created_on BETWEEN :startDate AND :endDate `);

        departments && (whereFilter += ` AND plm.code1 IN (:departments) `);

        classes && (whereFilter += ` AND plm.code2 IN (:classes) `);

        subClass && (whereFilter += ` AND plm.code3 IN (:subClass) `);

        productType && (whereFilter += ` AND pm.product_type IN (:productType) `);

        whereFilter += supplier_codes ? ` AND pm.supplier_code IN (${supplier_codes}) ` : ``;

        productStatus && (whereFilter += ` AND IF(pm.product_status IN ('A', 'N'), 'Active', 'Inactive') = :productStatus `);

        let query = `
            SELECT pm.product_code, pm.product_short_desc, pm.unique_product_code, plm.description2 as sub_department
            FROM product_masters as pm
            LEFT JOIN supplier_masters as sm ON pm.supplier_code = sm.supplier_code
            LEFT JOIN product_level_master as plm ON pm.product_level_id = plm.id
            LEFT JOIN product_images as pim ON pim.product_code = pm.product_code
        `;
        query += ` ${whereFilter !== "" ? whereFilter : ""} `;
        query += ` GROUP BY pm.product_code `;
        query += ` ORDER BY ${orderColumn} ${orderDirection} LIMIT ${MAX_EXPORT_LIMIT_ROWS + 1}`;

        const result = await db.sequelize.query(query, {
            type: db.sequelize.QueryTypes.SELECT,
            replacements: {
                search: `%${search}%`, productCodes, productStatus, supplierCodes, startDate, endDate, departments, classes, subClass, productType
            }
        });
        const productDescObj: any = {};
        const productUpcObj: any = {};
        const productSubDepartment: any = {};
        result.forEach((product: any) => {
            productDescObj[product.product_code] = product.product_short_desc;
            productUpcObj[product.product_code] = product.unique_product_code;
            productSubDepartment[product.product_code] = product.sub_department;
        })
        return {
            productCode: result.map((product: any) => product.product_code),
            productDescObj,
            productUpcObj,
            productSubDepartment
        };
    } catch (error) {
        throw error;
    }
};