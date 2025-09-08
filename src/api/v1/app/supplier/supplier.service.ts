import { Op } from "sequelize";
import { PutObjectCommand, ObjectCannedACL, GetObjectCommand } from "@aws-sdk/client-s3";
import { v4 as uuidv4 } from "uuid";
import path from "path";
import db from "../../../../db";
import { SupplierAddresses, SupplierContacts, SupplierDocuments } from "../../../../db/models";
import { getPagingData } from "../../../../utils/pagination";
import { mapKeys, camelCase } from 'lodash';
// import HelperQuery, { userFilters2 } from "../../../../utils/HelperQuery";
import config from "../../../../config/global.constants";
const { COMMON_PAGE_SIZE, COMMON_PAGE_NO, MAX_EXPORT_LIMIT_ROWS, ROLES, MODULE_LOAD_TIMESTAMP } = config;
// import { removeUploadedFile } from '../../../../utils/apiUtils';
import { deleteFileFromS3 } from '../../../../middlewares/multerConfig';
import { streamToBuffer } from "../../../../utils/apiUtils";
import s3 from "../../../../config/s3.config";

// supplier_attribute7 is supplier_type
export const getSupplierListService = async (
    limit: number,
    offset = 10,
    size = COMMON_PAGE_SIZE,
    page = COMMON_PAGE_NO,
    role?: any,
    req?: any,
) => {
    try {
        const { role: userRole, supplier_codes } = role;

        const { search, sort, order, supplierStatus, supplierCodes, startDate, endDate, isExporting } = req?.query;
        const columnMappings: { [key: string]: string } = {
            id: 'sm.id',
            supplier_code: 'sm.supplier_code',
            supplier_company_name: 'sm.supplier_company_name',
            buyer_code: 'sm.supplier_attribute2',
            buyer_name: 'byr.name',
            address: "CONCAT(sm.supplier_address1, ',', sm.supplier_address2, ',',sm.supplier_city, ',',sm.supplier_country)",
            supplier_email: 'sm.supplier_email',
            status: "IF(sm.active=1, 'Active', 'Inactive')",
            supplier_type: 'sm.supplier_attribute7',
            created_at: 'sm.created_at',
        };

        const orderColumn = columnMappings[sort] || 'sm.id';
        const orderDirection = order?.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

        let whereFilter = " WHERE 1=1 ";
        if (search) {
            whereFilter += ` AND (
                sm.supplier_code LIKE :search OR 
                sm.supplier_company_name LIKE :search OR 
                sm.supplier_attribute2 LIKE :search OR 
                byr.name LIKE :search OR 
                CONCAT(sm.supplier_address1, ',', sm.supplier_address2, ',',sm.supplier_city, ',',sm.supplier_country) LIKE :search OR 
                sm.supplier_email LIKE :search OR 
                IF(sm.active=1, 'Active', 'Inactive') LIKE :search OR 
                DATE_FORMAT(sm.created_at, '%Y-%m-%d') LIKE :search OR
                sm.supplier_attribute7 LIKE :search
            ) `;
        }

        (supplierCodes) && (whereFilter += ` AND sm.supplier_code IN (:supplierCodes) `);

        (startDate && endDate) && (whereFilter += ` AND sm.created_at BETWEEN :startDate AND :endDate `);

        userRole === ROLES.VENDOR && (whereFilter += ` AND sm.supplier_code IN (${supplier_codes}) `);

        supplierStatus && (whereFilter += ` AND IF(sm.active=1, 'Active', 'Inactive') = :supplierStatus `);

        let countQuery = `SELECT COUNT(*) as total
            FROM supplier_masters as sm
            LEFT JOIN buyer as byr ON sm.supplier_attribute2 = byr.code `;

        countQuery += ` ${whereFilter !== "" ? whereFilter : ""}`;

        const totalResult = await db.sequelize.query(countQuery, {
            type: db.sequelize.QueryTypes.SELECT,
            replacements: {
                search: `%${search}%`, supplierStatus, supplierCodes, startDate, endDate
            }
        });
        if (isExporting && totalResult[0]?.total > MAX_EXPORT_LIMIT_ROWS) {
            return { code: 0, message: `Please narrow down your filters as number of rows exceeded beyond downloadable limit ${MAX_EXPORT_LIMIT_ROWS}` };
        }

        let query = `
            SELECT sm.id, sm.supplier_code, sm.supplier_company_name, sm.supplier_attribute2 as buyer_code, byr.name as buyer_name, CONCAT(sm.supplier_address1, ',', sm.supplier_address2, ',',sm.supplier_city, ',',sm.supplier_country) AS address, sm.supplier_email, sm.supplier_attribute7 as supplier_type, IF(sm.active=1, 'Active', 'Inactive') as status, DATE_FORMAT(sm.created_at, '%Y-%m-%d') as created_at
            FROM supplier_masters as sm
            LEFT JOIN buyer as byr ON sm.supplier_attribute2 = byr.code
        `;
        query += ` ${whereFilter !== "" ? whereFilter : ""} `;
        query += ` ORDER BY ${orderColumn} ${orderDirection}`;
        if (!isExporting) {
            query += ` LIMIT :limit OFFSET :offset`;
        }

        const result = await db.sequelize.query(query, {
            type: db.sequelize.QueryTypes.SELECT,
            replacements: {
                limit, offset, search: `%${search}%`, supplierStatus, supplierCodes, startDate, endDate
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


export const supplierDetailService = async (supplierCode: string, role: any) => {
    let query = `SELECT sm.id, sm.supplier_code, sm.supplier_company_name as company_name, sm.vendor_contact_name AS contact_name, sm.secondary_vendor,  0 as primary_supplier_code, sm.vendor_contact_name, sm.supplier_attribute2 as buyer_code, byr.name as buyer_name, sm.supplier_address1,  sm.supplier_address2, sm.supplier_city, sm.supplier_country, sm.supplier_email, sm.supplier_attribute7 as supplier_type, sm.supplier_attribute9 as beneficiary_name, sm.supplier_attribute6 as is_vat_registered, sm.supplier_attribute3 as tin_vat, if(sm.supplier_discount_product='Y', 'Yes', 'No') as per_sku_discount, if(sm.vendor_discount_overall='Y', 'Yes', 'No') as overall_discount, CONCAT(ptm.code,'-',ptm.description) as payment_term, IF(sm.active=1, 'Active', 'Inactive') as status, DATE_FORMAT(sm.created_at, '%Y-%m-%d') as created_at, sm.supplier_phone_no as mobile_number, sm.supplier_address3 as phone, sm.supplier_zip, sm.vendor_discount_per, sm.vendor_discount_amount, sm.supplier_attribute5 as return_policy, sm.supplier_attribute12 as rtv_to_ap, sm.plan_lead_time, sm.supplier_attribute12 as separate_po_allowance, if(sm.supplier_attribute15='1', 'Yes', 'No') as is_ewt, sm.supplier_attribute16 as ewt_rate, sm.supplier_attribute17 as use_matching, sm.supplier_attribute18 as vendor_matching_type, sm.supplier_attribute19 as use_credit_authorization, sm.supplier_attribute20 as always_bill_for_freight, IF(sm.secondary_vendor='Y', sm2.supplier_company_name, '') as primary_supplier_name, GROUP_CONCAT(DISTINCT plm.description1) as interested_category, sm.supplier_fax_no
    FROM supplier_masters as sm 
    LEFT JOIN buyer as byr ON sm.supplier_attribute2 = byr.code 
    LEFT JOIN payment_term_master as ptm ON ptm.code = sm.supplier_term_type
    LEFT JOIN supplier_masters as sm2 ON sm2.supplier_code = sm.primary_supplier_code   
    LEFT JOIN category_vendor_mapping as cvm ON cvm.supplier_code = sm.supplier_code
    LEFT JOIN product_level_master as plm ON plm.id = cvm.product_level_id
    WHERE sm.supplier_code = :supplierCode `;
    role?.role === ROLES.VENDOR && (query += ` AND sm.supplier_code IN (${role.supplier_codes}) `);
    query += ` GROUP BY sm.id, sm.supplier_code, sm.supplier_company_name, sm.vendor_contact_name, sm.secondary_vendor, sm.primary_supplier_code, sm.vendor_contact_name, sm.supplier_attribute2, byr.name, sm.supplier_address1, sm.supplier_address2, sm.supplier_city, sm.supplier_country, sm.supplier_email, sm.supplier_attribute7, sm.supplier_attribute9, sm.supplier_attribute6, sm.supplier_attribute3, sm.supplier_discount_product, sm.vendor_discount_overall, ptm.code, ptm.description, sm.active, sm.created_at, sm.supplier_phone_no, sm.supplier_address3, sm.supplier_zip, sm.vendor_discount_per, sm.vendor_discount_amount, sm.supplier_attribute5, sm.supplier_attribute12, sm.plan_lead_time, sm.supplier_attribute12, sm.supplier_attribute15, sm.supplier_attribute16, sm.supplier_attribute17, sm.supplier_attribute18, sm.supplier_attribute19, sm.supplier_attribute20, sm2.supplier_company_name, sm.supplier_fax_no LIMIT 1`;
    let data: any = {};
    const [supplier] = await db.sequelize.query(query, {
        type: db.sequelize.QueryTypes.SELECT,
        replacements: {
            supplierCode,
        }
    });
    data.supplier = supplier;

    if (!supplier) return { code: 0, message: 'No supplier data found.' };

    const queries = {

        brandQuery: `SELECT vbm.vendor_code as supplier_code, bm.code, bm.description FROM vendor_brand_mapping as vbm INNER JOIN brand_masters as bm ON bm.id = vbm.brand_id WHERE bm.deleted_at IS NULL AND vbm.deleted_at IS NULL AND vbm.vendor_code = :supplierCode`,

        allowanceQuery: `SELECT ams.code, va.supplier_code, va.allowance_per, va.allowance_amount FROM vendor_allowances as va INNER JOIN allowance_master as ams ON ams.id = va.allowance_id WHERE ams.deleted_at IS NULL AND va.deleted_at IS NULL AND va.supplier_code = :supplierCode`,

        addressQuery: `SELECT sa.id, sa.address_name, sa.address_line1, sa.address_line2, sa.address_line3, sa.country, sa.city, sa.zip, sa.phone_country_code, sa.phone_number, sa.mobile_country_code, sa.mobile_number, sa.fax_country_code, sa.fax_number FROM supplier_addresses as sa WHERE sa.supplier_code = :supplierCode AND sa.deleted_at IS NULL`,

        contactQuery: `SELECT sc.id, sc.type_of_contact, sc.contact_name, sc.country_code, sc.mobile_number, sc.email, sc.notification_status FROM supplier_contacts as sc WHERE sc.supplier_code = :supplierCode AND sc.deleted_at IS NULL`,

        documentQuery: `SELECT sd.id, sd.document_name, sd.expiry_date, sd.date_of_upload, sd.file_name, sd.unique_document_name FROM supplier_documents as sd WHERE sd.supplier_code = :supplierCode AND sd.deleted_at IS NULL`

    };

    const replacements = { supplierCode };

    const promiseQuery = Object.values(queries).map(query =>
        db.sequelize.query(query, {
            type: db.sequelize.QueryTypes.SELECT,
            replacements
        })
    );

    let primarySupplierListQuery = `SELECT sm.supplier_code, sm.primary_supplier_code, smp.supplier_company_name, smp.supplier_attribute2 as buyer_code, byr.name as buyer_name, smp.supplier_address1, smp.supplier_address2, smp.supplier_email, smp.supplier_zip FROM supplier_mapping as sm INNER JOIN supplier_masters as smp ON smp.supplier_code = sm.primary_supplier_code LEFT JOIN buyer as byr ON smp.supplier_attribute2 = byr.code  WHERE sm.supplier_code = :supplierCode AND sm.primary_supplier_code!='0'`
    const primarySupplierList = await db.sequelize.query(primarySupplierListQuery, {
        type: db.sequelize.QueryTypes.SELECT,
        replacements: {
            supplierCode,
        }
    });

    const [brands, allowances, addresses, contacts, documents] = await Promise.all(promiseQuery);

    data = { ...data, brands, allowances, addresses, contacts, documents, primarySupplierList };
    return { code: 1, message: 'Supplier found successfully.', data };
}
export const syncSupplierRecords = async (data: any, model: any, supplierCode: any, transaction: any) => {
    const ids = data.filter((d: any) => d.id).map((d: any) => d.id);

    if (data.length === 0) {
        await model.destroy({ where: { supplierCode }, transaction });
    } else {
        await model.destroy({
            where: { id: { [Op.notIn]: ids }, supplierCode },
            transaction,
        });
    }

    for (const item of data) {
        if (item.id) {
            await model.update({ ...item, supplierCode }, { where: { id: item.id, supplierCode }, transaction });
        } else {
            await model.create({ ...item, supplierCode }, { transaction });
        }
    }
}

export const addEditSupplierService = async (supplierData: any, role: any) => {
    const {
        supplierAddresses: rawSupplierAddresses = [],
        supplierContacts: rawSupplierContacts = [],
        supplierDocuments: rawSupplierDocuments = [],
        supplierCode,
        primaryNotificationStatus,
    } = mapKeys(supplierData, (value, key) => camelCase(key));

    const allowedSupplierCodes = role?.supplier_codes?.split(',').map((code: string) => code.trim());
    if (role?.role === ROLES.VENDOR && !allowedSupplierCodes?.includes(supplierCode.toString())) {
        return { code: 0, message: 'You do not have permission to edit this supplier.' };
    }

    const transaction = await db.sequelize.transaction();
    try {
        await db.sequelize.query(
            `UPDATE supplier_masters SET primary_notification_status = :primaryNotificationStatus WHERE supplier_code = :supplierCode`,
            { replacements: { primaryNotificationStatus, supplierCode }, transaction }
        );

        const supplierAddresses = rawSupplierAddresses.map((address: any) => mapKeys(address, (value, key) => camelCase(key)));
        const supplierContacts = rawSupplierContacts.map((contact: any) => mapKeys(contact, (value, key) => camelCase(key)));
        const supplierDocuments = rawSupplierDocuments.map((document: any) => mapKeys(document, (value, key) => camelCase(key)));

        await syncSupplierRecords(supplierAddresses, SupplierAddresses, supplierCode, transaction);
        await syncSupplierRecords(supplierContacts, SupplierContacts, supplierCode, transaction);
        await syncSupplierRecords(supplierDocuments, SupplierDocuments, supplierCode, transaction);

        await transaction.commit();
        return { code: 1, message: 'Supplier data updated successfully.' };
    } catch (error) {
        console.error('Error in addEditSupplierService:', error);
        await transaction.rollback();
        throw error;
    }
};

export const uploadDocumentFilesService = async (req: any) => {
    const uploadedFiles: any[] = [];
    const folderName = "documents";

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
                Bucket: process.env.AWS_S3_BUCKET_NAME,  // replace with process.env.AWS_S3_BUCKET_NAME if environment variable is used
                Key: `${folderName}/${uniqueFileName}`,
                Body: fileContent,
                ContentType: file.mimetype,
                ACL: "private" as ObjectCannedACL,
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
    return { code: 1, message: 'Files uploaded successfully.', data: uploadedFiles };
};

export const supplierDashboardService = async (role: any) => {
    let query = `
            SELECT 
                COUNT(*) as totalSuppliers,
                SUM(CASE WHEN sm.active = 1 THEN 1 ELSE 0 END) as activeSuppliers,
                SUM(CASE WHEN sm.active = 0 THEN 1 ELSE 0 END) as inactiveSuppliers
            FROM supplier_masters as sm
        `;
    role?.role === ROLES.VENDOR && (query += ` WHERE sm.supplier_code IN (${role.supplier_codes}) `);
    const [result] = await db.sequelize.query(query, {
        type: db.sequelize.QueryTypes.SELECT
    });
    let data = { totalSuppliers: result.totalSuppliers, activeSuppliers: parseInt(result?.activeSuppliers), inactiveSuppliers: parseInt(result?.inactiveSuppliers) };
    return { code: 1, message: 'Supplier dashboard details fetched successfully.', data };
}

export const getSupplierDocumentDetails = async (fileName: string) => {
    const query = `SELECT id, supplier_code FROM supplier_documents WHERE unique_document_name = :fileName LIMIT 1`;
    const [result] = await db.sequelize.query(query, {
        type: db.sequelize.QueryTypes.SELECT,
        replacements: { fileName }
    });
    return result;
}

export const downloadDocumentFileService = async (fileName: string, role: any) => {
    const downloadParams = {
        Bucket: process.env.AWS_S3_BUCKET_NAME,  // replace with process.env.AWS_S3_BUCKET_NAME if environment variable is used
        Key: `documents/${fileName}`,
    };

    const { Body } = await s3.send(new GetObjectCommand(downloadParams));
    return Body;
}
