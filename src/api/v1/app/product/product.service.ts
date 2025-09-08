import { GetObjectCommand, PutObjectCommand, ObjectCannedACL, DeleteObjectCommand } from "@aws-sdk/client-s3";
import { v4 as uuidv4 } from 'uuid';
import path from "path";
import db from "../../../../db";
import { ProductImages, CostRevisionRequest } from "../../../../db/models";
import { getPagingData } from "../../../../utils/pagination";
import config from "../../../../config/global.constants";
const { COMMON_PAGE_SIZE, COMMON_PAGE_NO, MAX_EXPORT_LIMIT_ROWS, ROLES, MODULE_LOAD_TIMESTAMP, PRODUCT_IMAGE_URL, EMAIL_S3_TEMPLATE } = config;
import { deleteFileFromS3 } from '../../../../middlewares/multerConfig';
import { streamToBuffer } from '../../../../utils/apiUtils';
import { costRevisionApprovalEmail } from "../../../../views/emailTemplates/costRevision/costRevisionApprovalEmail";
import { sendEmailWithCsv } from "../../../../utils/apiUtils";
import moment from "moment";
import s3 from "../../../../config/s3.config";

// supplier_attribute7 is supplier_type
export const getProductListService = async (
    limit: number,
    offset = 10,
    size = COMMON_PAGE_SIZE,
    page = COMMON_PAGE_NO,
    role?: any,
    req?: any,
) => {
    try {
        const { supplier_codes, department_codes } = role;

        const { search, sort, order, productStatus, supplierCodes, productCodes, startDate, endDate, isExporting, departments, classes, subClass, productType, listType } = req?.query;
        // departments, classes, subClass, productType
        const columnMappings: { [key: string]: string } = {
            product_short_desc: 'pm.product_short_desc',
            product_code: 'pm.product_code',
            supplier_code: 'pm.supplier_code',
            supplier_company_name: 'pm.supplier_company_name',
            buyer_code: 'pm.supplier_attribute2',
            buyer_name: 'byr.name',
            address: "CONCAT(pm.supplier_address1, ',', pm.supplier_address2, ',',pm.supplier_city, ',',pm.supplier_country)",
            supplier_email: 'pm.supplier_email',
            status: "IF(pm.active=1, 'Active', 'Inactive')",
            supplier_type: 'pm.supplier_attribute7',
            created_at: 'pm.created_on',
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

        (productCodes) && (whereFilter += ` AND pm.product_code IN (:productCodes) `);

        (startDate && endDate) && (whereFilter += ` AND pm.created_on BETWEEN :startDate AND :endDate `);

        departments && (whereFilter += ` AND plm.code1 IN (:departments) `);

        classes && (whereFilter += ` AND plm.code2 IN (:classes) `);

        subClass && (whereFilter += ` AND plm.code3 IN (:subClass) `);

        productType && (whereFilter += ` AND pm.product_type IN (:productType) `);

        whereFilter += supplier_codes ? ` AND pm.supplier_code IN (${supplier_codes}) ` : ``;

        whereFilter += department_codes ? ` AND plm.code1 IN (${department_codes}) ` : ``;

        productStatus && (whereFilter += ` AND IF(pm.product_status IN ('A', 'N'), 'Active', 'Inactive') = :productStatus `);

        (listType && listType === 'OrderSuggestion') && (whereFilter += ` AND JSON_UNQUOTE(JSON_EXTRACT(pm.product_attr, '$.prodAttribute5')) != 'CS'`);

        let countQuery = `SELECT COUNT(DISTINCT pm.product_code) as total FROM product_masters as pm LEFT JOIN supplier_masters as sm ON pm.supplier_code = sm.supplier_code LEFT JOIN product_level_master as plm ON pm.product_level_id = plm.id LEFT JOIN product_images as pim ON pim.product_code = pm.product_code `;

        countQuery += ` ${whereFilter !== "" ? whereFilter : ""}`;

        const totalResult = await db.sequelize.query(countQuery, {
            type: db.sequelize.QueryTypes.SELECT,
            replacements: {
                search: `%${search}%`, productCodes, productStatus, supplierCodes, startDate, endDate, departments, classes, subClass, productType
            }
        });

        if (isExporting && totalResult[0]?.total > MAX_EXPORT_LIMIT_ROWS) {
            return { code: 0, message: `Please narrow down your filters as number of rows exceeded beyond downloadable limit ${MAX_EXPORT_LIMIT_ROWS}` };
        }

        let query = `
            SELECT pm.product_code,  pm.product_short_desc, pm.product_full_desc,  sm.supplier_code, sm.supplier_company_name AS vendor_name, CASE WHEN pm.product_status = 'A' THEN 'Active' WHEN pm.product_status = 'N' THEN 'New' ELSE 'Inactive' END AS status, plm.description1 as department, plm.description2 as class, plm.description3 as subclass, plm.description4 as product_type, DATE_FORMAT(pm.created_on, '%Y-%m-%d') as created_on, pm.brand_code, pm.weight, pm.height, pm.width, pm.depth, pm.buying_uom, pm.selling_uom, pm.unique_product_code as barcode, (CASE WHEN pim.id IS NOT NULL AND pim.is_default = 1 THEN CONCAT('${PRODUCT_IMAGE_URL}/', pim.image) ELSE NULL END) as thumbnail_image
            FROM product_masters as pm
            LEFT JOIN supplier_masters as sm ON pm.supplier_code = sm.supplier_code
            LEFT JOIN product_level_master as plm ON pm.product_level_id = plm.id
            LEFT JOIN product_images as pim ON pim.product_code = pm.product_code
        `;
        query += ` ${whereFilter !== "" ? whereFilter : ""} `;
        query += ` GROUP BY pm.product_code, pm.product_short_desc, sm.supplier_code, sm.supplier_company_name, pm.active, plm.description1, plm.description2, plm.description3, plm.description4, pm.created_on, pm.brand_code, pm.weight, pm.height, pm.width, pm.depth, pm.buying_uom, pm.selling_uom, pm.unique_product_code, pim.id, pim.image `;
        query += ` ORDER BY ${orderColumn} ${orderDirection}`;

        if (!isExporting) query += ` LIMIT :limit OFFSET :offset`;

        const result = await db.sequelize.query(query, {
            type: db.sequelize.QueryTypes.SELECT,
            replacements: {
                limit, offset, search: `%${search}%`, productCodes, productStatus, supplierCodes, startDate, endDate, departments, classes, subClass, productType
            }
        });

        if (isExporting) {
            return { code: 1, message: `Data found successfully.`, data: result };
        }

        return getPagingData(result, totalResult, page, size);
    } catch (error) {
        throw error;
    }
};
export const getFilterListService = async (req: any, role: any) => {
    const { departments, classes, subClasses, productTypes } = req.query;
    const { department_codes } = role;

    let query = '';
    let replacements: any = {};
    let filterType = '';

    if (!departments) {
        query = `SELECT plm.code1 as code, plm.description1 as description FROM product_level_master as plm LEFT JOIN product_masters as pm ON pm.product_level_id = plm.id`;
        query += department_codes ? ` WHERE plm.code1 IN (${department_codes})` : ``;
        filterType = 'departments';
    } else if (departments && !classes) {
        query = `SELECT plm.code2 as code, plm.description2 as description FROM product_level_master as plm LEFT JOIN product_masters as pm ON pm.product_level_id = plm.id WHERE plm.code1 IN (:departments)`;
        query += department_codes ? ` AND plm.code1 IN (${department_codes})` : ``;
        replacements.departments = departments;
        filterType = 'classes';
    } else if (departments && classes && !subClasses) {
        query = `SELECT plm.code3 as code, plm.description3 as description FROM product_level_master as plm LEFT JOIN product_masters as pm ON pm.product_level_id = plm.id WHERE plm.code1 IN (:departments) AND plm.code2 IN (:classes)`;
        query += department_codes ? ` AND plm.code1 IN (${department_codes})` : ``;
        replacements.departments = departments;
        replacements.classes = classes;
        filterType = 'subClasses';
    } else if (departments && classes && subClasses && !productTypes) {
        query = `SELECT plm.code4 as code, plm.description4 as description FROM product_level_master as plm LEFT JOIN product_masters as pm ON pm.product_level_id = plm.id WHERE plm.code1 IN (:departments) AND plm.code2 IN (:classes) AND plm.code3 IN (:subClasses)`;
        query += department_codes ? ` AND plm.code1 IN (${department_codes})` : ``;
        replacements.departments = departments;
        replacements.classes = classes;
        replacements.subClasses = subClasses;
        filterType = 'productTypes';
    }

    if (role.role === ROLES.VENDOR) {
        query += ` AND pm.supplier_code IN (${role.supplier_codes})`;
    }

    query += ` GROUP BY ${filterType === 'departments' ? 'plm.code1, plm.description1' : filterType === 'classes' ? 'plm.code2, plm.description2' : filterType === 'subClasses' ? 'plm.code3, plm.description3' : 'plm.code4, plm.description4'}`;
    const result = await db.sequelize.query(query, {
        type: db.sequelize.QueryTypes.SELECT,
        replacements
    });

    return { filterType, data: result };
};

export const uploadProductFilesService = async (req: any) => {
    const uploadedFiles: any[] = [];
    const folderName = "products";

    // Check if files are uploaded
    if (req.files && Array.isArray(req.files)) {
        for (const file of req.files) {
            const fileExtension = path.extname(file.originalname);
            const uniqueFileName = `${uuidv4()}-${MODULE_LOAD_TIMESTAMP}${fileExtension}`;

            const getCommand = new GetObjectCommand({
                Bucket: process.env.AWS_S3_BUCKET_NAME,
                Key: file.key,
            });

            const { Body }: any = await s3.send(getCommand);
            const fileContent = await streamToBuffer(Body);
            const uploadParams = {
                Bucket: process.env.AWS_S3_BUCKET_PRODUCT_IMAGE,
                Key: `${folderName}/${uniqueFileName}`,
                Body: fileContent,
                ContentType: file.mimetype,
                // ACL: "public-read" as ObjectCannedACL,
            };

            // Upload the file to S3
            await s3.send(new PutObjectCommand(uploadParams));

            // Collect uploaded file details
            uploadedFiles.push({
                uniqueName: uniqueFileName,
                name: file.originalname,
                type: file.mimetype.split("/")[1],
                size: file.size,
                path: `${folderName}/${uniqueFileName}`
            });

            // Remove the file from the local filesystem after uploading
            // removeUploadedFile(file.path);
            await deleteFileFromS3(file.location);
        }
    }
    return uploadedFiles;
};
// export const generateThumbnail = async (filePath: string, thumbnailPath: string, width: number, height: number) => {
//     try {
//         await sharp(filePath)
//             .resize(width, height)
//             .toFile(thumbnailPath);
//         return { code: 1, message: "Thumbnail generated successfully." };
//     } catch (error) {
//         throw error;
//     }
// };

export const insertProductImagesService = async (productCode: string, images: any) => {
    try {
        // Check if there are existing images for the product
        const existingImages = await ProductImages.findAll({
            where: { productCode }
        });

        // If no existing images, set the first image as default
        if (existingImages.length === 0 && images.length > 0) {
            images[0].isDefault = true;
        }

        // Insert images in bulk
        const imageRecords = images
            .filter((image: any) => image?.uniqueName)
            .map((image: any) => ({
                productCode,
                image: image.uniqueName,
                isDefault: image.isDefault || 0
            }));

        await ProductImages.bulkCreate(imageRecords);
        return { code: 1, message: "Images inserted successfully." };
    } catch (error) {
        throw error;
    }
};

export const detailsService = async (productCode: string, role: any) => {
    const { role: userRole, supplier_codes, department_codes } = role;

    let query = `SELECT pm.product_code, pm.product_short_desc, pm.product_full_desc, sm.supplier_code, sm.supplier_company_name AS vendor_name, CASE WHEN pm.product_status = 'A' THEN 'Active' WHEN pm.product_status = 'N' THEN 'New' ELSE 'Inactive' END as status, plm.description1 as department, plm.description2 as class, plm.description3 as subclass, plm.description4 as product_type, DATE_FORMAT(pm.created_on, '%Y-%m-%d') as created_on, pm.brand_code, pm.weight, pm.height, pm.width, pm.depth, pm.buying_uom, pm.selling_uom, pm.unique_product_code as barcode, (CASE WHEN pim.id IS NOT NULL THEN CONCAT('${PRODUCT_IMAGE_URL}/', pim.image) ELSE NULL END) as thumbnail_image, 
    JSON_UNQUOTE(JSON_EXTRACT(pm.product_attr, '$.prod_attribute2')) as ordering_type, 
    JSON_UNQUOTE(JSON_EXTRACT(pm.product_attr, '$.prod_attribute3')) as best_seller, 
    JSON_UNQUOTE(JSON_EXTRACT(pm.product_attr, '$.prod_attribute4')) as promotion_pack,
    pm.product_type as master_product_type, pm.private_label_flag as parent_flag, pm.standard_pack, pm.inner_pack, if(pm.return_policy, 'Yes', 'No') as return_policy
            FROM product_masters as pm
            LEFT JOIN supplier_masters as sm ON pm.supplier_code = sm.supplier_code
            LEFT JOIN product_level_master as plm ON pm.product_level_id = plm.id 
            LEFT JOIN product_images as pim ON pim.product_code = pm.product_code
            WHERE pm.product_code = :productCode AND (pim.is_default = 1 OR pim.is_default IS NULL) AND pim.deleted_at IS NULL `;
    const replacements: any = { productCode };
    if (supplier_codes) query += ` AND pm.supplier_code IN (${supplier_codes})`;
    if (department_codes) query += ` AND plm.code1 IN (${department_codes})`;
    query += ` GROUP BY pm.product_code, pm.product_short_desc, sm.supplier_code, sm.supplier_company_name, pm.active, plm.description1, plm.description2, plm.description3, plm.description4, pm.created_on, pm.brand_code, pm.weight, pm.height, pm.width, pm.depth, pm.buying_uom, pm.selling_uom, pm.unique_product_code, pim.id, pim.image, pm.product_attr, pm.product_type, pm.private_label_flag, pm.standard_pack, pm.inner_pack, pm.return_policy `;
    query += ` LIMIT 1`;
    const [result] = await db.sequelize.query(query, {
        type: db.sequelize.QueryTypes.SELECT,
        replacements
    });

    let additionalAttributesQuery = `SELECT ptm.code, ptm.description FROM product_attr_mapping as pam INNER JOIN product_attr_master as ptm ON ptm.id = pam.product_attr_id WHERE pam.product_code = :productCode`;
    const additionalAttributes = await db.sequelize.query(additionalAttributesQuery, {
        type: db.sequelize.QueryTypes.SELECT,
        replacements
    });
    if (result) result.additionalAttributes = additionalAttributes;

    let productAttributesQuery = `SELECT pm1.product_code as parent_product_code, pm1.product_short_desc as parent_product_description, pm2.product_code as child_product_code, pm2.product_short_desc as child_product_description FROM product_set_attr_dim as psad INNER JOIN product_masters as pm1 ON pm1.product_code = psad.pack_code INNER JOIN product_masters as pm2 ON pm2.product_code = psad.component_code WHERE psad.pack_code = :productCode`;
    const productAttributes = await db.sequelize.query(productAttributesQuery, {
        type: db.sequelize.QueryTypes.SELECT,
        replacements
    });
    if (result) result.productAttributes = productAttributes;

    const images = await ProductImages.findAll({
        where: { productCode },
        attributes: ['image', 'isDefault'],
        raw: true
    });
    if (result) {
        result.images = images.map(image => ({
            ...image,
            imageName: image.image,
            image: `${PRODUCT_IMAGE_URL}/${image.image}`
        }));
    }

    let productVendorCostQuery = `SELECT pvc.product_code, pvc.supplier_code, sm.supplier_company_name, pvc.store_code, stm.store_description, ROUND(pvc.vendor_cost, 2) as vendor_cost, pvc.orderable_flag, ROUND(pvc.vendor_cost_buying_oum, 2) as vendor_cost_buying_oum FROM product_vendor_cost_dim as pvc INNER JOIN supplier_masters as sm ON sm.supplier_code = pvc.supplier_code INNER JOIN store_masters as stm ON stm.store_code = pvc.store_code WHERE pvc.product_code = :productCode`;
    const productVendorCost = await db.sequelize.query(productVendorCostQuery, {
        type: db.sequelize.QueryTypes.SELECT,
        replacements
    });
    if (result) result.productVendorCost = productVendorCost;

    let upcQuery = `SELECT pud.product_upc_code as upc_barcode, pud.product_upc_type  FROM product_upc_dim as pud WHERE pud.product_code = :productCode`;
    const upcList = await db.sequelize.query(upcQuery, {
        type: db.sequelize.QueryTypes.SELECT,
        replacements
    });
    if (result) result.upcList = upcList;


    let vendorAllowanceQuery = `SELECT pva.vendor_allowance, pva.sku_allowance, pva.store_code, alm.description as allowance_type, ROUND(pva.allowance_amount, 2) as allowance_amount, ROUND(pva.allowance_percentage, 2) as allowance_percentage FROM product_vendor_allowance as pva INNER JOIN allowance_master as alm ON alm.id = pva.allowance_id WHERE pva.product_code = :productCode `;
    if (userRole === ROLES.VENDOR) vendorAllowanceQuery += ` AND pva.supplier_code IN (${supplier_codes})`;
    const allowanceInfo = await db.sequelize.query(vendorAllowanceQuery, {
        type: db.sequelize.QueryTypes.SELECT,
        replacements
    });
    if (result) result.allowanceInfo = allowanceInfo;

    return result;
}

// supplier_code	remarks	initiate_date	file_name	unique_file_name	status	
export const createCostRevisionService = async (req: any, role: any) => {
    const { supplier_codes: roleSupplierCodes } = role;
    const supplierCodes = roleSupplierCodes?.split(",");
    const { supplier_code, remarks, initiate_date, file_name, unique_file_name } = req.body;
    req.body.unique_file_name = req.file.filename;
    if (!supplierCodes?.includes(req.body.supplier_code)) {
        return { code: 0, message: "You are not authorized to perform this action." };
    }
    const remarksData = remarks ? remarks.map((remark: string) => ({
        type: role.role,
        userId: role.userId,
        user_name: role.user_name,
        message: remark,
        created_at: new Date()
    })) : [];

    const insertQuery = `
        INSERT INTO cost_revision_request (supplier_code, remarks, initiate_date, file_name, unique_file_name)
        VALUES (:supplier_code, :remarks, :initiate_date, :file_name, :unique_file_name)
    `;

    await db.sequelize.query(insertQuery, {
        replacements: { supplier_code, remarks: JSON.stringify(remarksData), initiate_date, file_name, unique_file_name },
        type: db.sequelize.QueryTypes.INSERT
    });

    return { code: 1, message: "Cost revision request created successfully." };
}

export const getCostRevisionListService = async (
    limit: number,
    offset = 10,
    size = COMMON_PAGE_SIZE,
    page = COMMON_PAGE_NO,
    role?: any,
    req?: any,
) => {
    try {
        const { role: userRole, supplier_codes } = role;

        const { search, sort, order, status, costRevisionIds, supplierCodes, startDate, endDate, listType, isExporting } = req?.query;
        const columnMappings: { [key: string]: string } = {
            id: 'crr.id',
            initiate_date: 'crr.initiate_date',
            file_name: 'crr.file_name',
            unique_file_name: 'crr.unique_file_name',
            created_at: 'crr.created_at',
        };

        const orderColumn = columnMappings[sort] || 'crr.id';
        const orderDirection = order?.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

        let whereFilter = " WHERE 1=1 ";
        if (search) {
            whereFilter += ` AND (                
                crr.supplier_code LIKE :search OR 
                crr.remarks LIKE :search OR 
                DATE_FORMAT(crr.initiate_date, '%Y-%m-%d') LIKE :search OR 
                crr.file_name LIKE :search OR 
                crr.unique_file_name LIKE :search                
            ) `;
        }

        (supplierCodes) && (whereFilter += ` AND crr.supplier_code IN (:supplierCodes) `);

        (costRevisionIds) && (whereFilter += ` AND crr.id IN (:costRevisionIds) `);

        (startDate && endDate) && (whereFilter += ` AND crr.created_at BETWEEN :startDate AND :endDate `);

        supplier_codes && (whereFilter += ` AND crr.supplier_code IN (${supplier_codes}) `);


        whereFilter += listType === 'review' ? ` AND crr.status='pending' ` : ``;
        whereFilter += listType === 'view' ? ` AND crr.status IN ('rejected', 'approved') ` : ``;
        let countQuery = `SELECT COUNT(*) as total
            FROM cost_revision_request as crr
            LEFT JOIN supplier_masters as sm ON crr.supplier_code = sm.supplier_code `;

        countQuery += ` ${whereFilter !== "" ? whereFilter : ""}`;

        const totalResult = await db.sequelize.query(countQuery, {
            type: db.sequelize.QueryTypes.SELECT,
            replacements: {
                search: `%${search}%`, status, costRevisionIds, supplierCodes, startDate, endDate
            }
        });

        if (isExporting && totalResult[0]?.total > MAX_EXPORT_LIMIT_ROWS) {
            return { code: 0, message: `Please narrow down your filters as number of rows exceeded beyond downloadable limit ${MAX_EXPORT_LIMIT_ROWS}` };
        }

        let query = `
            SELECT crr.id, crr.supplier_code, sm.supplier_company_name, crr.remarks, DATE_FORMAT(crr.initiate_date, '%Y-%m-%d') as initiate_date, crr.file_name, crr.unique_file_name, crr.approval_file_name, crr.approval_unique_file_name, crr.status, DATE_FORMAT(crr.created_at, '%Y-%m-%d') as created_at
            FROM cost_revision_request as crr
            LEFT JOIN supplier_masters as sm ON crr.supplier_code = sm.supplier_code
        `;

        query += ` ${whereFilter !== "" ? whereFilter : ""} `;

        query += ` ORDER BY ${orderColumn} ${orderDirection}`;

        if (!isExporting) query += ` LIMIT :limit OFFSET :offset`;

        const result = await db.sequelize.query(query, {
            type: db.sequelize.QueryTypes.SELECT,
            replacements: {
                limit, offset, search: `%${search}%`, status, costRevisionIds, supplierCodes, startDate, endDate
            }
        });

        if (isExporting) {
            return { code: 1, message: `Data found successfully.`, data: result };
        }

        return getPagingData(result, totalResult, page, size);
    } catch (error) {
        throw error;
    }
};

export const getDashboardProductStatusService = async (role: any) => {
    const { supplier_codes, department_codes } = role;
    let query = `
        SELECT 
            COUNT(*) as totalProducts,
            COUNT(CASE WHEN pm.product_status IN('A','N') THEN 1 ELSE NULL END) as activeProducts,
            COUNT(CASE WHEN pm.product_status = 'I' THEN 1 ELSE NULL END) as inactiveProducts
        FROM product_masters as pm INNER JOIN product_level_master as plm ON pm.product_level_id = plm.id
    `;
    query += ` WHERE 1=1  `;
    supplier_codes && (query += ` AND pm.supplier_code IN (${supplier_codes}) `);
    department_codes && (query += ` AND plm.code1 IN (${department_codes}) `);

    const [result] = await db.sequelize.query(query, {
        type: db.sequelize.QueryTypes.SELECT
    });
    return { code: 1, message: 'Product dashboard details fetched successfully.', data: result };
};

export const uploadCostRevisionService = async (file: any) => {
    const folderName = "cost-revision-request";
    const fileExtension = path.extname(file.originalname);
    const uniqueFileName = `${uuidv4()}-${MODULE_LOAD_TIMESTAMP}${fileExtension}`;

    const getCommand = new GetObjectCommand({
        Bucket: process.env.AWS_S3_BUCKET_NAME,
        Key: file.key,
    });

    const { Body }: any = await s3.send(getCommand);
    const fileContent = await streamToBuffer(Body);

    const uploadParams = {
        Bucket: process.env.AWS_S3_BUCKET_NAME,
        Key: `${folderName}/${uniqueFileName}`,
        Body: fileContent, // Correct: Pass file content
        ContentType: file.mimetype,
        ACL: "private" as ObjectCannedACL,
    };

    // Upload the file to the final destination
    await s3.send(new PutObjectCommand(uploadParams));

    // Return uploaded file details
    return {
        uniqueName: uniqueFileName,
        name: file.originalname,
        type: file.mimetype.split("/")[1],
        size: file.size,
        path: `${folderName}/${uniqueFileName}`,
    };
};

export const downloadCostRevisionService = async (uniqueFileName: string) => {
    const folderName = "cost-revision-request";
    const downloadParams = {
        Bucket: process.env.AWS_S3_BUCKET_NAME,  // replace with process.env.AWS_S3_BUCKET_NAME if environment variable is used
        Key: `${folderName}/${uniqueFileName}`,
    };

    const { Body } = await s3.send(new GetObjectCommand(downloadParams));
    return Body;
}

export const getCostRevisionDocumentDetails = async (fileName: string) => {
    const query = `SELECT id, supplier_code, unique_file_name, file_name, approval_file_name, approval_unique_file_name FROM cost_revision_request WHERE unique_file_name = :fileName LIMIT 1`;
    const [result] = await db.sequelize.query(query, {
        type: db.sequelize.QueryTypes.SELECT,
        replacements: { fileName }
    });
    return result;
}

export const getCostRevisionApprovedDetails = async (fileName: string) => {
    const query = `SELECT id, supplier_code, unique_file_name, file_name, approval_file_name, approval_unique_file_name FROM cost_revision_request WHERE approval_unique_file_name = :fileName LIMIT 1`;
    const [result] = await db.sequelize.query(query, {
        type: db.sequelize.QueryTypes.SELECT,
        replacements: { fileName }
    });
    return result;
}

export const updateCostRevisionStatusService = async (req: any, role: any) => {
    const { costRevisionId, status, remarks, approvalFileName, approvalUniqueFileName } = req.body;
    const costRevision = await CostRevisionRequest.findByPk(costRevisionId);
    if (!costRevision) {
        return { code: 0, message: "Cost revision request not found." };
    }
    if (costRevision.status !== 'pending') {
        return { code: 0, message: "Cost revision request status already updated." };
    }
    let existingRemarks: any[] = Array.isArray(costRevision.remarks) ? costRevision.remarks : [];
    let newRemarks: any = [...existingRemarks];
    if (remarks && Array.isArray(remarks)) {
        remarks.forEach((remark: string, index: number) => {
            newRemarks.push({
                type: role.role,
                userId: role.userId,
                user_name: role.user_name,
                message: remark,
                created_at: new Date(),
            });
        });
    }
    const updateCostRevision = await CostRevisionRequest.update({
        status,
        remarks: newRemarks,
        ...(approvalFileName && { approvalFileName }),
        ...(approvalUniqueFileName && { approvalUniqueFileName })
    },
        { where: { id: costRevisionId } }
    );

    const allSupplierUser = await db.sequelize.query(
        `SELECT u.id, u.email, u.emails, u.first_name as firstName, u.middle_name as middleName, u.last_name as lastName 
        FROM users u 
        JOIN user_supplier us ON u.id = us.userId 
        WHERE us.supplier_code = :supplierCode AND u.role = 3 AND u.active = 1`,
        {
            type: db.sequelize.QueryTypes.SELECT,
            replacements: {
                supplierCode: costRevision.supplierCode
            }
        }
    );
    if (allSupplierUser && allSupplierUser.length > 0) {
        for (const user of allSupplierUser) {
            if (!user?.email) continue;
            const supplierName = user?.firstName ? `${user.firstName} ${user.middleName ? user.middleName + ' ' : ''}${user.lastName}` : user.email;
            await sendEmailWithCsv(user.email, `Cost Revision ${status.charAt(0).toUpperCase() + status.slice(1)}.`, costRevisionApprovalEmail({
                supplierCode: costRevision.supplierCode,
                status: status,
                initiateDate: moment(costRevision.initiateDate).format('YYYY-MM-DD'),
                approvalDate: moment().format('YYYY-MM-DD'),
                supplierName
            }, {
                'prince_logo': `${EMAIL_S3_TEMPLATE}/prince-logo.png`,
                'et_banner': `${EMAIL_S3_TEMPLATE}/et-banner.jpg`,
                'check_circle': `${EMAIL_S3_TEMPLATE}/check_circle.jpg`
            }), null, null, null,
                user?.emails ? user.emails.split(',').map((e: string) => e.trim()) : null);
        }
    }
    return { code: 1, message: "Cost revision status updated successfully.", data: updateCostRevision };
}

export const deleteProductImageService = async (imageName: string, role: any) => {
    try {
        const { role: userRole, supplier_codes } = role;
        if (userRole !== ROLES.VENDOR) {
            return { code: 0, message: "You are not authorized to perform this action." };
        }
        // Find the image record
        const supplierQuery = `
            SELECT pm.product_code, pm.supplier_code, pim.image, pim.is_default
            FROM product_images as pim
            INNER JOIN product_masters as pm ON pm.product_code = pim.product_code
            WHERE pm.supplier_code IN (${supplier_codes}) AND pim.image = :imageName AND pim.deleted_at IS NULL LIMIT 1
        `;

        const [supplierProducts] = await db.sequelize.query(supplierQuery, {
            type: db.sequelize.QueryTypes.SELECT,
            replacements: { imageName }
        });

        if (!supplierProducts) {
            return { code: 0, message: "Image not found." };
        }
        const folderName = "products";
        // Delete the image from S3
        const deleteParams = {
            Bucket: process.env.AWS_S3_BUCKET_PRODUCT_IMAGE,
            Key: `${folderName}/${imageName}`,
        };
        await s3.send(new DeleteObjectCommand(deleteParams));

        // Delete the image record from the database
        await ProductImages.destroy({
            where: { image: imageName }
        });

        // If the deleted image was the default image, set the next image as default
        if (supplierProducts.is_default) {
            const nextImage = await ProductImages.findOne({
                where: { productCode: supplierProducts?.product_code },
                order: [['createdAt', 'ASC']]
            });

            if (nextImage) {
                await ProductImages.update({ isDefault: true }, {
                    where: { id: nextImage.id }
                });
            }
        }

        return { code: 1, message: "Image deleted successfully." };
    } catch (error) {
        throw error;
    }
};

export const getStoreAssortmentService = async (
    limit: number,
    offset = 10,
    size = COMMON_PAGE_SIZE,
    page = COMMON_PAGE_NO,
    role?: any,
    req?: any
) => {
    try {
        const { role: userRole, supplier_codes, store_codes, department_codes } = role;

        const { search, sort, order, productStatus, supplierCodes, storeCodes, orderableFlag, productCodes, isExporting, } = req?.query;

        const columnMappings: { [key: string]: string } = {
            product_code: 'pvc.product_code',
            product_full_desc: 'pm.product_full_desc',
            store_code: 'pvc.store_code',
            store_name: 'stm.store_description',
            supplier_code: 'pvc.supplier_code',
            supplier_name: 'sm.supplier_company_name',
            product_status: "(CASE WHEN pm.product_status = 'A' THEN 'Active' WHEN pm.product_status = 'N' THEN 'New' ELSE 'Inactive' END)",
            selling_cost_uom: 'pvc.vendor_cost',
            buying_cost_uom: 'pvc.vendor_cost_buying_oum',
            buying_uom: 'pm.buying_uom',
            selling_uom: 'pm.selling_uom',
            barcode: 'pm.unique_product_code',
            orderable_flag: 'pvc.orderable_flag',
        };

        const orderColumn = columnMappings[sort] || 'pm.product_short_desc';
        const orderDirection = order?.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

        let whereFilter = " WHERE 1=1 ";
        if (search) {
            whereFilter += ` AND (                
                pm.product_code LIKE :search OR 
                pm.product_full_desc LIKE :search OR 
                pvc.store_code LIKE :search OR 
                stm.store_description LIKE :search OR 
                pvc.supplier_code LIKE :search OR 
                sm.supplier_company_name LIKE :search OR 
                CASE WHEN pm.product_status = 'A' THEN 'Active' WHEN pm.product_status = 'N' THEN 'New' ELSE 'Inactive' END LIKE :search OR 
                pm.buying_uom LIKE :search OR 
                pm.selling_uom LIKE :search OR 
                pm.unique_product_code LIKE :search OR
                IF(pvc.orderable_flag= 1, 'Yes', 'No') LIKE :search
            ) `;
        }

        (supplierCodes) && (whereFilter += ` AND pvc.supplier_code IN (:supplierCodes) `);

        (storeCodes) && (whereFilter += ` AND pvc.store_code IN (:storeCodes) `);

        (productCodes) && (whereFilter += ` AND pvc.product_code IN (:productCodes) `);

        (orderableFlag !== undefined && orderableFlag !== null) ? (whereFilter += ` AND pvc.orderable_flag = (:orderableFlag)`) : ``;

        whereFilter += supplier_codes ? ` AND pvc.supplier_code IN (${supplier_codes}) ` : ``;
        whereFilter += store_codes ? ` AND pvc.store_code IN (${store_codes}) ` : ``;

        whereFilter += department_codes ? ` AND plm.code1 IN (${department_codes}) ` : ``;

        productStatus && (whereFilter += ` AND IF(pm.product_status IN ('A', 'N'), 'Active', 'Inactive') = :productStatus `);

        let countQuery = `SELECT 
            COUNT(DISTINCT pm.product_code) as total 
        FROM product_vendor_cost_dim as pvc 
        LEFT JOIN supplier_masters as sm ON sm.supplier_code = pvc.supplier_code
        LEFT JOIN store_masters as stm ON stm.store_code = pvc.store_code 
        LEFT JOIN product_masters as pm ON pm.product_code = pvc.product_code
        LEFT JOIN product_level_master as plm ON pm.product_level_id = plm.id 
        `;
        countQuery += ` ${whereFilter !== "" ? whereFilter : ""}`;

        const totalResult = await db.sequelize.query(countQuery, {
            type: db.sequelize.QueryTypes.SELECT,
            replacements: {
                search: `%${search}%`, productCodes, productStatus, supplierCodes, storeCodes, orderableFlag
            }
        });

        if (isExporting && totalResult[0]?.total > MAX_EXPORT_LIMIT_ROWS) {
            return { code: 0, message: `Please narrow down your filters as number of rows exceeded beyond downloadable limit ${MAX_EXPORT_LIMIT_ROWS}` };
        }

        let query = `
            SELECT 
                pvc.product_code, pm.product_full_desc, pvc.store_code, stm.store_description as store_name, pvc.supplier_code, sm.supplier_company_name AS supplier_name, (CASE WHEN pm.product_status = 'A' THEN 'Active' WHEN pm.product_status = 'N' THEN 'New' ELSE 'Inactive' END) AS product_status, pvc.vendor_cost as selling_cost_uom, pvc.vendor_cost_buying_oum as buying_cost_uom, pm.buying_uom, pm.selling_uom, pm.unique_product_code as barcode, IF(pvc.orderable_flag= 1, 'Yes', 'No') as orderable_flag
            FROM product_vendor_cost_dim as pvc 
            LEFT JOIN supplier_masters as sm ON sm.supplier_code = pvc.supplier_code
            LEFT JOIN store_masters as stm ON stm.store_code = pvc.store_code 
            LEFT JOIN product_masters as pm ON pm.product_code = pvc.product_code
            LEFT JOIN product_level_master as plm ON pm.product_level_id = plm.id
        `;
        query += ` ${whereFilter !== "" ? whereFilter : ""} `;
        query += ` GROUP BY pvc.product_code, pm.product_full_desc, pvc.store_code, stm.store_description, pvc.supplier_code, sm.supplier_company_name, pm.product_status, pvc.vendor_cost, pvc.vendor_cost_buying_oum, pm.buying_uom, pm.selling_uom, pm.unique_product_code, pvc.orderable_flag `;
        query += ` ORDER BY ${orderColumn} ${orderDirection}`;

        if (!isExporting) query += ` LIMIT :limit OFFSET :offset`;

        const result = await db.sequelize.query(query, {
            type: db.sequelize.QueryTypes.SELECT,
            replacements: {
                limit, offset, search: `%${search}%`, productCodes, productStatus, supplierCodes, storeCodes, orderableFlag
            }
        });

        if (isExporting) {
            return { code: 1, message: `Data found successfully.`, data: result };
        }

        return getPagingData(result, totalResult, page, size);
    } catch (error) {
        throw error;
    }
}