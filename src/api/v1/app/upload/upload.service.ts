import {
    PoHeader, PoTracking, PoLine, PoAllowances, AllowanceMaster, RtvReturnReasonMaster, RtvHeader, RtvStatusMaster, RtvLines,
    SupplierMaster, ProductMaster, ProductLevelMaster, GeoLevelMaster, StoreMaster, PolGrn, PohGrn, VendorBillsPayments, PaymentTermMaster, ProductUpcDim, ProductVendorCostDim, VendorAllowance, ProductVendorAllowance, AllowanceImpact, ProductSecondaryVendorDim, VendorProductDiscount, DiscountMaster, ProductAttrMapping, ProductAttrMaster, ProductSetAttrDim, BrandMasters, Buyer, GLCompany, VendorBrandMapping, SupplierMapping,
    InterfaceLog, PohSchedule, BillCreditNotes, BillCreditApplications, SaleHeader, SaleLine, EwtLogs
} from "../../../../db/models";

import { checkFileExists, retrieveRemoteFileData, sendEmailWithCsv, moveS3FileToArchive, convertJsonToCsv, excelDateToMySQLDate, getLastFileFromPoArchive, compareCsvFiles, unzipEws } from '../../../../utils/apiUtils'; //retrieveRemoteFileData, excelDateToMySQLDate
import logger from '../../../../logging/log';
import config from '../../../../config/global.constants';
const { S3_EVENT_INDEX_PREFIX } = config;
import retailer from '../../../../retailer/retailer-info.json';
import db from "../../../../db";
import moment from 'moment';
import { Op } from 'sequelize';
const ccEmails = process.env.SUPPORT_EMAILS
    ? process.env.SUPPORT_EMAILS.split(',').filter(email => email.trim() !== '')
    : [];

export const createPoHeaders = async (data: any) => {
    try {
        const CHUNK_SIZE = 1000;
        let totalInserted = 0;
        for (let i = 0; i < data.length; i += CHUNK_SIZE) {
            const chunk = data.slice(i, i + CHUNK_SIZE);
            // Step 1: Fetch existing PO headers
            const poNumbers = chunk.map((item: any) => item.poNumber);
            const existingPoHeaders = await PoHeader.findAll({
                attributes: ['poNumber', 'poStatus', 'poAcknowledgeStatus', 'poCancelDate'],
                where: {
                    poNumber: poNumbers,
                },
                raw: true,
            });
            // Step 2: Build a map for quick lookup
            const poMap = new Map();
            for (const po of existingPoHeaders) {
                poMap.set(po.poNumber, {
                    poStatus: po.poStatus,
                    poAcknowledgeStatus: po.poAcknowledgeStatus,
                    poCancelDate: po.poCancelDate,
                });
            }
            // Step 3: Split chunk into two groups:
            // - normalUpdateChunk: rows that can be updated normally
            // - cancelDateUpdateChunk: rows where only poCancelDate should be updated
            const normalUpdateChunk: any[] = [];
            const cancelDateUpdateChunk: any[] = [];
            for (const item of chunk) {
                const existing = poMap.get(item.poNumber);
                if (!existing || (item?.poStatus?.toString() === '3' && existing?.poAcknowledgeStatus === '1')) { // if incoming/csv file status is 3 and acknowledged or doesn't exist in DB then update or insert the po.
                    normalUpdateChunk.push(item);
                    continue;
                }
                const incomingStatus = item.poStatus;
                const existingAckStatus = existing.poAcknowledgeStatus;

                // If incoming poStatus is 3 and DB poAcknowledgeStatus is 2
                if (incomingStatus === '3' && existingAckStatus === '2') {
                    // Only allow poCancelDate update if it changed
                    cancelDateUpdateChunk.push({
                        poNumber: item.poNumber,
                        poCancelDate: item.poCancelDate,
                        poDate: item.poDate,
                    });
                }
                // If incoming poStatus is 9, update all e  xcept poAcknowledgeStatus
                if (incomingStatus === '9') {
                    if (existing && existing?.poAcknowledgeStatus) {
                        item.poAcknowledgeStatus = existing?.poAcknowledgeStatus;
                    }
                    normalUpdateChunk.push(item);
                }
            }
            // Normal update (all columns)
            if (normalUpdateChunk.length > 0) {
                const result = await PoHeader.bulkCreate(normalUpdateChunk, {
                    updateOnDuplicate: [
                        'poNumber', 'poDate', 'storeCode', 'supplierCode', 'poStatus', 'poAcknowledgeStatus', 'buyerCode', 'termCode', 'poExpectedDeliveryDate', 'poCancelDate', 'poNotes1', 'poNotes2', 'poNotes3', 'poFreightAllowed', 'poReceiverNo', 'poReceivedDate', 'poContact', 'poFob', 'poShipVia1', 'poShipVia2', 'poPoint', 'poShipComment', 'poLevelSkuDiscount', 'poLevelDiscount', 'poNetValue', 'poTotValAtCp', 'poTotValAtSp', 'poTotDiscountVal', 'freightAllowanceId', 'releaseDate', 'poDepartment'
                    ]
                });
                totalInserted += result.length;
            }
            // Only update poCancelDate for restricted rows
            if (cancelDateUpdateChunk.length > 0) {
                const result = await PoHeader.bulkCreate(cancelDateUpdateChunk, {
                    updateOnDuplicate: ['poNumber', 'poDate', 'poCancelDate']
                });
                totalInserted += result.length;
            }
            await PoTracking.bulkCreate(
                chunk.filter((item: any) => item.poStatus === '3').map((item: any) => ({
                    poNumber: item.poNumber,
                    status: 'created',
                })),
                { ignoreDuplicates: true }
            );
        }
        logger.info(`Inserted/updated createPoHeaders rows: ${totalInserted}`, null, S3_EVENT_INDEX_PREFIX);
        return true;
    } catch (error) {
        console.log("🚀 ~ createPoHeaders ~ error:", error)
        logger.error(`Error in createPoHeaders:`, error, S3_EVENT_INDEX_PREFIX);
        throw error;
    }
};


export const findExistingPoHeaders = async (poNumbers: string[]): Promise<string[]> => {
    const existingPoNumbers = await PoHeader.findAll({
        where: {
            poNumber: poNumbers,
        },
        attributes: ['poNumber'],
    });

    return existingPoNumbers.map(po => po.poNumber);
}

export const findExistingPoLines = async (poNumbers: string[]): Promise<string[]> => {
    const existingPoNumbers = await PoLine.findAll({
        where: {
            poNumber: poNumbers,
        },
        attributes: ['poNumber'],
    });

    return existingPoNumbers.map(po => po.poNumber);
}

export const findNonExistingPoHeaders = async (poNumbers: string[]): Promise<string[]> => {
    // Fetch the existing PO numbers from the database
    const existingPoNumbersData = await PoHeader.findAll({
        where: {
            poNumber: poNumbers,
        },
        attributes: ['poNumber'],
    });
    const existingPoNumbers = existingPoNumbersData.map(po => po.poNumber);
    return poNumbers.filter(poNumber => !existingPoNumbers.includes(poNumber));
}

export const createPoAllowance = async (data: any) => {
    try {
        const result = await PoAllowances.bulkCreate(data, {
            updateOnDuplicate: [
                'poNumber',
                'productCode',
                'poSequenceNo',
                'allowanceId',
                'poAmntOffPerUom',
                'poAmntOffDiscount',
                'poPercentOffPerUom',
                'poAffectCogs',
                'poAllowanceNetTptal',
                'poAllowanceStyleNo',
                'poAllowanceTblw'
            ]
        });
        return result;
    } catch (error) {
        throw error;
    }
}

export const retrieveModuleConfig = async (data: { moduleName?: string; id?: number }) => {
    const { moduleName, id } = data;
    let query = `SELECT 

    module_fields.field_name, primary_field_rule_config.dependent_value as primary_dependent_value, dependent_module_fields.field_name as dependent_field_name, dependent_field_rule_config.dependent_value as dependent_sub_value, primary_field_rule.name as primary_field_rule_name, dependent_field_rule.name as dependent_field_rule_name, primary_field_rule.value as primary_field_rule_value, dependent_field_rule.value as dependent_field_rule_value

    FROM modules 
    LEFT JOIN module_fields ON module_fields.module_id = modules.id     
    LEFT JOIN rules_config as primary_field_rule_config ON primary_field_rule_config.primary_field = module_fields.id     
    LEFT JOIN rules_config AS dependent_field_rule_config ON dependent_field_rule_config.dependent_field = module_fields.id LEFT JOIN module_fields as dependent_module_fields ON dependent_module_fields.id = dependent_field_rule_config.dependent_field 
    LEFT JOIN rules AS primary_field_rule ON primary_field_rule.id = primary_field_rule_config.rule_id
    LEFT JOIN rules AS dependent_field_rule ON dependent_field_rule.id = dependent_field_rule_config.rule_id
    WHERE ${moduleName ? `modules.module_name = :moduleName` : `modules.modules.id = :id`}`;
    return db.sequelize.query(query, {
        type: db.sequelize.QueryTypes.SELECT,
        replacements: {
            moduleName, id
        },
    });
};

export const processPoHeaders = (async (record: any) => {
    const bucketName = record.bucketName || record.s3.bucket.name;
    const objectKey = record.objectKey || record.s3.object.key;

    // Your existing logic for processing the S3 event
    const fileExists = await checkFileExists(bucketName, objectKey);
    if (!fileExists) {
        // console.log(`File was deleted before processing: ${objectKey}`);
        logger.error(`File was deleted before processing`, objectKey, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File doesn't exist: ${objectKey}`);
    }
    const fileColumns = [
        'PO_DATE',
        'RELEASE_DATE',
        'PO_NO',
        'STORE_CODE',
        'VENDOR_CODE',
        'PO_TYPE',
        'PO_STATUS',
        'BUYER_CODE',
        'TERM_CODE',
        'PO_TOT_VAL_AT_PP',
        'PO_TOT_VAL_AT_SP',
        'PO_TOT_DISC_VAL',
        'PO_EXP_DELIVERY_DATE',
        'PO_CANCEL_DATE',
        'PO_NOTES_1',
        'PO_NOTES_2',
        'PO_NOTES_3',
        'PO_FREIGHT_ALLOWED',
        'PO_Receiver_Number',
        'PO_Received_Date',
        'PO_CONTACT',
        'PO_FOB',
        'PO_SHIP_VIA1',
        'PO_SHIP_VIA2',
        'PO_POINT',
        'PO_SHIP_COMMENT',
        'PO_LEVEL_SKU_DISCOUNT',
        'PO_LEVEL_DISCOUNT',
        'PO_NET_TOTAL',
        'DEPARTMENT',
    ];
    const archiveFileObjectKey = await getLastFileFromPoArchive(bucketName, objectKey);

    let archiveData: any = [];
    if (archiveFileObjectKey) {
        archiveData = await compareCsvFiles(bucketName, objectKey, archiveFileObjectKey, fileColumns);
        await sendEmailWithCsv(retailer.email, `PO header archiveData.`, `archiveData: ${archiveData?.length}`, null, null, null, ccEmails);
    }
    const s3FilePath = `s3://${bucketName}/${objectKey}`;
    const data = await retrieveRemoteFileData(s3FilePath);
    // console.log("🚀 ~ processPoHeaders ~ data:", data)
    await moveS3FileToArchive(bucketName, objectKey);

    const configData = await retrieveModuleConfig({ moduleName: 'Po Headers File Upload' });
    // console.log("🚀 ~ configData:", configData);
    const validationRules = generateValidationRules(configData);
    // const requiredFields = configData?.data.map((child: { field_name: string }) => child.field_name.toUpperCase());
    const requiredFields: string[] = [];
    const poHeadersData: { [key: string]: { "PO NUMBER": string, MESSAGE: string } } = {};

    let hasValidationErrors = false;
    (archiveData?.length > 0 ? archiveData : data[0].data).forEach((item: any) => {
        const poNumber = item.PO_NO ? item.PO_NO.toString() : "N/A";
        let missingMessages = '';

        for (const [field, rules] of Object.entries(validationRules)) {
            const fieldErrors = validateField(field, item[field], rules);
            if (fieldErrors.length > 0) {
                missingMessages += fieldErrors.join(' ') + ' ';
            }
        }

        if (missingMessages) {
            hasValidationErrors = true;
            if (poHeadersData[poNumber]) {
                poHeadersData[poNumber].MESSAGE += ` ${missingMessages}`;
            } else {
                poHeadersData[poNumber] = {
                    "PO NUMBER": poNumber,
                    MESSAGE: missingMessages.trim()
                };
            }
        }
    });

    const missingFields = requiredFields.filter((field: PropertyKey) =>
        !data[0].data.some((item: { hasOwnProperty: (arg0: PropertyKey) => any; }) => item.hasOwnProperty(field))
    );

    if (missingFields.length > 0) {
        await sendEmailWithCsv(retailer.email, `CSV Po Headers validation error.`, `File is missing required fields: ${missingFields.join(', ')}`, null, null, null, ccEmails);
        logger.error(`File is missing required fields`, { missingFields: missingFields.join(', '), objectKey }, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File is missing required fields: ${missingFields.join(', ')}`);
    }

    const poNumbers: string[] = (archiveData?.length > 0 ? archiveData : data[0].data)
        .filter((item: any) => item.PO_NO)
        .map((item: any) => item.PO_NO.toString());

    const existingPoNumbers = await findExistingPoHeaders(poNumbers);

    await InterfaceLog.upsert({
        noOfRowsRead: (archiveFileObjectKey && archiveData?.length === 0) ? 0 : (archiveData?.length > 0 ? archiveData : data[0]?.data)?.length,
        s3PoPath: objectKey,
        fileName: objectKey
    });

    const transformedData = (archiveFileObjectKey && archiveData?.length === 0) ? [] : (archiveData?.length > 0 ? archiveData : data[0].data)
        .filter((item: any) => requiredFields.every((field: any) => item.hasOwnProperty(field)) && !(item.PO_NOTES_2 && /^IDF-\d+/.test(item.PO_NOTES_2)))
        .map((item: any) => ({
            ...(item.PO_NO && { poNumber: item.PO_NO.toString() }),
            ...(item.PO_DATE && { poDate: excelDateToMySQLDate(item.PO_DATE) }),
            ...(item.STORE_CODE && { storeCode: item.STORE_CODE.toString() }),
            ...(item.VENDOR_CODE && { supplierCode: item.VENDOR_CODE }),
            ...(item.PO_STATUS && { poStatus: item.PO_STATUS }),
            ...(item.PO_STATUS === '3' && { poAcknowledgeStatus: '1' }),
            ...(item.BUYER_CODE && { buyerCode: item.BUYER_CODE }),
            ...(item.TERM_CODE && { termCode: item.TERM_CODE }),
            ...(item.PO_EXP_DELIVERY_DATE && { poExpectedDeliveryDate: excelDateToMySQLDate(item.PO_EXP_DELIVERY_DATE) }),
            ...(item.PO_CANCEL_DATE && { poCancelDate: excelDateToMySQLDate(item.PO_CANCEL_DATE) }),
            ...(item.PO_NOTES_1 && { poNotes1: item.PO_NOTES_1 }),
            ...(item.PO_NOTES_2 && { poNotes2: item.PO_NOTES_2 }),
            ...(item.PO_NOTES_3 && { poNotes3: item.PO_NOTES_3 }),
            ...(item.PO_FREIGHT_ALLOWED && { poFreightAllowed: item.PO_FREIGHT_ALLOWED }),
            ...(item.PO_Receiver_Number && { poReceiverNo: item.PO_Receiver_Number }),
            ...(item.PO_RECEIVED_DATE && { poReceivedDate: excelDateToMySQLDate(item.PO_RECEIVED_DATE) }),
            ...(item.PO_CONTACT && { poContact: item.PO_CONTACT === 'NULL' ? null : item.PO_CONTACT }),
            ...(item.PO_FOB && { poFob: item.PO_FOB }),
            ...(item.PO_SHIP_VIA1 && { poShipVia1: item.PO_SHIP_VIA1 }),
            ...(item.PO_SHIP_VIA2 && { poShipVia2: item.PO_SHIP_VIA2 }),
            ...(item.PO_POINT && { poPoint: item.PO_POINT }),
            ...(item.PO_SHIP_COMMENT && { poShipComment: item.PO_SHIP_COMMENT }),
            ...(item.PO_LEVEL_SKU_DISCOUNT && { poLevelSkuDiscount: item.PO_LEVEL_SKU_DISCOUNT }),
            ...(item.PO_LEVEL_DISCOUNT && { poLevelDiscount: item.PO_LEVEL_DISCOUNT }),
            ...(item.PO_NET_TOTAL && { poNetValue: item.PO_NET_TOTAL }),
            ...(item.PO_TOT_VAL_AT_PP && { poTotValAtCp: item.PO_TOT_VAL_AT_PP }),
            ...(item.PO_TOT_VAL_AT_SP && { poTotValAtSp: item.PO_TOT_VAL_AT_SP }),
            ...(item.PO_TOT_DISC_VAL && { poTotDiscountVal: item.PO_TOT_DISC_VAL }),
            ...(item.PO_FREIGHT_ALLOWED && { freightAllowanceId: item.PO_FREIGHT_ALLOWED }),
            ...(item.RELEASE_DATE && { releaseDate: excelDateToMySQLDate(item.RELEASE_DATE) }),
            poDepartment: item.DEPARTMENT || null,
            createdAt: new Date(),
            // updatedAt: new Date()
        }));

    // if (!archiveFileObjectKey && transformedData?.length === 0) {
    //     await sendEmailWithCsv(retailer.email, `CSV Po Headers validation error.`, `File has no data.`, null, null, null, ccEmails);
    //     logger.error(`File has no data.`, null, S3_EVENT_INDEX_PREFIX);
    //     throw new Error(`File has no data.`);
    // }

    await InterfaceLog.upsert({
        noOfRowsProcessed: transformedData.length,
        isFileIdentical: archiveFileObjectKey && archiveData?.length === 0,
        s3PoPath: objectKey,
        fileName: objectKey
    });
    await createPoHeaders(transformedData);

    const options = {
        fields: ["PO NUMBER", "MESSAGE"],
        delimiter: ',',
        quote: '"',
        hasHeaders: true
    };


    existingPoNumbers.forEach((poNumber: string) => {
        poHeadersData[poNumber] = {
            "PO NUMBER": poNumber,
            MESSAGE: `Already exists this PO header.`
        };
    });

    if (hasValidationErrors) {
        const csv = convertJsonToCsv(Object.values(poHeadersData), options);
        logger.error(`Issue found in csv file sent as an attachment.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `CSV Po Headers validation error.`, `Please find the attached CSV file.`, csv, `po-header-validation-data.csv`, null, ccEmails);
    } else {
        // Send a success email if there are no validation errors
        logger.info(`All data is valid and successfully processed.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `Po Headers upload success.`, `All data is valid and successfully processed.`, null, null, null, ccEmails);
    }
});

export const createPoLines = async (data: any) => {
    const CHUNK_SIZE = 1000;
    for (let i = 0; i < data.length; i += CHUNK_SIZE) {
        const chunk = data.slice(i, i + CHUNK_SIZE);
        await PoLine.bulkCreate(chunk, {
            updateOnDuplicate: [
                'poNumber',
                'storeCode',
                'productCode',
                'purchasePrice',
                'poTotValAtSp',
                'poOrgTotQty'
            ]
        });
    }
    return true;
};

export const processPoLines = (async (record: any) => {
    const bucketName = record.bucketName || record.s3.bucket.name;
    const objectKey = record.objectKey || record.s3.object.key;

    // Check if the file exists in S3
    const fileExists = await checkFileExists(bucketName, objectKey);
    if (!fileExists) {
        logger.error(`File was deleted before processing`, objectKey, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File doesn't exist: ${objectKey}`);
    }

    const fileColumns = [
        'PO_NO',
        'STORE_CODE',
        'PRODUCT_CODE',
        'PO_TOT_QTY',
        'PO_TOT_CASE_QTY',
        'PURCHASE_PRICE',
        'PO_TOT_VAL_AT_PP',
        'PO_TOT_VAL_AT_SP',
        'PO_TOT_DISC_VAL',
        'BUYING_UOM',
        'SELLING_UOM',
        'BUYING_CONV_FACTOR',
        'PO_TOT_DISC_PER',
        'ARC_DATE',
        'PO_LINE_STATUS',
        'PO_ORG_TOT_QTY'
    ];
    const archiveFileObjectKey = await getLastFileFromPoArchive(bucketName, objectKey);
    let archiveData: any = [];
    if (archiveFileObjectKey) {
        archiveData = await compareCsvFiles(bucketName, objectKey, archiveFileObjectKey, fileColumns);
    }
    const s3FilePath = `s3://${bucketName}/${objectKey}`;
    const data = await retrieveRemoteFileData(s3FilePath);
    await moveS3FileToArchive(bucketName, objectKey);

    const configData = await retrieveModuleConfig({ moduleName: 'Po Lines File Upload' });
    const validationRules = generateValidationRules(configData);
    const requiredFields: string[] = [];
    const poLinesData: { [key: string]: { "PO NUMBER": string, MESSAGE: string } } = {};

    let hasValidationErrors = false;
    (archiveData?.length > 0 ? archiveData : data[0].data).forEach((item: any) => {
        const poNumber = item.PO_NO ? item.PO_NO.toString() : "N/A";
        let missingMessages = '';

        for (const [field, rules] of Object.entries(validationRules)) {
            const fieldErrors = validateField(field, item[field], rules);
            if (fieldErrors.length > 0) {
                missingMessages += fieldErrors.join(' ') + ' ';
            }
        }

        if (missingMessages) {
            hasValidationErrors = true;
            if (poLinesData[poNumber]) {
                poLinesData[poNumber].MESSAGE += ` ${missingMessages}`;
            } else {
                poLinesData[poNumber] = {
                    "PO NUMBER": poNumber,
                    MESSAGE: missingMessages.trim()
                };
            }
        }
    });

    const missingFields = requiredFields.filter((field: PropertyKey) =>
        !data[0].data.some((item: { hasOwnProperty: (arg0: PropertyKey) => any; }) => item.hasOwnProperty(field))
    );

    if (missingFields.length > 0) {
        await sendEmailWithCsv(retailer.email, `CSV Po Lines validation error.`, `File is missing required fields: ${missingFields.join(', ')}`, null, null, null, ccEmails);
        logger.error(`File is missing required fields`, { missingFields: missingFields.join(', '), objectKey }, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File is missing required fields: ${missingFields.join(', ')}`);
    }

    const poNumbers: string[] = (archiveData?.length > 0 ? archiveData : data[0].data)
        .filter((item: any) => item.PO_NO)
        .map((item: any) => item.PO_NO.toString());

    const existingPoNumbers = await findExistingPoLines(poNumbers);

    await InterfaceLog.upsert({
        noOfRowsRead: (archiveFileObjectKey && archiveData?.length === 0) ? 0 : (archiveData?.length > 0 ? archiveData : data[0]?.data)?.length,
        s3PoPath: objectKey,
        fileName: objectKey
    });

    const transformedData = (archiveFileObjectKey && archiveData?.length === 0) ? [] : (archiveData?.length > 0 ? archiveData : data[0].data)
        .filter((item: any) => requiredFields.every((field: any) => item.hasOwnProperty(field)))
        .map((item: any) => ({
            poTotDiscountVal: item.PO_TOT_DISC_VAL || 0,
            ...(item.PO_NO && { poNumber: item.PO_NO }),
            ...(item.STORE_CODE && { storeCode: item.STORE_CODE }),
            ...(item.PRODUCT_CODE && { productCode: item.PRODUCT_CODE }),
            ...(item.PO_TOT_QTY && { poTotalQty: item.PO_TOT_QTY }),
            ...(item.PO_TOT_CASE_QTY && { poTotalCaseQty: item.PO_TOT_CASE_QTY }),
            ...(item.PURCHASE_PRICE && { purchasePrice: item.PURCHASE_PRICE }),
            ...(item.PO_TOT_VAL_AT_PP && { poTotValAtCp: item.PO_TOT_VAL_AT_PP }),
            ...(item.PO_TOT_VAL_AT_SP && { poTotValAtSp: item.PO_TOT_VAL_AT_SP }),
            ...(item.BUYING_UOM && { uomBuying: item.BUYING_UOM }),
            ...(item.SELLING_UOM && { uomSelling: item.SELLING_UOM }),
            ...(item.PO_TOT_DISC_PER && { poTotDiscountPercentage: item.PO_TOT_DISC_PER }),
            ...(item.BUYING_CONV_FACTOR && { buyingConversionFactor: item.BUYING_CONV_FACTOR }),
            ...(item.PO_ORG_TOT_QTY && { poOrgTotQty: item.PO_ORG_TOT_QTY }),
            createdAt: new Date(),
        }));

    // if (!archiveFileObjectKey && transformedData?.length === 0) {
    //     await sendEmailWithCsv(retailer.email, `CSV Po Lines validation error.`, `File has no data.`, null, null, null, ccEmails);
    //     logger.error(`File has no data.`, null, S3_EVENT_INDEX_PREFIX);
    //     throw new Error(`File has no data.`);
    // }

    await InterfaceLog.upsert({
        noOfRowsProcessed: transformedData.length, isFileIdentical: archiveFileObjectKey && archiveData?.length === 0,
        s3PoPath: objectKey,
        fileName: objectKey
    });
    await createPoLines(transformedData);

    const options = {
        fields: ["PO NUMBER", "MESSAGE"],
        delimiter: ',',
        quote: '"',
        hasHeaders: true
    };

    existingPoNumbers.forEach((poNumber: string) => {
        poLinesData[poNumber] = {
            "PO NUMBER": poNumber,
            MESSAGE: `Already exists this PO line.`
        };
    });

    if (hasValidationErrors) {
        const csv = convertJsonToCsv(Object.values(poLinesData), options);
        logger.error(`Issue found in csv file sent as an attachment.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `CSV Po Lines validation error.`, `Please find the attached CSV file.`, csv, `po-line-validation-data.csv`, null, ccEmails);
    } else {
        logger.info(`All data is valid and successfully processed.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `Po Lines upload success.`, `All data is valid and successfully processed.`, null, null, null, ccEmails);
    }
});

export const processPoAllowance = (async (record: any) => {
    const bucketName = record.bucketName || record.s3.bucket.name;
    const objectKey = record.objectKey || record.s3.object.key;

    // Check if the file exists in S3
    const fileExists = await checkFileExists(bucketName, objectKey);
    if (!fileExists) {
        logger.error(`File was deleted before processing`, objectKey, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File doesn't exist: ${objectKey}`);
    }
    const fileColumns = [
        'PO_NO',
        'PRODUCT_CODE',
        'PO_SEQUENCE_NO',
        'PO_ALLOWANCE_TYPE',
        'PO_ALLOWANCE_DESC',
        'PO_AMNT_OFF_PER_UOM',
        'PO_AMNT_OFF_DISCOUNT',
        'PO_PERCENT_OFF_PER_UOM',
        'PO_AFFECT_COGS',
        'PO_ALLOWANCE_NET_TPTAL',
        'PO_ALLOWANCE_STYLE_NO',
        'PO_ALLOWANCE_TBLW'
    ];
    const archiveFileObjectKey = await getLastFileFromPoArchive(bucketName, objectKey);
    let archiveData: any = [];
    if (archiveFileObjectKey) {
        archiveData = await compareCsvFiles(bucketName, objectKey, archiveFileObjectKey, fileColumns);
    }
    const s3FilePath = `s3://${bucketName}/${objectKey}`;
    const data = await retrieveRemoteFileData(s3FilePath);
    await moveS3FileToArchive(bucketName, objectKey);

    const configData = await retrieveModuleConfig({ moduleName: 'Po Allowance File Upload' });
    const validationRules = generateValidationRules(configData);
    const requiredFields: string[] = [];
    const poAllowanceData: { [key: string]: { "PO NUMBER": string, MESSAGE: string } } = {};

    let hasValidationErrors = false;
    (archiveData?.length > 0 ? archiveData : data[0].data).forEach((item: any) => {
        const poNumber = item.PO_NO ? item.PO_NO.toString() : "N/A";
        let missingMessages = '';

        for (const [field, rules] of Object.entries(validationRules)) {
            const fieldErrors = validateField(field, item[field], rules);
            if (fieldErrors.length > 0) {
                missingMessages += fieldErrors.join(' ') + ' ';
            }
        }

        if (missingMessages) {
            hasValidationErrors = true;
            if (poAllowanceData[poNumber]) {
                poAllowanceData[poNumber].MESSAGE += ` ${missingMessages}`;
            } else {
                poAllowanceData[poNumber] = {
                    "PO NUMBER": poNumber,
                    MESSAGE: missingMessages.trim()
                };
            }
        }
    });

    const missingFields = requiredFields.filter((field: PropertyKey) =>
        !data[0].data.some((item: { hasOwnProperty: (arg0: PropertyKey) => any; }) => item.hasOwnProperty(field))
    );

    if (missingFields.length > 0) {
        await sendEmailWithCsv(retailer.email, `CSV Po Allowance validation error.`, `File is missing required fields: ${missingFields.join(', ')}`, null, null, null, ccEmails);
        logger.error(`File is missing required fields`, { missingFields: missingFields.join(', '), objectKey }, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File is missing required fields: ${missingFields.join(', ')}`);
    }

    const allowanceMasterData = await getAllowanceMaster();
    const allowanceMap = new Map(allowanceMasterData.map((item: any) => [item.code, item.id]));

    await InterfaceLog.upsert({
        noOfRowsRead: (archiveFileObjectKey && archiveData?.length === 0) ? 0 : (archiveData?.length > 0 ? archiveData : data[0]?.data)?.length,
        s3PoPath: objectKey,
        fileName: objectKey
    });


    const transformedData = (archiveFileObjectKey && archiveData?.length === 0) ? [] : (archiveData?.length > 0 ? archiveData : data[0].data)
        .filter((item: any) => requiredFields.every((field: any) => item.hasOwnProperty(field)))
        .map((item: any) => ({
            poNumber: item.PO_NO || null,
            productCode: item.PRODUCT_CODE || null,
            poSequenceNo: item.PO_SEQUENCE_NO || null,
            allowanceId: allowanceMap.get(item.PO_ALLOWANCE_TYPE) || null,
            poAmntOffPerUom: item.PO_AMNT_OFF_PER_UOM || 0,
            poAmntOffDiscount: item.PO_AMNT_OFF_DISCOUNT || 0,
            poPercentOffPerUom: item.PO_PERCENT_OFF_PER_UOM == 'Y' ? true : false,
            poAffectCogs: item.PO_AFFECT_COGS == 'Y' ? true : false,
            poAllowanceNetTptal: item.PO_ALLOWANCE_NET_TPTAL == 'Y' ? true : false,
            poAllowanceStyleNo: item.PO_ALLOWANCE_STYLE_NO || null,
            poAllowanceTblw: item.PO_ALLOWANCE_TBLW || 0,
            // rtvReasonMasterId
            createdAt: new Date(),
            // updatedAt: new Date()
        }));

    // if (!archiveFileObjectKey && transformedData?.length === 0) {
    //     await sendEmailWithCsv(retailer.email, `CSV Po Allowance validation error.`, `File has no data.`, null, null, null, ccEmails);
    //     logger.error(`File has no data.`, null, S3_EVENT_INDEX_PREFIX);
    //     throw new Error(`File has no data.`);
    // }

    // Assuming you have a function to create Po Allowance records
    await InterfaceLog.upsert({
        noOfRowsProcessed: transformedData.length, isFileIdentical: archiveFileObjectKey && archiveData?.length === 0,
        s3PoPath: objectKey,
        fileName: objectKey
    });
    await createPoAllowance(transformedData);

    const options = {
        fields: ["PO NUMBER", "MESSAGE"],
        delimiter: ',',
        quote: '"',
        hasHeaders: true
    };

    if (hasValidationErrors) {
        const csv = convertJsonToCsv(Object.values(poAllowanceData), options);
        logger.error(`Issue found in csv file sent as an attachment.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `CSV Po Allowance validation error.`, `Please find the attached CSV file.`, csv, `po-allowance-validation-data.csv`, null, ccEmails);
    } else {
        logger.info(`All data is valid and successfully processed.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `Po Allowance upload success.`, `All data is valid and successfully processed.`, null, null, null, ccEmails);
    }
});

export const getAllowanceMaster = async () => {
    return await AllowanceMaster.findAll();
}

export const generateValidationRules = (configData: any[]) => {
    // console.log("🚀 ~ generateValidationRules ~ configData:", configData)
    const validationRules: { [key: string]: any[] } = {};

    configData.forEach(config => {
        const fieldName = config.field_name.toUpperCase();
        if (!validationRules[fieldName]) validationRules[fieldName] = [];

        if (config.primary_field_rule_name === 'Required') {
            validationRules[fieldName].push({
                type: 'required',
                message: `${fieldName} is required.`
            });
        }

        if (config.primary_field_rule_name === 'Number') {
            validationRules[fieldName].push({
                type: 'number',
                message: `${fieldName} must be a number.`
            });
        }

        if (config.primary_field_rule_name === 'Greater Than') {
            validationRules[fieldName].push({
                type: 'greaterThan',
                value: config.primary_dependent_value,
                message: `${fieldName} must be greater than ${config.primary_dependent_value}.`
            });
        }

        if (config.primary_field_rule_name === 'DATE Format') {
            validationRules[fieldName].push({
                type: 'dateFormat',
                format: config.primary_field_rule_value,
                message: `${fieldName} must follow the format ${config.primary_field_rule_value}.`
            });
        }

        if (config.primary_field_rule_name === 'DATE Format') {
            validationRules[fieldName].push({
                type: 'dateFormat',
                format: config.primary_field_rule_value,
                message: `${fieldName} must follow the format ${config.primary_field_rule_value}.`
            });
        }
        // Add more rules based on configData...
    });

    return validationRules;
};

// Function to validate a single field based on its validation rules
export const validateField = (fieldName: string, value: any, rules: any[]) => {
    let errors: string[] = [];

    rules.forEach(rule => {
        switch (rule.type) {
            case 'required':
                if (!value) errors.push(rule.message);
                break;
            case 'number':
                if (isNaN(value)) errors.push(rule.message);
                break;
            case 'greaterThan':
                if (Number(value) <= Number(rule.value)) errors.push(rule.message);
                break;
            case 'dateFormat':
                // You can use a library like moment.js to validate the date format
                const isValidDate = moment(value, rule.format, true).isValid();
                if (!isValidDate) errors.push(rule.message);
                break;
            // Add more cases as needed...
        }
    });

    return errors;
};

/**************
 * RTV HEADER *
 **************/
export const getAllRtvStatus = async () => {
    return await RtvStatusMaster.findAll();
}

export const getAllReturnMaster = async () => {
    return await RtvReturnReasonMaster.findAll();
}

export const findExistingRtvHeaders = async (rtvNumbers: string[]): Promise<string[]> => {
    const existingRtvNumbers = await RtvHeader.findAll({
        where: {
            rtvNumber: rtvNumbers,
        },
        attributes: ['rtvNumber'],
    });

    return existingRtvNumbers.map(rtv => rtv.rtvNumber);
};

export const createRtvHeaders = async (data: any) => {
    try {
        const result = await RtvHeader.bulkCreate(data, {
            updateOnDuplicate: [
                'rtvNumber',
                'rtvStatus',
                'supplierCode',
                'rtvDate',
                'shippingByDate',
                'shipmentDate',
                'storeCode',
                'rtvReasonMasterId',
                'rtvInstruction',
                'orgRtvNumber'
            ]
        });
        return result;
    } catch (error) {
        throw error;
    }
};

export const processRtvHeader = (async (record: any) => {
    const bucketName = record.bucketName || record.s3.bucket.name;
    const objectKey = record.objectKey || record.s3.object.key;

    // Check if the file exists in S3
    const fileExists = await checkFileExists(bucketName, objectKey);
    if (!fileExists) {
        logger.error(`File was deleted before processing`, objectKey, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File doesn't exist: ${objectKey}`);
    }
    const fileColumns = [
        'RTV_NUMBER',
        'RTV_STATUS',
        'RTV_VENDOR_CODE',
        'RTV_CREATE_DATE',
        'RTV_SHIP_BY_DATE',
        'RTV_SHIPPED_DATE',
        'RTV_LOCATION',
        'RTV_REASON_DESCR',
        'RTV_INSTRUCTION',
        'ORIG_RTV_NUMBER'
    ];
    const archiveFileObjectKey = await getLastFileFromPoArchive(bucketName, objectKey);
    let archiveData: any = [];
    if (archiveFileObjectKey) {
        archiveData = await compareCsvFiles(bucketName, objectKey, archiveFileObjectKey, fileColumns);
    }
    const s3FilePath = `s3://${bucketName}/${objectKey}`;
    const data = await retrieveRemoteFileData(s3FilePath);
    await moveS3FileToArchive(bucketName, objectKey);

    const configData = await retrieveModuleConfig({ moduleName: 'RTV Header File Upload' });
    const validationRules = generateValidationRules(configData);
    const requiredFields: string[] = [];
    const rtvHeaderData: { [key: string]: { "RTV NUMBER": string, MESSAGE: string } } = {};

    let hasValidationErrors = false;
    (archiveData?.length > 0 ? archiveData : data[0].data).forEach((item: any) => {
        const rtvNumber = item.RTV_NO ? item.RTV_NO.toString() : "N/A";
        let missingMessages = '';

        for (const [field, rules] of Object.entries(validationRules)) {
            const fieldErrors = validateField(field, item[field], rules);
            if (fieldErrors.length > 0) {
                missingMessages += fieldErrors.join(' ') + ' ';
            }
        }

        if (missingMessages) {
            hasValidationErrors = true;
            if (rtvHeaderData[rtvNumber]) {
                rtvHeaderData[rtvNumber].MESSAGE += ` ${missingMessages}`;
            } else {
                rtvHeaderData[rtvNumber] = {
                    "RTV NUMBER": rtvNumber,
                    MESSAGE: missingMessages.trim()
                };
            }
        }
    });

    const missingFields = requiredFields.filter((field: PropertyKey) =>
        !data[0].data.some((item: { hasOwnProperty: (arg0: PropertyKey) => any; }) => item.hasOwnProperty(field))
    );

    if (missingFields.length > 0) {
        await sendEmailWithCsv(retailer.email, `CSV RTV Header validation error.`, `File is missing required fields: ${missingFields.join(', ')}`, null, null, null, ccEmails);
        logger.error(`File is missing required fields`, { missingFields: missingFields.join(', '), objectKey }, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File is missing required fields: ${missingFields.join(', ')}`);
    }

    // const rtvNumbers: string[] = (archiveData?.length > 0 ? archiveData : data[0].data)
    //     .filter(item => item.RTV_NO)
    //     .map(item => item.RTV_NO.toString());

    // const existingRtvNumbers = await findExistingRtvHeaders(rtvNumbers);

    const rtvStatus = await getAllRtvStatus();
    const rtvReturnMaster = await getAllReturnMaster();

    await InterfaceLog.upsert({
        noOfRowsRead: (archiveFileObjectKey && archiveData?.length === 0) ? 0 : (archiveData?.length > 0 ? archiveData : data[0]?.data)?.length,
        s3PoPath: objectKey,
        fileName: objectKey
    });


    const transformedData = (archiveFileObjectKey && archiveData?.length === 0) ? [] : (archiveData?.length > 0 ? archiveData : data[0].data)
        .filter((item: any) => requiredFields.every((field: any) => item.hasOwnProperty(field)))
        .map((item: any) => ({
            ...(item.RTV_NUMBER && { rtvNumber: item.RTV_NUMBER }),
            ...(item.RTV_STATUS && {
                rtvStatus: rtvStatus.find(status => status.code == item?.RTV_STATUS)?.id || null
            }),
            ...(item.RTV_VENDOR_CODE && { supplierCode: item.RTV_VENDOR_CODE }),
            ...(item.RTV_CREATE_DATE && { rtvDate: excelDateToMySQLDate(item.RTV_CREATE_DATE) }),
            ...(item.RTV_SHIP_BY_DATE && { shippingByDate: excelDateToMySQLDate(item.RTV_SHIP_BY_DATE) }),
            ...(item.RTV_SHIPPED_DATE && { shipmentDate: excelDateToMySQLDate(item.RTV_SHIPPED_DATE) }),
            ...(item.RTV_LOCATION && { storeCode: item.RTV_LOCATION }),
            ...(item.RTV_REASON_DESCR && {
                rtvReasonMasterId: rtvReturnMaster.find(reason => reason.code === item.RTV_REASON_DESCR.split('-')[0])?.id || null
            }),
            ...(item.RTV_INSTRUCTION && { rtvInstruction: item.RTV_INSTRUCTION }),
            ...(item.ORIG_RTV_NUMBER && { orgRtvNumber: item.ORIG_RTV_NUMBER }),
            createdAt: new Date(),
            updatedAt: new Date()
        }));

    // if (!archiveFileObjectKey && transformedData?.length === 0) {
    //     await sendEmailWithCsv(retailer.email, `CSV RTV Header validation error.`, `File has no data.`, null, null, null, ccEmails);
    //     logger.error(`File has no data.`, null, S3_EVENT_INDEX_PREFIX);
    //     throw new Error(`File has no data.`);
    // }

    await InterfaceLog.upsert({
        noOfRowsProcessed: transformedData.length, isFileIdentical: archiveFileObjectKey && archiveData?.length === 0,
        s3PoPath: objectKey,
        fileName: objectKey
    });
    await createRtvHeaders(transformedData);
    // RtvHeader
    const options = {
        fields: ["RTV NUMBER", "MESSAGE"],
        delimiter: ',',
        quote: '"',
        hasHeaders: true
    };

    // existingRtvNumbers.forEach((rtvNumber: string) => {
    //     rtvHeaderData[rtvNumber] = {
    //         "RTV NUMBER": rtvNumber,
    //         MESSAGE: `Already exists this RTV header.`
    //     };
    // });

    if (hasValidationErrors) {
        const csv = convertJsonToCsv(Object.values(rtvHeaderData), options);
        logger.error(`Issue found in csv file sent as an attachment.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `CSV RTV Header validation error.`, `Please find the attached CSV file.`, csv, `rtv-header-validation-data.csv`, null, ccEmails);
    } else {
        logger.info(`All data is valid and successfully processed.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `RTV Header upload success.`, `All data is valid and successfully processed.`, null, null, null, ccEmails);
    }
});

export const createRtvLines = async (data: any) => {
    try {
        const result = await RtvLines.bulkCreate(data, {
            updateOnDuplicate: [
                'rtvNumber',
                'productCode',
                'rtvQuantity',
                'shipmentQty',
                'rtvUnitCost',
                'rtvTotalCost'
            ]
        });
        return result;
    } catch (error) {
        throw error;
    }
};

export const processRtvLines = async (record: any) => {
    const bucketName = record.bucketName || record.s3.bucket.name;
    const objectKey = record.objectKey || record.s3.object.key;

    // Check if the file exists in S3
    const fileExists = await checkFileExists(bucketName, objectKey);
    if (!fileExists) {
        logger.error(`File was deleted before processing`, objectKey, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File doesn't exist: ${objectKey}`);
    }
    const fileColumns = [
        'RTV_NUMBER',
        'PRODUCT_CODE',
        'RTV_QTY',
        'RTV_SHIP_QTY',
        'RTV_COST',
        'RTV_COST_VAL'
    ];
    const archiveFileObjectKey = await getLastFileFromPoArchive(bucketName, objectKey);
    let archiveData: any = [];
    if (archiveFileObjectKey) {
        archiveData = await compareCsvFiles(bucketName, objectKey, archiveFileObjectKey, fileColumns);
    }
    const s3FilePath = `s3://${bucketName}/${objectKey}`;
    const data = await retrieveRemoteFileData(s3FilePath);
    await moveS3FileToArchive(bucketName, objectKey);

    const configData = await retrieveModuleConfig({ moduleName: 'RTV Lines File Upload' });
    const validationRules = generateValidationRules(configData);
    const requiredFields: string[] = [];
    const rtvLinesData: { [key: string]: { "RTV NUMBER": string, MESSAGE: string } } = {};

    let hasValidationErrors = false;
    (archiveData?.length > 0 ? archiveData : data[0].data).forEach((item: any) => {
        const rtvNumber = item.RTV_NUMBER ? item.RTV_NUMBER.toString() : "N/A";
        let missingMessages = '';

        for (const [field, rules] of Object.entries(validationRules)) {
            const fieldErrors = validateField(field, item[field], rules);
            if (fieldErrors.length > 0) {
                missingMessages += fieldErrors.join(' ') + ' ';
            }
        }

        if (missingMessages) {
            hasValidationErrors = true;
            if (rtvLinesData[rtvNumber]) {
                rtvLinesData[rtvNumber].MESSAGE += ` ${missingMessages}`;
            } else {
                rtvLinesData[rtvNumber] = {
                    "RTV NUMBER": rtvNumber,
                    MESSAGE: missingMessages.trim()
                };
            }
        }
    });

    const missingFields = requiredFields.filter((field: PropertyKey) =>
        !data[0].data.some((item: { hasOwnProperty: (arg0: PropertyKey) => any; }) => item.hasOwnProperty(field))
    );

    if (missingFields.length > 0) {
        await sendEmailWithCsv(retailer.email, `CSV RTV Lines validation error.`, `File is missing required fields: ${missingFields.join(', ')}`, null, null, null, ccEmails);
        logger.error(`File is missing required fields`, { missingFields: missingFields.join(', '), objectKey }, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File is missing required fields: ${missingFields.join(', ')}`);
    }
    await InterfaceLog.upsert({
        noOfRowsRead: (archiveFileObjectKey && archiveData?.length === 0) ? 0 : (archiveData?.length > 0 ? archiveData : data[0]?.data)?.length,
        s3PoPath: objectKey,
        fileName: objectKey
    });


    const transformedData = (archiveFileObjectKey && archiveData?.length === 0) ? [] : (archiveData?.length > 0 ? archiveData : data[0].data)
        .filter((item: any) => requiredFields.every((field: any) => item.hasOwnProperty(field)))
        .map((item: any) => ({
            rtvNumber: item.RTV_NUMBER || null,
            productCode: item.PRODUCT_CODE || null,
            rtvQuantity: item.RTV_QTY || 0,
            shipmentQty: item.RTV_SHIP_QTY || 0,
            rtvUnitCost: item.RTV_COST || 0,
            rtvTotalCost: item.RTV_COST_VAL || 0,
            createdAt: new Date(),
        }));

    // if (!archiveFileObjectKey && transformedData?.length === 0) {
    //     await sendEmailWithCsv(retailer.email, `CSV RTV Lines validation error.`, `File has no data.`, null, null, null, ccEmails);
    //     logger.error(`File has no data.`, null, S3_EVENT_INDEX_PREFIX);
    //     throw new Error(`File has no data.`);
    // }

    // Assuming you have a function to create RTV Line records
    await InterfaceLog.upsert({
        noOfRowsProcessed: transformedData.length, isFileIdentical: archiveFileObjectKey && archiveData?.length === 0,
        s3PoPath: objectKey,
        fileName: objectKey
    });
    await createRtvLines(transformedData);

    const options = {
        fields: ["RTV NUMBER", "MESSAGE"],
        delimiter: ',',
        quote: '"',
        hasHeaders: true
    };

    if (hasValidationErrors) {
        const csv = convertJsonToCsv(Object.values(rtvLinesData), options);
        logger.error(`Issue found in csv file sent as an attachment.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `CSV RTV Lines validation error.`, `Please find the attached CSV file.`, csv, `rtv-lines-validation-data.csv`, null, ccEmails);
    } else {
        logger.info(`All data is valid and successfully processed.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `RTV Lines upload success.`, `All data is valid and successfully processed.`, null, null, null, ccEmails);
    }
};

export const createSuppliers = async (data: any) => {
    try {
        const result = await SupplierMaster.bulkCreate(data, {
            updateOnDuplicate: [
                'supplierCode',
                'supplierCompanyName',
                'secondaryVendor',
                'primarySupplierCode',
                'vendorContactName',
                'supplierFirstName',
                'supplierLastName',
                'supplierMiddleName',
                'supplierAddress1',
                'supplierAddress2',
                'supplierAddress3',
                'supplierCity',
                'supplierZip',
                'supplierState',
                'supplierCountry',
                'active',
                'supplierPhoneNo',
                'supplierFaxNo',
                'supplierTelefax',
                'supplierEmail',
                'supplierLevel1Code',
                'supplierLevel1Desc',
                'supplierLevel2Code',
                'supplierLevel2Desc',
                'supplierTermType',
                'supplierCategory',
                'supplierType',
                'buyerCode',
                'tinNumber',
                'supplierReturnsPolicyCode',
                'vatRegisteredFlag',
                'chequePayeeName',
                'bankName',
                'planLeadTime',
                'supplierHoldPayment',
                'supplierFreightAllowancePer',
                'supplierFreightAmount',
                'supplierNote',
                'supplierDiscountProduct',
                'vendorDiscountOverall',
                'vendorDiscountPer',
                'vendorDiscountAmount',
                'supplierAttribute2',
                'supplierAttribute3',
                'supplierAttribute5',
                'supplierAttribute6',
                'supplierAttribute7',
                'supplierAttribute9',
                'supplierAttribute11',
                'supplierAttribute12',
                'supplierAttribute13',
                'supplierAttribute14',
                'supplierAttribute15',
                'supplierAttribute16',
                'supplierAttribute17',
                'supplierAttribute18',
                'supplierAttribute19',
                'supplierAttribute20',
                'supplierAttribute21'
            ]
        });
        return result;
    } catch (error) {
        throw error;
    }
};

export const createSupplierMapping = async (data: any) => {
    try {
        const result = await SupplierMapping.bulkCreate(data, {
            updateOnDuplicate: [
                'supplierCode',
                'primarySupplierCode',
            ]
        });
        return result;
    } catch (error) {
        throw error;
    }
}

export const processSuppliers = async (record: any) => {
    const bucketName = record.bucketName || record.s3.bucket.name;
    const objectKey = record.objectKey || record.s3.object.key;

    // Check if the file exists in S3
    const fileExists = await checkFileExists(bucketName, objectKey);
    if (!fileExists) {
        logger.error(`File was deleted before processing`, objectKey, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File doesn't exist: ${objectKey}`);
    }
    const fileColumns = [
        'VENDOR_CODE',
        'VENDOR_COMPANY_NAME',
        'SECONDARY_VENDOR_FLAG',
        'PRIMARY_VENDOR_CODE',
        'VENDOR_CONTACT_NAME',
        'VENDOR_FIRST_NAME',
        'VENDOR_LAST_NAME',
        'VENDOR_TERM_TYPE',
        'VENDOR_ADDRESS1',
        'VENDOR_ADDRESS2',
        'VENDOR_CITY',
        'VENDOR_ZIP',
        'VENDOR_COUNTRY',
        'VENDOR_DISCOUNT_SKU',
        'VENDOR_DISCOUNT_OVERALL',
        'VENDOR_DISCOUNT_PER',
        'VENDOR_DISCOUNT_AMOUNT',
        'VENDOR_ADDRESS3',
        'VENDOR_PHONE_NO',
        'VENDOR_FAX_NO',
        'VENDOR_TELEFAX',
        'VENDOR_EMAIL',
        'VENDOR_ATTRIBUTE2',
        'VENDOR_ATTRIBUTE3',
        'VENDOR_ATTRIBUTE5',
        'VENDOR_ATTRIBUTE6',
        'VENDOR_ATTRIBUTE7',
        'VENDOR_ATTRIBUTE9',
        'VENDOR_ATTRIBUTE11',
        'VENDOR_ATTRIBUTE12',
        'VENDOR_ATTRIBUTE13',
        'VENDOR_ATTRIBUTE14',
        'VENDOR_ATTRIBUTE15',
        'VENDOR_ATTRIBUTE16',
        'VENDOR_ATTRIBUTE17',
        'VENDOR_ATTRIBUTE18',
        'VENDOR_ATTRIBUTE19',
        'VENDOR_ATTRIBUTE20',
        'VENDOR_ATTRIBUTE21',
        'VENDOR_ATC',
        'VENDOR_PLAN_LEAD_TIME',
        'VENDOR_HOLD_PAYMENT',
        'VENDOR_FREIGHT_ALLOWANCE_PER',
        'VENDOR_FREIGHT_AMOUNT',
        'VENDOR_NOTE'
    ]
    const archiveFileObjectKey = await getLastFileFromPoArchive(bucketName, objectKey);
    let archiveData: any = [];
    if (archiveFileObjectKey) {
        archiveData = await compareCsvFiles(bucketName, objectKey, archiveFileObjectKey, fileColumns);
    }
    const s3FilePath = `s3://${bucketName}/${objectKey}`;
    const data = await retrieveRemoteFileData(s3FilePath);

    await moveS3FileToArchive(bucketName, objectKey);

    const configData = await retrieveModuleConfig({ moduleName: 'Supplier File Upload' });
    const validationRules = generateValidationRules(configData);
    const requiredFields: string[] = [];
    const supplierData: { [key: string]: { "SUPPLIER CODE": string, MESSAGE: string } } = {};

    let hasValidationErrors = false;
    (archiveData?.length > 0 ? archiveData : data[0].data).forEach((item: any) => {
        const supplierCode = item.VENDOR_CODE ? item.VENDOR_CODE.toString() : "N/A";
        let missingMessages = '';

        for (const [field, rules] of Object.entries(validationRules)) {
            const fieldErrors = validateField(field, item[field], rules);
            if (fieldErrors.length > 0) {
                missingMessages += fieldErrors.join(' ') + ' ';
            }
        }

        if (missingMessages) {
            hasValidationErrors = true;
            if (supplierData[supplierCode]) {
                supplierData[supplierCode].MESSAGE += ` ${missingMessages}`;
            } else {
                supplierData[supplierCode] = {
                    "SUPPLIER CODE": supplierCode,
                    MESSAGE: missingMessages.trim()
                };
            }
        }
    });

    const missingFields = requiredFields.filter((field: PropertyKey) =>
        !data[0].data.some((item: { hasOwnProperty: (arg0: PropertyKey) => any; }) => item.hasOwnProperty(field))
    );

    if (missingFields.length > 0) {
        await sendEmailWithCsv(retailer.email, `CSV Supplier validation error.`, `File is missing required fields: ${missingFields.join(', ')}`, null, null, null, ccEmails);
        logger.error(`File is missing required fields`, { missingFields: missingFields.join(', '), objectKey }, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File is missing required fields: ${missingFields.join(', ')}`);
    }

    let transformSupplierMapping = (archiveFileObjectKey && archiveData?.length === 0)
        ? []
        : (archiveData?.length > 0 ? archiveData : data[0].data)
            .filter((item: any) => item.VENDOR_CODE && item.PRIMARY_VENDOR_CODE) // Filters out 0, undefined, null, empty string
            .map((item: any) => ({
                supplierCode: item.VENDOR_CODE,
                primarySupplierCode: item.PRIMARY_VENDOR_CODE,
            }));


    await createSupplierMapping(transformSupplierMapping);
    await InterfaceLog.upsert({
        noOfRowsRead: (archiveFileObjectKey && archiveData?.length === 0) ? 0 : (archiveData?.length > 0 ? archiveData : data[0]?.data)?.length,
        s3PoPath: objectKey,
        fileName: objectKey
    });

    const sourceData = (archiveFileObjectKey && archiveData?.length === 0)
        ? []
        : (archiveData?.length > 0 ? archiveData : data[0].data);

    // Step 1: Build a Set of VENDOR_CODEs that have a primary vendor (SECONDARY_VENDOR_FLAG === 'N')
    const primaryVendorCodes = new Set(
        sourceData
            .filter((item: any) => requiredFields.every(field => item.hasOwnProperty(field)))
            .filter((item: any) => item.SECONDARY_VENDOR_FLAG === 'N')
            .map((item: any) => item.VENDOR_CODE)
    );

    // Step 2: Filter items based on the logic described
    const filteredData = sourceData.filter((item: any) => {
        const hasRequiredFields = requiredFields.every(field => item.hasOwnProperty(field));
        if (!hasRequiredFields) return false;

        const isPrimary = item.SECONDARY_VENDOR_FLAG === 'N';
        const isAllowedSecondary = item.SECONDARY_VENDOR_FLAG === 'Y' && !primaryVendorCodes.has(item.VENDOR_CODE);

        return isPrimary || isAllowedSecondary;
    });


    // Step 3: Transform the data
    const transformedData = filteredData.map((item: any) => ({
        supplierCode: item.VENDOR_CODE,
        supplierCompanyName: item.VENDOR_COMPANY_NAME,
        secondaryVendor: item.SECONDARY_VENDOR_FLAG,
        primarySupplierCode: item.PRIMARY_VENDOR_CODE,
        vendorContactName: item.VENDOR_CONTACT_NAME,
        supplierFirstName: item.VENDOR_FIRST_NAME,
        supplierLastName: item.VENDOR_LAST_NAME,
        supplierMiddleName: item.VENDOR_MIDDLE_NAME,
        supplierAddress1: item.VENDOR_ADDRESS1,
        supplierAddress2: item.VENDOR_ADDRESS2,
        supplierAddress3: item.VENDOR_ADDRESS3,
        supplierCity: item.VENDOR_CITY,
        supplierZip: item.VENDOR_ZIP,
        supplierState: item.VENDOR_STATE,
        supplierCountry: item.VENDOR_COUNTRY,
        active: 1,
        supplierPhoneNo: item.VENDOR_PHONE_NO,
        supplierFaxNo: item.VENDOR_FAX_NO,
        supplierTelefax: item.VENDOR_TELEFAX,
        supplierEmail: item.VENDOR_EMAIL,
        supplierLevel1Code: item.VENDOR_LEVEL1_CODE,
        supplierLevel1Desc: item.VENDOR_LEVEL1_DESC,
        supplierLevel2Code: item.VENDOR_LEVEL2_CODE,
        supplierLevel2Desc: item.VENDOR_LEVEL2_DESC,
        supplierTermType: item.VENDOR_TERM_TYPE,
        supplierCategory: item.VENDOR_CATEGORY,
        supplierType: item.VENDOR_TYPE,
        buyerCode: item.VENDOR_ATTRIBUTE2 || null,
        tinNumber: item.TIN_NUMBER,
        supplierReturnsPolicyCode: item.VENDOR_RETURNS_POLICY_CODE,
        vatRegisteredFlag: item.VAT_REGISTERED_FLAG === 'Y' ? 1 : 0,
        chequePayeeName: item.CHEQUE_PAYEE_NAME,
        bankName: item.BANK_NAME,
        planLeadTime: item.VENDOR_PLAN_LEAD_TIME || 0,
        supplierHoldPayment: item.VENDOR_HOLD_PAYMENT,
        supplierFreightAllowancePer: item.VENDOR_FREIGHT_ALLOWANCE_PER || 0,
        supplierFreightAmount: item.VENDOR_FREIGHT_AMOUNT || 0,
        supplierNote: item.VENDOR_NOTE,
        supplierDiscountProduct: item.VENDOR_DISCOUNT_SKU === 'Y' ? 1 : 0,
        vendorDiscountOverall: item.VENDOR_DISCOUNT_OVERALL === 'Y' ? 1 : 0,
        vendorDiscountPer: item.VENDOR_DISCOUNT_PER,
        vendorDiscountAmount: item.VENDOR_DISCOUNT_AMOUNT,
        supplierAttribute2: item.VENDOR_ATTRIBUTE2 || null,
        supplierAttribute3: item.VENDOR_ATTRIBUTE3 || null,
        supplierAttribute5: item.VENDOR_ATTRIBUTE5 || null,
        supplierAttribute6: item.VENDOR_ATTRIBUTE6 || null,
        supplierAttribute7: item.VENDOR_ATTRIBUTE7 || null,
        supplierAttribute9: item.VENDOR_ATTRIBUTE9 || null,
        supplierAttribute11: item.VENDOR_ATTRIBUTE11 || null,
        supplierAttribute12: item.VENDOR_ATTRIBUTE12 || null,
        supplierAttribute13: item.VENDOR_ATTRIBUTE13 || null,
        supplierAttribute14: item.VENDOR_ATTRIBUTE14 || null,
        supplierAttribute15: item.VENDOR_ATTRIBUTE15 || null,
        supplierAttribute16: item.VENDOR_ATTRIBUTE16 || null,
        supplierAttribute17: item.VENDOR_ATTRIBUTE17 || null,
        supplierAttribute18: item.VENDOR_ATTRIBUTE18 || null,
        supplierAttribute19: item.VENDOR_ATTRIBUTE19 || null,
        supplierAttribute20: item.VENDOR_ATTRIBUTE20 || null,
        supplierAttribute21: item.VENDOR_ATTRIBUTE21 || null,
        createdAt: new Date(),
        updatedAt: new Date()
    }));

    // if (!archiveFileObjectKey && transformedData?.length === 0) {
    //     await sendEmailWithCsv(retailer.email, `CSV Supplier validation error.`, `File has no data.`, null, null, null, ccEmails);
    //     logger.error(`File has no data.`, null, S3_EVENT_INDEX_PREFIX);
    //     throw new Error(`File has no data.`);
    // }

    await InterfaceLog.upsert({
        noOfRowsProcessed: transformedData.length, isFileIdentical: archiveFileObjectKey && archiveData?.length === 0,
        s3PoPath: objectKey,
        fileName: objectKey
    });
    await createSuppliers(transformedData);

    const options = {
        fields: ["SUPPLIER CODE", "MESSAGE"],
        delimiter: ',',
        quote: '"',
        hasHeaders: true
    };

    if (hasValidationErrors) {
        const csv = convertJsonToCsv(Object.values(supplierData), options);
        logger.error(`Issue found in csv file sent as an attachment.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `CSV Supplier validation error.`, `Please find the attached CSV file.`, csv, `supplier-validation-data.csv`, null, ccEmails);
    } else {
        logger.info(`All data is valid and successfully processed.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `Supplier upload success.`, `All data is valid and successfully processed.`, null, null, null, ccEmails);
    }
};


/******************
 * Product Module *
 ******************/
export const createProducts = async (data: any) => {
    const CHUNK_SIZE = 10000;
    try {
        for (let i = 0; i < data.length; i += CHUNK_SIZE) {
            const chunk = data.slice(i, i + CHUNK_SIZE);
            await ProductMaster.bulkCreate(chunk, {
                updateOnDuplicate: [
                    'productCode',
                    'productShortDesc',
                    'productLevelId',
                    'productFullDesc',
                    'uniqueProductCode',
                    'departmentCode',
                    'classCode',
                    'subClassCode',
                    'productType',
                    'brandCode',
                    'productListing',
                    'productStatus',
                    'mfrCode',
                    'mfrDesc',
                    'privateLabelFlag',
                    'merchandiseFlag',
                    'taxCode',
                    'countryOfOrigin',
                    'shelfLife',
                    'buyerCodeLevel1',
                    'buyerCodeLevel2',
                    'buyerCodeLevel3',
                    'buyerCodeLevel4',
                    'buyerCodeLevel5',
                    'packSize',
                    'packSizeUnit',
                    'brandGroup',
                    'createdBy',
                    'modifiedBy',
                    'active',
                    'deleted',
                    'returnPolicy',
                    'buyingUom',
                    'sellingUom',
                    'buySellConvFactor',
                    'newProductDate',
                    'height',
                    'width',
                    'depth',
                    'weight',
                    'avgLeadTime',
                    'brandType',
                    'nosFlag',
                    'outrightConcessFlg',
                    'supplierCode',
                    'orderingType',
                    'vendorReturnPolicy',
                    'standardPack',
                    'innerPack'
                ]
            });
        }
        return true;
    } catch (error) {
        console.error('Error in createProducts:', error);
        throw error;
    }
};

export const getProductLevel = async () => {
    return await ProductLevelMaster.findAll();
}
export const createProductLevel = async (data: any) => {
    const CHUNK_SIZE = 50000;
    try {
        for (let i = 0; i < data.length; i += CHUNK_SIZE) {
            const chunk = data.slice(i, i + CHUNK_SIZE);
            await ProductLevelMaster.bulkCreate(chunk, {
                updateOnDuplicate: ['code1', 'description1', 'code2', 'description2', 'code3', 'description3', 'code4', 'description4']
            });
        }
        return true;
    } catch (error) {
        console.error('Error in createProductsLevel:', error);
        throw error;
    }
}
export const processProducts = async (record: any) => {
    const bucketName = record.bucketName || record.s3.bucket.name;
    const objectKey = record.objectKey || record.s3.object.key;

    // Check if the file exists in S3
    const fileExists = await checkFileExists(bucketName, objectKey);
    if (!fileExists) {
        logger.error(`File was deleted before processing`, objectKey, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File doesn't exist: ${objectKey}`);
    }

    const fileColumns = [
        'PRODUCT_CODE',
        'PRODUCT_DESCRIPTION',
        'PRODUCT_SHORT_DESC',
        'EAN_NUMBER',
        'PROD_LEVEL1_CODE',
        'PROD_LEVEL1_DESC',
        'PROD_LEVEL2_CODE',
        'PROD_LEVEL2_DESC',
        'PROD_LEVEL3_CODE',
        'PROD_LEVEL3_DESC',
        'PROD_LEVEL4_CODE',
        'PROD_LEVEL4_DESC',
        'PROD_LEVEL5_CODE',
        'PROD_LEVEL5_DESC',
        'BRAND_LEVEL1_CODE',
        'BRAND_LEVEL1_DESC',
        'BRAND_LEVEL2_CODE',
        'BRAND_LEVEL2_DESC',
        'BRAND_LEVEL3_CODE',
        'BRAND_LEVEL3_DESC',
        'BRAND_LEVEL4_CODE',
        'BRAND_LEVEL4_DESC',
        'BRAND_LEVEL5_CODE',
        'BRAND_LEVEL5_DESC',
        'SEASON_YEAR',
        'SEASON_CODE',
        'SEASON_NAME',
        'MFR_CODE',
        'MFR_NAME',
        'MERCHANDISE_RANGE_CODE',
        'MERCHANDISE_RANGE_DESC',
        'MERCHANDISE_ROLE_CODE',
        'MERCHANDISE_ROLE_DESC',
        'PRODUCT_FINISH_CODE',
        'PRODUCT_FINISH_DESC',
        'PRODUCT_FIT_CODE',
        'PRODUCT_FIT_DESC',
        'PRODUCT_FABRIC_CODE',
        'PRODUCT_FABRIC_DESC',
        'BUYING_UOM',
        'SELLING_UOM',
        'BUY_SELL_CONV_FACTOR',
        'NEW_PRODUCT_DATE',
        'HEIGHT',
        'WIDTH',
        'DEPTH',
        'WEIGHT',
        'ABC_CLASSIFICATION',
        'MINIMUM_LEVEL',
        'MAXIMUM_LEVEL',
        'AVG_LEAD_TIME',
        'BRAND_TYPE',
        'PARENT_FLG',
        'PRODUCT_STATUS',
        'NEVER_OUT_FLG',
        'OUTRIGHT_CONCESS_FLG',
        'VENDOR_CODE',
        'BUYER_LEVEL1_CODE',
        'DISCONTINUED_DATE',
        'IMG_PATH',
        'PROD_ATTRIBUTE1',
        'PROD_ATTRIBUTE2',
        'PROD_ATTRIBUTE3',
        'PROD_ATTRIBUTE4',
        'PROD_ATTRIBUTE5',
        'PROD_ATTRIBUTE6',
        'PROD_ATTRIBUTE7',
        'PROD_ATTRIBUTE8',
        'PROD_ATTRIBUTE9',
        'PROD_ATTRIBUTE10',
        'ARC_DATE',
        'GENDER',
        'PIVOTAL_SIZE_FLG',
        'prod_attribute11',
        'prod_attribute12',
        'prod_attribute13',
        'prod_attribute14',
        'prod_attribute15',
        'prod_attribute16',
        'prod_attribute17',
        'prod_attribute18',
        'prod_attribute19',
        'prod_attribute20',
        'prod_attribute21',
        'prod_attribute22',
        'prod_attribute23',
        'prod_attribute24',
        'prod_attribute25',
        'prod_attribute26',
        'prod_attribute27',
        'prod_attribute28',
        'prod_attribute29',
        'prod_attribute30',
        'prod_attribute31',
        'prod_attribute32',
        'prod_attribute33',
        'prod_attribute34',
        'prod_attribute35',
        'prod_attribute36',
        'prod_attribute37',
        'prod_attribute38',
        'prod_attribute39',
        'prod_attribute40',
        'prod_attribute41',
        'prod_attribute42',
        'prod_attribute43',
        'prod_attribute44',
        'prod_attribute45',
        'prod_attribute46',
        'prod_attribute47',
        'prod_attribute48',
        'prod_attribute49',
        'prod_attribute50',
        'PRODUCT_STYLE_CODE',
        'PRODUCT_STYLE_DESC',
        'PRODUCT_COLOR',
        'PRODUCT_SIZE',
        'PRODUCT_BRAND_CODE',
        'PRODUCT_BRAND_VALUE',
        'CREATED_DATE',
        'UPDATED_DATE',
        'PRODUCT_TYPE',
        'Ordering_Type',
        'Best_Seller',
        'Promotion_Pack',
        'BUYER_LEVEL1_DESC',
        'BUYER_LEVEL3_DESC',
        'MERCHANDISE_FLG',
        'VENDOR_PART_NUMBER',
        'VENDOR_RETURN_POLICY',
        'STANDARD_PACK',
        'INNER_PACK'
    ];
    const archiveFileObjectKey = await getLastFileFromPoArchive(bucketName, objectKey);
    let archiveData: any = [];
    if (archiveFileObjectKey) {
        archiveData = await compareCsvFiles(bucketName, objectKey, archiveFileObjectKey, fileColumns);
    }
    const s3FilePath = `s3://${bucketName}/${objectKey}`;
    const data = await retrieveRemoteFileData(s3FilePath);
    await moveS3FileToArchive(bucketName, objectKey);

    const configData = await retrieveModuleConfig({ moduleName: 'Product File Upload' });
    const validationRules = generateValidationRules(configData);
    const requiredFields: string[] = [];
    const productData: { [key: string]: { "PRODUCT CODE": string, MESSAGE: string } } = {};

    let hasValidationErrors = false;
    (archiveData?.length > 0 ? archiveData : data[0].data).forEach((row: any) => {
        const productCode = row.PRODUCT_CODE ? row.PRODUCT_CODE.toString() : "N/A";
        let missingMessages = '';

        for (const [field, rules] of Object.entries(validationRules)) {
            const fieldErrors = validateField(field, row[field], rules);
            if (fieldErrors.length > 0) {
                missingMessages += fieldErrors.join(' ') + ' ';
            }
        }

        if (missingMessages) {
            hasValidationErrors = true;
            if (productData[productCode]) {
                productData[productCode].MESSAGE += ` ${missingMessages}`;
            } else {
                productData[productCode] = {
                    "PRODUCT CODE": productCode,
                    MESSAGE: missingMessages.trim()
                };
            }
        }
    });

    const missingFields = requiredFields.filter((field: PropertyKey) =>
        !data[0].data.some((item: { hasOwnProperty: (arg0: PropertyKey) => any; }) => item.hasOwnProperty(field))
    );

    if (missingFields.length > 0) {
        await sendEmailWithCsv(retailer.email, `CSV Product validation error.`, `File is missing required fields: ${missingFields.join(', ')}`, null, null, null, ccEmails);
        logger.error(`File is missing required fields`, { missingFields: missingFields.join(', '), objectKey }, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File is missing required fields: ${missingFields.join(', ')}`);
    }
    const uniqueProductLevelSet = new Set();
    const uniqueProductLevelData = (archiveFileObjectKey && archiveData?.length === 0)
        ? []
        : (archiveData?.length > 0 ? archiveData : (data[0]?.data || [])).filter((row: any) => {
            const key = `${row.PROD_LEVEL1_CODE}-${row.PROD_LEVEL2_CODE}-${row.PROD_LEVEL3_CODE}-${row.PROD_LEVEL4_CODE}`;

            if (uniqueProductLevelSet.has(key)) {
                return false; // Skip duplicates
            }

            uniqueProductLevelSet.add(key);
            return true; // Keep unique values
        }).map((row: any) => ({
            code1: row.PROD_LEVEL1_CODE,
            description1: row.PROD_LEVEL1_DESC,
            code2: row.PROD_LEVEL2_CODE,
            description2: row.PROD_LEVEL2_DESC,
            code3: row.PROD_LEVEL3_CODE,
            description3: row.PROD_LEVEL3_DESC,
            code4: row.PROD_LEVEL4_CODE,
            description4: row.PROD_LEVEL4_DESC
        }));

    await createProductLevel(uniqueProductLevelData);

    const productLevelData = await getProductLevel();
    let level = 0;
    const productLevelMap = new Map(productLevelData.map(item => [
        `${item.code1}-${item.code2}-${item.code3}-${item.code4}`, item.id
    ]));
    await InterfaceLog.upsert({
        noOfRowsRead: (archiveFileObjectKey && archiveData?.length === 0) ? 0 : (archiveData?.length > 0 ? archiveData : data[0]?.data)?.length,
        s3PoPath: objectKey,
        fileName: objectKey
    });

    const transformedData = (archiveFileObjectKey && archiveData?.length === 0) ? [] : (archiveData?.length > 0 ? archiveData : data[0].data).map((row: any) => {
        const uniqueKey = `${row.PROD_LEVEL1_CODE}-${row.PROD_LEVEL2_CODE}-${row.PROD_LEVEL3_CODE}-${row.PROD_LEVEL4_CODE}`;
        const productLevelId = productLevelMap.get(uniqueKey) || null;
        return {
            productCode: row.PRODUCT_CODE,
            productShortDesc: row.PRODUCT_SHORT_DESC,
            productLevelId,
            productFullDesc: row.PRODUCT_DESCRIPTION,
            uniqueProductCode: row.EAN_NUMBER,
            departmentCode: row.PROD_LEVEL1_CODE,
            classCode: row.PROD_LEVEL2_CODE,
            subClassCode: row.PROD_LEVEL3_CODE,
            productType: row.PRODUCT_TYPE,
            brandCode: row.BRAND_LEVEL1_CODE,
            productListing: row.PRODUCT_STATUS,
            productStatus: row.PRODUCT_STATUS,
            mfrCode: row.MFR_CODE,
            mfrDesc: row.MFR_NAME,
            privateLabelFlag: row.PARENT_FLG === 'Y',
            merchandiseFlag: row.MERCHANDISE_FLG === 'Y',
            taxCode: row.ABC_CLASSIFICATION,
            countryOfOrigin: row.COUNTRY_OF_ORIGIN,
            shelfLife: row.SHELF_LIFE,
            buyerCodeLevel1: row.BUYER_LEVEL1_CODE,
            buyerCodeLevel2: row.BUYER_LEVEL2_CODE,
            buyerCodeLevel3: row.BUYER_LEVEL3_DESC,
            buyerCodeLevel4: row.BUYER_LEVEL4_CODE,
            buyerCodeLevel5: row.BUYER_LEVEL5_CODE,
            packSize: row.STANDARD_PACK,
            packSizeUnit: row.INNER_PACK,
            brandGroup: row.BRAND_LEVEL1_DESC,
            createdBy: row.CREATED_BY,
            modifiedBy: row.UPDATED_BY,
            active: row.PRODUCT_STATUS === 'A' || row.PRODUCT_STATUS === 'N',
            deleted: row.DELETED === 'Y',
            returnPolicy: row.RETURN_POLICY === 'Y',
            productAttr: {
                prodAttribute1: row.PROD_ATTRIBUTE1 || '',
                prodAttribute2: row.PROD_ATTRIBUTE2 || '',
                prodAttribute3: row.PROD_ATTRIBUTE3 || '',
                prodAttribute4: row.PROD_ATTRIBUTE4 || '',
                prodAttribute5: row.PROD_ATTRIBUTE5 || '',
                prodAttribute6: row.PROD_ATTRIBUTE6 || '',
                prodAttribute7: row.PROD_ATTRIBUTE7 || '',
                prodAttribute8: row.PROD_ATTRIBUTE8 || '',
                prodAttribute9: row.PROD_ATTRIBUTE9 || '',
                prodAttribute10: row.PROD_ATTRIBUTE10 || '',
                prodAttribute11: row.PROD_ATTRIBUTE11 || '',
                prodAttribute12: row.PROD_ATTRIBUTE12 || '',
                prodAttribute13: row.PROD_ATTRIBUTE13 || '',
                prodAttribute14: row.PROD_ATTRIBUTE14 || '',
                prodAttribute15: row.PROD_ATTRIBUTE15 || '',
                prodAttribute16: row.PROD_ATTRIBUTE16 || '',
                prodAttribute17: row.PROD_ATTRIBUTE17 || '',
                prodAttribute18: row.PROD_ATTRIBUTE18 || '',
                prodAttribute19: row.PROD_ATTRIBUTE19 || '',
                prodAttribute20: row.PROD_ATTRIBUTE20 || '',
                prodAttribute21: row.PROD_ATTRIBUTE21 || '',
                prodAttribute22: row.PROD_ATTRIBUTE22 || '',
                prodAttribute23: row.PROD_ATTRIBUTE23 || '',
                prodAttribute24: row.PROD_ATTRIBUTE24 || '',
                prodAttribute25: row.PROD_ATTRIBUTE25 || '',
                prodAttribute26: row.PROD_ATTRIBUTE26 || '',
                prodAttribute27: row.PROD_ATTRIBUTE27 || '',
                prodAttribute28: row.PROD_ATTRIBUTE28 || '',
                prodAttribute29: row.PROD_ATTRIBUTE29 || '',
                prodAttribute30: row.PROD_ATTRIBUTE30 || '',
                prodAttribute31: row.PROD_ATTRIBUTE31 || '',
                prodAttribute32: row.PROD_ATTRIBUTE32 || '',
                prodAttribute33: row.PROD_ATTRIBUTE33 || '',
                prodAttribute34: row.PROD_ATTRIBUTE34 || '',
                prodAttribute35: row.PROD_ATTRIBUTE35 || '',
                prodAttribute36: row.PROD_ATTRIBUTE36 || '',
                prodAttribute37: row.PROD_ATTRIBUTE37 || '',
                prodAttribute38: row.PROD_ATTRIBUTE38 || '',
                prodAttribute39: row.PROD_ATTRIBUTE39 || '',
                prodAttribute40: row.PROD_ATTRIBUTE40 || '',
                prodAttribute41: row.PROD_ATTRIBUTE41 || '',
                prodAttribute42: row.PROD_ATTRIBUTE42 || '',
                prodAttribute43: row.PROD_ATTRIBUTE43 || '',
                prodAttribute44: row.PROD_ATTRIBUTE44 || '',
                prodAttribute45: row.PROD_ATTRIBUTE45 || '',
                prodAttribute46: row.PROD_ATTRIBUTE46 || '',
                prodAttribute47: row.PROD_ATTRIBUTE47 || '',
                prodAttribute48: row.PROD_ATTRIBUTE48 || '',
                prodAttribute49: row.PROD_ATTRIBUTE49 || '',
                prodAttribute50: row.PROD_ATTRIBUTE50 || '',
            },
            buyingUom: row.BUYING_UOM,
            sellingUom: row.SELLING_UOM,
            buySellConvFactor: parseFloat(row.BUY_SELL_CONV_FACTOR) || null,
            newProductDate: row.NEW_PRODUCT_DATE,
            height: parseFloat(row.HEIGHT) || 0,
            width: parseFloat(row.WIDTH) || 0,
            depth: parseFloat(row.DEPTH) || 0,
            weight: parseFloat(row.WEIGHT) || 0,
            avgLeadTime: parseFloat(row.AVG_LEAD_TIME) || null,
            brandType: row.BRAND_TYPE,
            nosFlag: row.NEVER_OUT_FLG === 'Y',
            outrightConcessFlg: row.OUTRIGHT_CONCESS_FLG === 'Y',
            supplierCode: row.VENDOR_CODE,
            orderingType: row.Ordering_Type,
            vendorReturnPolicy: row.VENDOR_RETURN_POLICY,
            standardPack: row.STANDARD_PACK,
            innerPack: row.INNER_PACK,
            createdAt: new Date(),
            // updatedAt: new Date()
        };
    });

    // if (!archiveFileObjectKey && transformedData?.length === 0) {
    //     await sendEmailWithCsv(retailer.email, `CSV Product validation error.`, `File has no data.`, null, null, null, ccEmails);
    //     logger.error(`File has no data.`, null, S3_EVENT_INDEX_PREFIX);
    //     throw new Error(`File has no data.`);
    // }

    await InterfaceLog.upsert({
        noOfRowsProcessed: transformedData.length, isFileIdentical: archiveFileObjectKey && archiveData?.length === 0,
        s3PoPath: objectKey,
        fileName: objectKey
    });
    await createProducts(transformedData);

    const options = {
        fields: ["PRODUCT CODE", "MESSAGE"],
        delimiter: ',',
        quote: '"',
        hasHeaders: true
    };

    if (hasValidationErrors) {
        const csv = convertJsonToCsv(Object.values(productData), options);
        logger.error(`Issue found in csv file sent as an attachment.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `CSV Product validation error.`, `Please find the attached CSV file.`, csv, `product-validation-data.csv`, null, ccEmails);
    } else {
        logger.info(`All data is valid and successfully processed.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `Product upload success.`, `All data is valid and successfully processed.`, null, null, null, ccEmails);
    }
};

/***********************
 * Store Master Module *
 ***********************/

export const getGeoLevelMaster = async () => {
    return await GeoLevelMaster.findAll();
}

export const createStoreMaster = async (data: any) => {
    const CHUNK_SIZE = 5000;
    try {
        for (let i = 0; i < data.length; i += CHUNK_SIZE) {
            const chunk = data.slice(i, i + CHUNK_SIZE);
            await StoreMaster.bulkCreate(chunk, {
                updateOnDuplicate: [
                    'storeCode',
                    'storeDescription',
                    'storeShortDescription',
                    'geoLevelId',
                    'storeAddress1',
                    'storeAddress2',
                    'storeZip',
                    'storePhoneNum',
                    'storeFaxNum',
                    'storeAttribute6', // Store manager
                    'storeAttribute7', // Area of the store
                    'storeAttribute8', // GL COMPANY CODE
                    'storeType',
                    'storeGroup',
                    'storeOpening',
                    'storeClosing'
                ]
            });
        }
        return true;
    } catch (error) {
        throw error;
    }
}

export const createGeoLevel = async (data: any) => {
    const CHUNK_SIZE = 10000;
    try {
        for (let i = 0; i < data.length; i += CHUNK_SIZE) {
            const chunk = data.slice(i, i + CHUNK_SIZE);
            await GeoLevelMaster.bulkCreate(chunk, {
                updateOnDuplicate: ['code1', 'description1', 'code2', 'description2', 'code3', 'description3', 'code4', 'description4', 'code5', 'description5']
            });
        }
        return true;
    } catch (error) {
        throw error;
    }
}

export const processStores = async (record: any) => {
    const bucketName = record.bucketName || record.s3.bucket.name;
    const objectKey = record.objectKey || record.s3.object.key;

    // Check if the file exists in S3
    const fileExists = await checkFileExists(bucketName, objectKey);
    if (!fileExists) {
        logger.error(`File was deleted before processing`, objectKey, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File doesn't exist: ${objectKey}`);
    }
    const fileColumns = [
        'STORE_CODE',
        'STORE_DESCRIPTION',
        'STORE_SHORT_DESCRIPTION',
        'GEO_LEVEL1_CODE',
        'GEO_LEVEL1_DESC',
        'GEO_LEVEL2_CODE',
        'GEO_LEVEL2_DESC',
        'GEO_LEVEL3_CODE',
        'GEO_LEVEL3_DESC',
        'GEO_LEVEL4_CODE',
        'GEO_LEVEL4_DESC',
        'GEO_LEVEL5_CODE',
        'GEO_LEVEL5_DESC',
        'STORE_ADDRESS1',
        'STORE_ADDRESS2',
        'STORE_PHONE_NO',
        'STORE_FAX_NO',
        'STORE_ZIP',
        'STORE_TYPE',
        'STORE_GROUP',
        'STORE_FORMAT',
        'STORE_OPENING_DATE',
        'STORE_CLOSING_DATE',
        'STORE_ATTRIBUTE1',
        'STORE_ATTRIBUTE6',
        'STORE_ATTRIBUTE7',
        'STORE_ATTRIBUTE8'
    ];
    const archiveFileObjectKey = await getLastFileFromPoArchive(bucketName, objectKey);
    let archiveData: any = [];
    if (archiveFileObjectKey) {
        archiveData = await compareCsvFiles(bucketName, objectKey, archiveFileObjectKey, fileColumns);
    }
    const s3FilePath = `s3://${bucketName}/${objectKey}`;
    const data = await retrieveRemoteFileData(s3FilePath);
    await moveS3FileToArchive(bucketName, objectKey);

    const configData = await retrieveModuleConfig({ moduleName: 'Store File Upload' });
    const validationRules = generateValidationRules(configData);
    const requiredFields: string[] = [];
    const storeData: { [key: string]: { "STORE CODE": string, MESSAGE: string } } = {};

    let hasValidationErrors = false;
    (archiveData?.length > 0 ? archiveData : data[0].data).forEach((row: any) => {
        const storeCode = row.STORE_CODE ? row.STORE_CODE.toString() : "N/A";
        let missingMessages = '';

        for (const [field, rules] of Object.entries(validationRules)) {
            const fieldErrors = validateField(field, row[field], rules);
            if (fieldErrors.length > 0) {
                missingMessages += fieldErrors.join(' ') + ' ';
            }
        }

        if (missingMessages) {
            hasValidationErrors = true;
            if (storeData[storeCode]) {
                storeData[storeCode].MESSAGE += ` ${missingMessages}`;
            } else {
                storeData[storeCode] = {
                    "STORE CODE": storeCode,
                    MESSAGE: missingMessages.trim()
                };
            }
        }
    });

    const missingFields = requiredFields.filter((field: PropertyKey) =>
        !data[0].data.some((item: { hasOwnProperty: (arg0: PropertyKey) => any; }) => item.hasOwnProperty(field))
    );

    if (missingFields.length > 0) {
        await sendEmailWithCsv(retailer.email, `CSV Store validation error.`, `File is missing required fields: ${missingFields.join(', ')}`, null, null, null, ccEmails);
        logger.error(`File is missing required fields`, { missingFields: missingFields.join(', '), objectKey }, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File is missing required fields: ${missingFields.join(', ')}`);
    }
    const uniqueGeoLevelSet = new Set();
    const uniqueGeoLevelData = (archiveFileObjectKey && archiveData?.length === 0)
        ? []
        : (archiveData?.length > 0 ? archiveData : (data[0]?.data || [])).filter((row: any) => {
            const key = `${row.GEO_LEVEL1_CODE}-${row.GEO_LEVEL2_CODE}-${row.GEO_LEVEL3_CODE}-${row.GEO_LEVEL4_CODE}-${row.GEO_LEVEL5_CODE}`;

            if (uniqueGeoLevelSet.has(key)) {
                return false; // Skip duplicates
            }

            uniqueGeoLevelSet.add(key);
            return true; // Keep unique values
        }).map((row: any) => ({
            code1: row.GEO_LEVEL1_CODE,
            description1: row.GEO_LEVEL1_DESC,
            code2: row.GEO_LEVEL2_CODE,
            description2: row.GEO_LEVEL2_DESC,
            code3: row.GEO_LEVEL3_CODE,
            description3: row.GEO_LEVEL3_DESC,
            code4: row.GEO_LEVEL4_CODE,
            description4: row.GEO_LEVEL4_DESC,
            code5: row.GEO_LEVEL5_CODE,
            description5: row.GEO_LEVEL5_DESC,
        }));

    await createGeoLevel(uniqueGeoLevelData);
    const allGeoLevels = await getGeoLevelMaster();
    const geoLevelMap = new Map(allGeoLevels.map(item => [
        `${item.code1}-${item.code2}-${item.code3}-${item.code4}-${item.code5}`, item.id
    ]));

    await InterfaceLog.upsert({
        noOfRowsRead: (archiveFileObjectKey && archiveData?.length === 0) ? 0 : (archiveData?.length > 0 ? archiveData : data[0]?.data)?.length,
        s3PoPath: objectKey,
        fileName: objectKey
    });

    const transformedData = (archiveFileObjectKey && archiveData?.length === 0) ? [] : (archiveData?.length > 0 ? archiveData : data[0].data).map((row: any) => {
        const geoLevelId = geoLevelMap.get(`${row.GEO_LEVEL1_CODE}-${row.GEO_LEVEL2_CODE}-${row.GEO_LEVEL3_CODE}-${row.GEO_LEVEL4_CODE}-${row.GEO_LEVEL5_CODE}`) || null;
        return {
            storeCode: row.STORE_CODE,
            storeDescription: row.STORE_DESCRIPTION,
            storeShortDescription: row.STORE_SHORT_DESCRIPTION,
            geoLevelId,
            storeAddress1: row.STORE_ADDRESS1,
            storeAddress2: row.STORE_ADDRESS2,
            storeZip: row.STORE_ZIP,
            storePhoneNum: row.STORE_PHONE_NO,
            storeFaxNum: row.STORE_FAX_NO,
            storeAttr: {
                storeAttribute1: row.STORE_ATTRIBUTE1,
            },
            storeAttribute6: row.STORE_ATTRIBUTE6, // Store manager
            storeAttribute7: row.STORE_ATTRIBUTE7, // Area of the store
            storeAttribute8: row.STORE_ATTRIBUTE8, // GL COMPANY CODE
            storeType: row.STORE_TYPE || '',
            storeGroup: row.STORE_GROUP || '',
            storeOpening: row.STORE_OPENING_DATE,
            storeClosing: row.STORE_CLOSING_DATE,
            createdAt: new Date(),
            // updatedAt: new Date()
        };
    });
    // console.log("🚀 ~ transformedData ~ transformedData:", transformedData)

    // if (!archiveFileObjectKey && transformedData?.length === 0) {
    //     await sendEmailWithCsv(retailer.email, `CSV Store validation error.`, `File has no data.`, null, null, null, ccEmails);
    //     logger.error(`File has no data.`, null, S3_EVENT_INDEX_PREFIX);
    //     throw new Error(`File has no data.`);
    // }

    await InterfaceLog.upsert({
        noOfRowsProcessed: transformedData.length, isFileIdentical: archiveFileObjectKey && archiveData?.length === 0,
        s3PoPath: objectKey,
        fileName: objectKey
    });
    await createStoreMaster(transformedData);

    const options = {
        fields: ["STORE CODE", "MESSAGE"],
        delimiter: ',',
        quote: '"',
        hasHeaders: true
    };

    if (hasValidationErrors) {
        const csv = convertJsonToCsv(Object.values(storeData), options);
        logger.error(`Issue found in csv file sent as an attachment.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `CSV Store validation error.`, `Please find the attached CSV file.`, csv, `store-validation-data.csv`, null, ccEmails);
    } else {
        logger.info(`All data is valid and successfully processed.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `Store upload success.`, `All data is valid and successfully processed.`, null, null, null, ccEmails);
    }
};

/***********************
 * Process GRN Voucher *
 ***********************/
export const createGrnVouchers = async (data: any) => {
    logger.info(`GRN Voucher Line added`, { data: data[0] }, S3_EVENT_INDEX_PREFIX);
    const CHUNK_SIZE = 1000;
    try {
        for (let i = 0; i < data.length; i += CHUNK_SIZE) {
            const chunk = data.slice(i, i + CHUNK_SIZE);
            const result = await PolGrn.bulkCreate(chunk, {
                updateOnDuplicate: [
                    'voTransNo',
                    'productCode',
                    'voTransDate',
                    'storeCode',
                    'supplierCode',
                    'voType',
                    'poDate',
                    'poTransNo',
                    'voTotQty',
                    'voNetVal',
                    'voDiscVal',
                    'voTaxVal',
                    'voTotValAtPrice',
                    'retReasonCode',
                    'shippedDate',
                    'originalCost',
                    'loadDate',
                    'voDate',
                    'derivedColumn1',
                    'derivedColumn2',
                    'derivedColumn3',
                    'derivedColumn4',
                    'derivedColumn5',
                    'derivedColumn6',
                    'derivedColumn7',
                    'derivedColumn8',
                    'derivedColumn9',
                    'derivedColumn10',
                    'derivedColumn11',
                    'derivedColumn12',
                    'derivedColumn13',
                    'derivedColumn14',
                    'derivedColumn15',
                    'derivedColumn16'
                ]
            });
            logger.info(`GRN Voucher Line data insert rows`, { rowLength: result.length }, S3_EVENT_INDEX_PREFIX)
        }
        return true;
    } catch (error) {
        throw error;
    }
};


export const createGrnHeaders = async (data: any) => {
    logger.info(`GRN Header processing started`, { data: data[0] }, S3_EVENT_INDEX_PREFIX);
    const isValidNumber = (value: any) =>
        typeof value === 'number' && !isNaN(value) ||
        (typeof value === 'string' && /^\d+(\.\d+)?$/.test(value));

    const aggregatedData = data.reduce((acc: any, item: any) => {
        const key = item.voTransNo;
        if (!acc[key]) {
            acc[key] = {
                voTransNo: item.voTransNo,
                storeCode: item.storeCode,
                supplierCode: item.supplierCode,
                voTransDate: item.voTransDate,
                poTransNo: item.poTransNo,
                poDate: item.poDate,
                sumOfVoTotQty: 0,
                sumOfVoNetVal: 0,
                sumOfVoDiscVal: 0,
                sumOfVoTotValAtPrice: 0,
                sumOfOriginalCost: 0,
                createdAt: new Date(),
            };
        }

        acc[key].sumOfVoTotQty += isValidNumber(item.voTotQty) ? Number(item.voTotQty) : 0;
        acc[key].sumOfVoNetVal += isValidNumber(item.voNetVal) ? Number(item.voNetVal) : 0;
        acc[key].sumOfVoDiscVal += isValidNumber(item.voDiscVal) ? Number(item.voDiscVal) : 0;
        acc[key].sumOfVoTotValAtPrice += isValidNumber(item.voTotValAtPrice) ? Number(item.voTotValAtPrice) : 0;
        acc[key].sumOfOriginalCost += isValidNumber(item.originalCost) ? Number(item.originalCost) : 0;

        return acc;
    }, {});

    const transformedData = Object.values(aggregatedData);

    try {
        const result = await PohGrn.bulkCreate(transformedData, {
            updateOnDuplicate: [
                'storeCode',
                'supplierCode',
                'voTransDate',
                'poDate',
                'sumOfVoTotQty',
                'sumOfVoNetVal',
                'sumOfVoDiscVal',
                'sumOfVoTotValAtPrice',
                'sumOfOriginalCost'
            ]
        });
        logger.info(`GRN Header data inserted`, { rowLength: result.length }, S3_EVENT_INDEX_PREFIX);
        return true;
    } catch (error) {
        console.log("🚀 ~ createGrnHeaders ~ error:", error)
        throw error;
    }
};

export const updateRescheduleFlag = async (data: any) => {
    const CHUNK_SIZE = 10000;
    try {
        for (let i = 0; i < data.length; i += CHUNK_SIZE) {
            const chunk = data.slice(i, i + CHUNK_SIZE);
            const poNumbers = chunk.map((item: any) => item.poTransNo);
            if (poNumbers.length > 0) {
                const result = await PohSchedule.update({ canReschedule: false }, {
                    where: {
                        poNumber: { [Op.in]: poNumbers }
                    }
                });
                logger.info(`Reschedule flag updated of total PO Number from GRN.`, { rowLength: result?.length }, S3_EVENT_INDEX_PREFIX)
            }
        }
        return true;
    } catch (error) {
        throw error;
    }
}

export const processPolGrnVouchers = async (record: any) => {
    const bucketName = record.bucketName || record.s3.bucket.name;
    const objectKey = record.objectKey || record.s3.object.key;

    // Check if the file exists in S3
    const fileExists = await checkFileExists(bucketName, objectKey);
    if (!fileExists) {
        logger.error(`File was deleted before processing`, objectKey, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File doesn't exist: ${objectKey}`);
    }
    const fileColumns = [
        'VO_TRANS_DATE',
        'STORE_CODE',
        'VENDOR_CODE',
        'VO_TYPE',
        'VO_TRANS_NO',
        'PRODUCT_CODE',
        'PO_DATE',
        'PO_TRANS_NO',
        'VO_TOT_QTY',
        'VO_NET_VAL',
        'VO_DISC_VAL',
        'VO_TAX_VAL',
        'VO_TOT_VAL_AT_PRICE',
        'RET_REASON_CODE',
        'SHIPPED_DATE',
        'ORIGINAL_COST',
        'LOAD_DATE',
        'VO_DATE',
        'Derived Column 1',
        'Derived Column 2',
        'Derived Column 3',
        'Derived Column 4',
        'Derived Column 5',
        'Derived Column 6',
        'Derived Column 7',
        'Derived Column 8',
        'Derived Column 9',
        'Derived Column 10',
        'Derived Column 11',
        'Derived Column 12',
        'Derived Column 13',
        'Derived Column 14',
        'Derived Column 15',
        'Derived Column 16'
    ];
    const archiveFileObjectKey = await getLastFileFromPoArchive(bucketName, objectKey);
    let archiveData: any = [];
    if (archiveFileObjectKey) {
        logger.info(`processPolGrnVouchers comparison started.`, objectKey, S3_EVENT_INDEX_PREFIX);
        archiveData = await compareCsvFiles(bucketName, objectKey, archiveFileObjectKey, fileColumns);
        logger.info(`processPolGrnVouchers comparison Ended.`, { archiveData: archiveData ? archiveData?.length : null }, S3_EVENT_INDEX_PREFIX);
    }
    const s3FilePath = `s3://${bucketName}/${objectKey}`;
    const data = await retrieveRemoteFileData(s3FilePath);
    await moveS3FileToArchive(bucketName, objectKey);

    const configData = await retrieveModuleConfig({ moduleName: 'GRN Voucher File Upload' });
    const validationRules = generateValidationRules(configData);
    const requiredFields: string[] = [];
    const grnVoucherData: { [key: string]: { "VO TRANS NO": string, MESSAGE: string } } = {};

    let hasValidationErrors = false;
    (archiveData?.length > 0 ? archiveData : data[0].data).forEach((item: any) => {
        const voTransNo = item.VO_TRANS_NO ? item.VO_TRANS_NO.toString() : "N/A";
        let missingMessages = '';

        for (const [field, rules] of Object.entries(validationRules)) {
            const fieldErrors = validateField(field, item[field], rules);
            if (fieldErrors.length > 0) {
                missingMessages += fieldErrors.join(' ') + ' ';
            }
        }

        if (missingMessages) {
            hasValidationErrors = true;
            if (grnVoucherData[voTransNo]) {
                grnVoucherData[voTransNo].MESSAGE += ` ${missingMessages}`;
            } else {
                grnVoucherData[voTransNo] = {
                    "VO TRANS NO": voTransNo,
                    MESSAGE: missingMessages.trim()
                };
            }
        }
    });

    const missingFields = requiredFields.filter((field: PropertyKey) =>
        !data[0].data.some((item: { hasOwnProperty: (arg0: PropertyKey) => any; }) => item.hasOwnProperty(field))
    );

    if (missingFields.length > 0) {
        await sendEmailWithCsv(retailer.email, `CSV GRN Voucher validation error.`, `File is missing required fields: ${missingFields.join(', ')}`, null, null, null, ccEmails);
        logger.error(`File is missing required fields`, { missingFields: missingFields.join(', '), objectKey }, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File is missing required fields: ${missingFields.join(', ')}`);
    }

    await InterfaceLog.upsert({
        noOfRowsRead: (archiveFileObjectKey && archiveData?.length === 0) ? 0 : (archiveData?.length > 0 ? archiveData : data[0]?.data)?.length,
        s3PoPath: objectKey,
        fileName: objectKey
    });


    const transformedData = (archiveFileObjectKey && archiveData?.length === 0) ? [] : (archiveData?.length > 0 ? archiveData : data[0].data).map((item: any) => ({
        voTransDate: excelDateToMySQLDate(item.VO_TRANS_DATE),
        storeCode: item.STORE_CODE,
        supplierCode: item.VENDOR_CODE,
        voType: item.VO_TYPE,
        voTransNo: item.VO_TRANS_NO,
        productCode: item.PRODUCT_CODE,
        poDate: excelDateToMySQLDate(item.PO_DATE),
        poTransNo: item.PO_TRANS_NO,
        voTotQty: item.VO_TOT_QTY,
        voNetVal: item.VO_NET_VAL,
        voDiscVal: item.VO_DISC_VAL,
        voTaxVal: item.VO_TAX_VAL,
        voTotValAtPrice: item.VO_TOT_VAL_AT_PRICE,
        retReasonCode: item.RET_REASON_CODE,
        shippedDate: excelDateToMySQLDate(item.SHIPPED_DATE),
        originalCost: item.ORIGINAL_COST,
        loadDate: excelDateToMySQLDate(item.LOAD_DATE) || null,
        voDate: excelDateToMySQLDate(item.VO_DATE) || null,
        derivedColumn1: item['Derived Column 1'],
        derivedColumn2: item['Derived Column 2'],
        derivedColumn3: item['Derived Column 3'],
        derivedColumn4: item['Derived Column 4'],
        derivedColumn5: item['Derived Column 5'],
        derivedColumn6: item['Derived Column 6'],
        derivedColumn7: item['Derived Column 7'],
        derivedColumn8: item['Derived Column 8'],
        derivedColumn9: item['Derived Column 9'],
        derivedColumn10: item['Derived Column 10'],
        derivedColumn11: item['Derived Column 11'],
        derivedColumn12: item['Derived Column 12'],
        derivedColumn13: item['Derived Column 13'],
        derivedColumn14: item['Derived Column 14'],
        derivedColumn15: item['Derived Column 15'],
        derivedColumn16: item['Derived Column 16'],
        createdAt: new Date(),
        // updatedAt: new Date()
    }));

    // if (!archiveFileObjectKey && transformedData?.length === 0) {
    //     await sendEmailWithCsv(retailer.email, `CSV GRN Voucher validation error.`, `File has no data.`, null, null, null, ccEmails);
    //     logger.error(`File has no data.`, null, S3_EVENT_INDEX_PREFIX);
    //     throw new Error(`File has no data.`);
    // }

    await InterfaceLog.upsert({
        noOfRowsProcessed: transformedData.length, isFileIdentical: archiveFileObjectKey && archiveData?.length === 0,
        s3PoPath: objectKey,
        fileName: objectKey
    });
    await createGrnHeaders(transformedData);
    await createGrnVouchers(transformedData);
    await updateRescheduleFlag(transformedData);
    // PohGrn
    const options = {
        fields: ["VO TRANS NO", "MESSAGE"],
        delimiter: ',',
        quote: '"',
        hasHeaders: true
    };

    if (hasValidationErrors) {
        const csv = convertJsonToCsv(Object.values(grnVoucherData), options);
        logger.error(`Issue found in csv file sent as an attachment.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `CSV GRN Voucher validation error.`, `Please find the attached CSV file.`, csv, `grn-voucher-validation-data.csv`, null, ccEmails);
    } else {
        logger.info(`All data is valid and successfully processed.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `GRN Voucher upload success.`, `All data is valid and successfully processed.`, null, null, null, ccEmails);
    }
};

/*******************************
 * Vendor Bills Payment Module *
 *******************************/
export const createVendorBillsPayments = async (data: any) => {
    const CHUNK_SIZE = 1000;
    try {
        for (let i = 0; i < data.length; i += CHUNK_SIZE) {
            const chunk = data.slice(i, i + CHUNK_SIZE);
            await VendorBillsPayments.bulkCreate(chunk, {
                updateOnDuplicate: [
                    'supplierCode',
                    'poNumber',
                    'invoiceNumber',
                    'deliveryDate',
                    'storeCode',
                    'receivedAmount',
                    'otherInvoiceNumber',
                    'paymentStatus',
                    'billDate',
                    'billTotalAmount',
                    'vendorBillNumber',
                    'checkNo',
                    'subsidiaryCompanyId',
                    'prgCompanyName',
                    'nameOnPrint',
                    'billPaymentAmount',
                    'referenceNumber',
                    'billCreditType',
                    'deduction',
                    'withholdingTax',
                    'dateTransmitted',
                    'collectionSite',
                    'dateReceivedFromHqReleasing',
                    'dateReleasedToSupplier',
                    'receivedBy',
                    'needOrYN',
                    'orCrArSiNum',
                    'poStatus',
                    'billStatus',
                    'isOnline',
                    'particulars',
                    'purchasePriceVarianceVatIn',
                    'remarks',
                    'vendbillTotalDeduction',
                    'paidAmount',
                    'netDeductionAmountVatEx',
                    'vat12Percent',
                    'deductionWithholdingTax'
                ]
            });
        }
        return true;
    } catch (error) {
        throw error;
    }
};

export const processPoPayments = async (record: any) => {
    const bucketName = record.bucketName || record.s3.bucket.name;
    const objectKey = record.objectKey || record.s3.object.key;

    // Check if the file exists in S3
    const fileExists = await checkFileExists(bucketName, objectKey);
    if (!fileExists) {
        logger.error(`File was deleted before processing`, objectKey, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File doesn't exist: ${objectKey}`);
    }
    const fileColumns = [
        'VENDOR_CODE',
        'VENDOR_COMPANY_NAME',
        'PO_NUMBER',
        'DELIVERY_DATE',
        'LOCATION_ID',
        'LOCATION_CODE',
        'STORE_NAME',
        'RECEIVED_AMOUNT',
        'INVOICE_NUMBER',
        'OTHER_INVOICE_NUMBER',
        'PAYMENT_STATUS',
        'BILL_DATE',
        'BILL_TOTAL_AMOUNT',
        'VENDOR_BILL_NUMBER',
        'CHECK_NO',
        'SUBSIDIARY_COMPANY_ID',
        'PRG_COMPANY_NAME',
        'NAME_ON_PRINT',
        'BILL_PAYMENT_AMOUNT',
        'REFERENCE_NUMBER',
        'BILL_CREDIT_TYPE',
        'DEDUCTION',
        'WITHHOLDING_TAX',
        'DATE_TRANSMITTED',
        'COLLECTION_SITE',
        'DATE_RECEIVED_FROM_HQ_RELEASING',
        'DATE_RELEASED_TO_SUPPLIER',
        'RECEIVED_BY',
        'NEED_OR_Y_OR_N',
        'OR_CR_AR_SI_NUM',
        'PO_STATUS',
        'BILL_STATUS',
        'IS_ONLINE',
        'PARTICULARS',
        'PURCHASE_PRICE_VARIANCE_VAT_IN',
        'REMARKS',
        'VENDBILL_TOTAL_DEDUCTION',
        'PAID_AMOUNT',
        'NET_DEDUCTION_AMOUNT_VAT_EX',
        'VAT_12_PERCENT',
        'DEDUCTION_WITHOLDING_TAX'
    ];
    const archiveFileObjectKey = await getLastFileFromPoArchive(bucketName, objectKey);
    let archiveData: any = [];
    if (archiveFileObjectKey) {
        archiveData = await compareCsvFiles(bucketName, objectKey, archiveFileObjectKey, fileColumns);
    }
    const s3FilePath = `s3://${bucketName}/${objectKey}`;
    const data = await retrieveRemoteFileData(s3FilePath);
    await moveS3FileToArchive(bucketName, objectKey);

    const configData = await retrieveModuleConfig({ moduleName: 'Payments File Upload' });
    const validationRules = generateValidationRules(configData);
    const requiredFields: string[] = [];
    const paymentData: { [key: string]: { "INVOICE NUMBER": string, MESSAGE: string } } = {};

    let hasValidationErrors = false;
    (archiveData?.length > 0 ? archiveData : data[0].data).forEach((row: any) => {
        const invoiceNumber = row.INVOICE_NUMBER ? row.INVOICE_NUMBER.toString() : "N/A";
        let missingMessages = '';

        for (const [field, rules] of Object.entries(validationRules)) {
            const fieldErrors = validateField(field, row[field], rules);
            if (fieldErrors.length > 0) {
                missingMessages += fieldErrors.join(' ') + ' ';
            }
        }

        if (missingMessages) {
            hasValidationErrors = true;
            if (paymentData[invoiceNumber]) {
                paymentData[invoiceNumber].MESSAGE += ` ${missingMessages}`;
            } else {
                paymentData[invoiceNumber] = {
                    "INVOICE NUMBER": invoiceNumber,
                    MESSAGE: missingMessages.trim()
                };
            }
        }
    });

    const missingFields = requiredFields.filter((field: PropertyKey) =>
        !data[0].data.some((item: { hasOwnProperty: (arg0: PropertyKey) => any; }) => item.hasOwnProperty(field))
    );

    if (missingFields.length > 0) {
        await sendEmailWithCsv(retailer.email, `CSV Payments validation error.`, `File is missing required fields: ${missingFields.join(', ')}`, null, null, null, ccEmails);
        logger.error(`File is missing required fields`, { missingFields: missingFields.join(', '), objectKey }, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File is missing required fields: ${missingFields.join(', ')}`);
    }

    await InterfaceLog.upsert({
        noOfRowsRead: (archiveFileObjectKey && archiveData?.length === 0) ? 0 : (archiveData?.length > 0 ? archiveData : data[0]?.data)?.length,
        s3PoPath: objectKey,
        fileName: objectKey
    });


    const transformedData = (archiveFileObjectKey && archiveData?.length === 0) ? [] : (archiveData?.length > 0 ? archiveData : data[0].data).map((row: any) => ({
        supplierCode: row.VENDOR_CODE,
        poNumber: row.PO_NUMBER,
        deliveryDate: row.DELIVERY_DATE ? new Date(row.DELIVERY_DATE) : null,
        storeCode: row.LOCATION_CODE,
        receivedAmount: row.RECEIVED_AMOUNT || 0,
        invoiceNumber: row.INVOICE_NUMBER,
        otherInvoiceNumber: row.OTHER_INVOICE_NUMBER,
        paymentStatus: row.PAYMENT_STATUS,
        billDate: row.BILL_DATE ? new Date(row.BILL_DATE) : null,
        billTotalAmount: row.BILL_TOTAL_AMOUNT || 0,
        vendorBillNumber: row.VENDOR_BILL_NUMBER,
        checkNo: row.CHECK_NO || null,
        subsidiaryCompanyId: row.SUBSIDIARY_COMPANY_ID,
        prgCompanyName: row.PRG_COMPANY_NAME,
        nameOnPrint: row.NAME_ON_PRINT,
        billPaymentAmount: row.BILL_PAYMENT_AMOUNT || 0,
        referenceNumber: row.REFERENCE_NUMBER,
        billCreditType: row.BILL_CREDIT_TYPE,
        deduction: row.DEDUCTION || 0,
        withholdingTax: row.WITHHOLDING_TAX || 0,
        dateTransmitted: row.DATE_TRANSMITTED ? new Date(row.DATE_TRANSMITTED) : null,
        collectionSite: row.COLLECTION_SITE || null,
        dateReceivedFromHqReleasing: row.DATE_RECEIVED_FROM_HQ_RELEASING ? new Date(row.DATE_RECEIVED_FROM_HQ_RELEASING) : null,
        dateReleasedToSupplier: row.DATE_RELEASED_TO_SUPPLIER ? new Date(row.DATE_RELEASED_TO_SUPPLIER) : null,
        receivedBy: row.RECEIVED_BY || null,
        needOrYN: row.NEED_OR_Y_OR_N,
        orCrArSiNum: row.OR_CR_AR_SI_NUM,
        poStatus: row.PO_STATUS,
        billStatus: row.BILL_STATUS,
        isOnline: row.IS_ONLINE,
        particulars: row.PARTICULARS,
        purchasePriceVarianceVatIn: row.PURCHASE_PRICE_VARIANCE_VAT_IN || 0,
        remarks: row.REMARKS,
        vendbillTotalDeduction: row.VENDBILL_TOTAL_DEDUCTION || 0,
        paidAmount: row.PAID_AMOUNT || 0,
        netDeductionAmountVatEx: row.NET_DEDUCTION_AMOUNT_VAT_EX || 0,
        vat12Percent: row.VAT_12_PERCENT || 0,
        deductionWithholdingTax: row.DEDUCTION_WITHOLDING_TAX || 0,
        createdAt: new Date(),
        // updatedAt: new Date()
    }));

    // if (!archiveFileObjectKey && transformedData?.length === 0) {
    //     await sendEmailWithCsv(retailer.email, `CSV Payments validation error.`, `File has no data.`, null, null, null, ccEmails);
    //     logger.error(`File has no data.`, null, S3_EVENT_INDEX_PREFIX);
    //     throw new Error(`File has no data.`);
    // }

    await InterfaceLog.upsert({
        noOfRowsProcessed: transformedData.length, isFileIdentical: archiveFileObjectKey && archiveData?.length === 0,
        s3PoPath: objectKey,
        fileName: objectKey
    });
    await createVendorBillsPayments(transformedData);

    const options = {
        fields: ["INVOICE NUMBER", "MESSAGE"],
        delimiter: ',',
        quote: '"',
        hasHeaders: true
    };

    if (hasValidationErrors) {
        const csv = convertJsonToCsv(Object.values(paymentData), options);
        logger.error(`Issue found in csv file sent as an attachment.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `CSV Payments validation error.`, `Please find the attached CSV file.`, csv, `payments-validation-data.csv`, null, ccEmails);
    } else {
        logger.info(`All data is valid and successfully processed.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `Payments upload success.`, `All data is valid and successfully processed.`, null, null, null, ccEmails);
    }
};

export const createPaymentTerms = async (data: any) => {
    try {
        const result = await PaymentTermMaster.bulkCreate(data, {
            updateOnDuplicate: ['code', 'description']
        });
        return result;
    } catch (error) {
        throw error;
    }
};

export const processPaymentTerms = async (record: any) => {
    const bucketName = record.bucketName || record.s3.bucket.name;
    const objectKey = record.objectKey || record.s3.object.key;

    // Check if the file exists in S3
    const fileExists = await checkFileExists(bucketName, objectKey);
    if (!fileExists) {
        logger.error(`File was deleted before processing`, objectKey, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File doesn't exist: ${objectKey}`);
    }
    const fileColumns = [
        'PAYMENT_TYPE_CODE',
        'PAYMENT_TYPE_DESC'
    ];
    const archiveFileObjectKey = await getLastFileFromPoArchive(bucketName, objectKey);
    let archiveData: any = [];
    if (archiveFileObjectKey) {
        archiveData = await compareCsvFiles(bucketName, objectKey, archiveFileObjectKey, fileColumns);
    }
    const s3FilePath = `s3://${bucketName}/${objectKey}`;
    const data = await retrieveRemoteFileData(s3FilePath);
    await moveS3FileToArchive(bucketName, objectKey);

    const configData = await retrieveModuleConfig({ moduleName: 'Payment Terms File Upload' });
    const validationRules = generateValidationRules(configData);
    const requiredFields: string[] = [];
    const paymentTermsData: { [key: string]: { "PAYMENT TYPE CODE": string, MESSAGE: string } } = {};

    let hasValidationErrors = false;
    (archiveData?.length > 0 ? archiveData : data[0].data).forEach((item: any) => {
        const paymentTypeCode = item.PAYMENT_TYPE_CODE ? item.PAYMENT_TYPE_CODE.toString() : "N/A";
        let missingMessages = '';

        for (const [field, rules] of Object.entries(validationRules)) {
            const fieldErrors = validateField(field, item[field], rules);
            if (fieldErrors.length > 0) {
                missingMessages += fieldErrors.join(' ') + ' ';
            }
        }

        if (missingMessages) {
            hasValidationErrors = true;
            if (paymentTermsData[paymentTypeCode]) {
                paymentTermsData[paymentTypeCode].MESSAGE += ` ${missingMessages}`;
            } else {
                paymentTermsData[paymentTypeCode] = {
                    "PAYMENT TYPE CODE": paymentTypeCode,
                    MESSAGE: missingMessages.trim()
                };
            }
        }
    });

    const missingFields = requiredFields.filter((field: PropertyKey) =>
        !data[0].data.some((item: { hasOwnProperty: (arg0: PropertyKey) => any; }) => item.hasOwnProperty(field))
    );

    if (missingFields.length > 0) {
        await sendEmailWithCsv(retailer.email, `CSV Payment Terms validation error.`, `File is missing required fields: ${missingFields.join(', ')}`, null, null, null, ccEmails);
        logger.error(`File is missing required fields`, { missingFields: missingFields.join(', '), objectKey }, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File is missing required fields: ${missingFields.join(', ')}`);
    }

    await InterfaceLog.upsert({
        noOfRowsRead: (archiveFileObjectKey && archiveData?.length === 0) ? 0 : (archiveData?.length > 0 ? archiveData : data[0]?.data)?.length,
        s3PoPath: objectKey,
        fileName: objectKey
    });

    const transformedData = (archiveFileObjectKey && archiveData?.length === 0) ? [] : (archiveData?.length > 0 ? archiveData : data[0].data).map((item: any) => ({
        code: item.PAYMENT_TYPE_CODE,
        description: item.PAYMENT_TYPE_DESC,
        createdAt: new Date(),
        // updatedAt: new Date()
    }));

    // if (!archiveFileObjectKey && transformedData?.length === 0) {
    //     await sendEmailWithCsv(retailer.email, `CSV Payment Terms validation error.`, `File has no data.`, null, null, null, ccEmails);
    //     logger.error(`File has no data.`, null, S3_EVENT_INDEX_PREFIX);
    //     throw new Error(`File has no data.`);
    // }

    await InterfaceLog.upsert({
        noOfRowsProcessed: transformedData.length, isFileIdentical: archiveFileObjectKey && archiveData?.length === 0,
        s3PoPath: objectKey,
        fileName: objectKey
    });
    await createPaymentTerms(transformedData);

    const options = {
        fields: ["PAYMENT TYPE CODE", "MESSAGE"],
        delimiter: ',',
        quote: '"',
        hasHeaders: true
    };

    if (hasValidationErrors) {
        const csv = convertJsonToCsv(Object.values(paymentTermsData), options);
        logger.error(`Issue found in csv file sent as an attachment.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `CSV Payment Terms validation error.`, `Please find the attached CSV file.`, csv, `payment-terms-validation-data.csv`, null, ccEmails);
    } else {
        logger.info(`All data is valid and successfully processed.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `Payment Terms upload success.`, `All data is valid and successfully processed.`, null, null, null, ccEmails);
    }
};

export const createProductUpcDims = async (data: any) => {
    const CHUNK_SIZE = 1000;
    try {
        for (let i = 0; i < data.length; i += CHUNK_SIZE) {
            const chunk = data.slice(i, i + CHUNK_SIZE);
            await ProductUpcDim.bulkCreate(chunk, {
                updateOnDuplicate: ['productCode', 'productUpcCode', 'productUpcType']
            });
        }
        return true;
    } catch (error) {
        throw error;
    }
};

export const processProductUpcDims = async (record: any) => {
    const bucketName = record.bucketName || record.s3.bucket.name;
    const objectKey = record.objectKey || record.s3.object.key;

    // Check if the file exists in S3
    const fileExists = await checkFileExists(bucketName, objectKey);
    if (!fileExists) {
        logger.error(`File was deleted before processing`, objectKey, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File doesn't exist: ${objectKey}`);
    }
    const fileColumns = [
        'PRODUCT_CODE',
        'PRODUCT_UPC_CODE',
        'PRODUCT_UPC_TYPE'
    ];
    const archiveFileObjectKey = await getLastFileFromPoArchive(bucketName, objectKey);
    let archiveData: any = [];
    if (archiveFileObjectKey) {
        archiveData = await compareCsvFiles(bucketName, objectKey, archiveFileObjectKey, fileColumns);
    }
    const s3FilePath = `s3://${bucketName}/${objectKey}`;
    const data = await retrieveRemoteFileData(s3FilePath);
    await moveS3FileToArchive(bucketName, objectKey);

    const configData = await retrieveModuleConfig({ moduleName: 'Product UPC File Upload' });
    const validationRules = generateValidationRules(configData);
    const requiredFields: string[] = [];
    const productUpcData: { [key: string]: { "PRODUCT CODE": string, MESSAGE: string } } = {};

    let hasValidationErrors = false;
    (archiveData?.length > 0 ? archiveData : data[0].data).forEach((row: any) => {
        const productCode = row.PRODUCT_CODE ? row.PRODUCT_CODE.toString() : "N/A";
        let missingMessages = '';

        for (const [field, rules] of Object.entries(validationRules)) {
            const fieldErrors = validateField(field, row[field], rules);
            if (fieldErrors.length > 0) {
                missingMessages += fieldErrors.join(' ') + ' ';
            }
        }

        if (missingMessages) {
            hasValidationErrors = true;
            if (productUpcData[productCode]) {
                productUpcData[productCode].MESSAGE += ` ${missingMessages}`;
            } else {
                productUpcData[productCode] = {
                    "PRODUCT CODE": productCode,
                    MESSAGE: missingMessages.trim()
                };
            }
        }
    });

    const missingFields = requiredFields.filter((field: PropertyKey) =>
        !data[0].data.some((item: { hasOwnProperty: (arg0: PropertyKey) => any; }) => item.hasOwnProperty(field))
    );

    if (missingFields.length > 0) {
        await sendEmailWithCsv(retailer.email, `CSV Product UPC validation error.`, `File is missing required fields: ${missingFields.join(', ')}`, null, null, null, ccEmails);
        logger.error(`File is missing required fields`, { missingFields: missingFields.join(', '), objectKey }, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File is missing required fields: ${missingFields.join(', ')}`);
    }

    await InterfaceLog.upsert({
        noOfRowsRead: (archiveFileObjectKey && archiveData?.length === 0) ? 0 : (archiveData?.length > 0 ? archiveData : data[0]?.data)?.length,
        s3PoPath: objectKey,
        fileName: objectKey
    });

    const transformedData = (archiveFileObjectKey && archiveData?.length === 0) ? [] : (archiveData?.length > 0 ? archiveData : data[0].data).map((row: any) => ({
        productCode: row.PRODUCT_CODE,
        productUpcCode: row.PRODUCT_UPC_CODE,
        productUpcType: row.PRODUCT_UPC_TYPE,
        createdAt: new Date(),
        // updatedAt: new Date()
    }));

    // if (!archiveFileObjectKey && transformedData?.length === 0) {
    //     await sendEmailWithCsv(retailer.email, `CSV Product UPC validation error.`, `File has no data.`, null, null, null, ccEmails);
    //     logger.error(`File has no data.`, null, S3_EVENT_INDEX_PREFIX);
    //     throw new Error(`File has no data.`);
    // }

    await InterfaceLog.upsert({
        noOfRowsProcessed: transformedData.length, isFileIdentical: archiveFileObjectKey && archiveData?.length === 0,
        s3PoPath: objectKey,
        fileName: objectKey
    });
    await createProductUpcDims(transformedData);

    const options = {
        fields: ["PRODUCT CODE", "MESSAGE"],
        delimiter: ',',
        quote: '"',
        hasHeaders: true
    };

    if (hasValidationErrors) {
        const csv = convertJsonToCsv(Object.values(productUpcData), options);
        logger.error(`Issue found in csv file sent as an attachment.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `CSV Product UPC validation error.`, `Please find the attached CSV file.`, csv, `product-upc-validation-data.csv`, null, ccEmails);
    } else {
        logger.info(`All data is valid and successfully processed.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `Product UPC upload success.`, `All data is valid and successfully processed.`, null, null, null, ccEmails);
    }
};

export const createProductVendorCostDims = async (data: any) => {
    const CHUNK_SIZE = 10000;
    try {
        for (let i = 0; i < data.length; i += CHUNK_SIZE) {
            const chunk = data.slice(i, i + CHUNK_SIZE);
            await ProductVendorCostDim.bulkCreate(chunk, {
                updateOnDuplicate: [
                    'productCode',
                    'supplierCode',
                    'storeCode',
                    'vendorCost',
                    'orderableFlag',
                    'vendorCostBuyingOum'
                ]
            });
        }
        return true;
    } catch (error) {
        throw error;
    }
};

export const validateProductVendorCostCodesExistence = async (data: any[]) => {
    // Utility to fetch valid codes from the database
    const fetchValidCodes = async (Model: any, fieldName: string, codes: string[]) => {
        const records = await Model.findAll({
            where: { [fieldName]: codes },
            attributes: [fieldName],
        });
        return new Set(records.map((record: any) => record[fieldName]));
    };

    // Extract unique codes
    const uniqueCodes = (key: string) => [...new Set(data.map(row => row[key]))];

    const [validProductCodes, validSupplierCodes, validStoreCodes] = await Promise.all([
        fetchValidCodes(ProductMaster, 'productCode', uniqueCodes('productCode')),
        fetchValidCodes(SupplierMaster, 'supplierCode', uniqueCodes('supplierCode')),
        fetchValidCodes(StoreMaster, 'storeCode', uniqueCodes('storeCode')),
    ]);

    // Filter valid data using Sets for fast lookups
    return data.filter(row =>
        validProductCodes.has(row.productCode) &&
        validSupplierCodes.has(row.supplierCode) &&
        validStoreCodes.has(row.storeCode)
    );
};

export const processProductVendorCostDim = async (record: any) => {
    const bucketName = record.bucketName || record.s3.bucket.name;
    const objectKey = record.objectKey || record.s3.object.key;

    // Check if the file exists in S3
    const fileExists = await checkFileExists(bucketName, objectKey);
    if (!fileExists) {
        logger.error(`File was deleted before processing`, objectKey, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File doesn't exist: ${objectKey}`);
    }
    const fileColumns = [
        'PRODUCT_CODE',
        'VENDOR_CODE',
        'LOCATION_CODE',
        'VENDOR_COST',
        'ORDERABLE_FLAG',
        'VENDOR_COST_BUYING_OUM'
    ];
    const archiveFileObjectKey = await getLastFileFromPoArchive(bucketName, objectKey);
    let archiveData: any = [];
    if (archiveFileObjectKey) {
        archiveData = await compareCsvFiles(bucketName, objectKey, archiveFileObjectKey, fileColumns);
    }
    const s3FilePath = `s3://${bucketName}/${objectKey}`;
    const data = await retrieveRemoteFileData(s3FilePath);
    await moveS3FileToArchive(bucketName, objectKey);

    const configData = await retrieveModuleConfig({ moduleName: 'Vendor Product Discount File Upload' });
    const validationRules = generateValidationRules(configData);
    const requiredFields: string[] = [];
    const ProductVendorCostDimData: { [key: string]: { "PRODUCT CODE": string, MESSAGE: string } } = {};

    let hasValidationErrors = false;
    (archiveData?.length > 0 ? archiveData : data[0].data).forEach((row: any) => {
        const productCode = row.PRODUCT_CODE ? row.PRODUCT_CODE.toString() : "N/A";
        let missingMessages = '';

        for (const [field, rules] of Object.entries(validationRules)) {
            const fieldErrors = validateField(field, row[field], rules);
            if (fieldErrors.length > 0) {
                missingMessages += fieldErrors.join(' ') + ' ';
            }
        }

        if (missingMessages) {
            hasValidationErrors = true;
            if (ProductVendorCostDimData[productCode]) {
                ProductVendorCostDimData[productCode].MESSAGE += ` ${missingMessages}`;
            } else {
                ProductVendorCostDimData[productCode] = {
                    "PRODUCT CODE": productCode,
                    MESSAGE: missingMessages.trim()
                };
            }
        }
    });

    const missingFields = requiredFields.filter((field: PropertyKey) =>
        !data[0].data.some((item: { hasOwnProperty: (arg0: PropertyKey) => any; }) => item.hasOwnProperty(field))
    );

    if (missingFields.length > 0) {
        await sendEmailWithCsv(retailer.email, `CSV Vendor Product Discount validation error.`, `File is missing required fields: ${missingFields.join(', ')}`, null, null, null, ccEmails);
        logger.error(`File is missing required fields`, { missingFields: missingFields.join(', '), objectKey }, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File is missing required fields: ${missingFields.join(', ')}`);
    }

    await InterfaceLog.upsert({
        noOfRowsRead: (archiveFileObjectKey && archiveData?.length === 0) ? 0 : (archiveData?.length > 0 ? archiveData : data[0]?.data)?.length,
        s3PoPath: objectKey,
        fileName: objectKey
    });


    const transformedData = (archiveFileObjectKey && archiveData?.length === 0) ? [] : (archiveData?.length > 0 ? archiveData : data[0].data).map((row: any) => ({
        productCode: row.PRODUCT_CODE,
        supplierCode: row.VENDOR_CODE,
        storeCode: row.LOCATION_CODE,
        vendorCost: row.VENDOR_COST,
        orderableFlag: row.ORDERABLE_FLAG === 'Y',
        vendorCostBuyingOum: row.VENDOR_COST_BUYING_OUM,
        createdAt: new Date(),
        // updatedAt: new Date()
    }));

    // if (!archiveFileObjectKey && transformedData?.length === 0) {
    //     await sendEmailWithCsv(retailer.email, `CSV Vendor Product Discount validation error.`, `File has no data.`, null, null, null, ccEmails);
    //     logger.error(`File has no data.`, null, S3_EVENT_INDEX_PREFIX);
    //     throw new Error(`File has no data.`);
    // }
    const validData = await validateProductVendorCostCodesExistence(transformedData);
    await InterfaceLog.upsert({
        noOfRowsProcessed: transformedData.length, isFileIdentical: archiveFileObjectKey && archiveData?.length === 0,
        s3PoPath: objectKey,
        fileName: objectKey
    });
    await createProductVendorCostDims(validData);

    const options = {
        fields: ["PRODUCT CODE", "MESSAGE"],
        delimiter: ',',
        quote: '"',
        hasHeaders: true
    };

    if (hasValidationErrors) {
        const csv = convertJsonToCsv(Object.values(ProductVendorCostDimData), options);
        logger.error(`Issue found in csv file sent as an attachment.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `CSV Vendor Product Discount validation error.`, `Please find the attached CSV file.`, csv, `vendor-product-discount-validation-data.csv`, null, ccEmails);
    } else {
        logger.info(`All data is valid and successfully processed.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `Vendor Product Discount upload success.`, `All data is valid and successfully processed.`, null, null, null, ccEmails);
    }
};

export const createVendorAllowances = async (data: any) => {
    const CHUNK_SIZE = 10000;
    try {
        for (let i = 0; i < data.length; i += CHUNK_SIZE) {
            const chunk = data.slice(i, i + CHUNK_SIZE);
            await VendorAllowance.bulkCreate(chunk, {
                updateOnDuplicate: ['supplierCode', 'allowanceId', 'allowancePer', 'allowanceAmount']
            });
        }
        return true;
    } catch (error) {
        throw error;
    }
};


export const processVendorAllowances = async (record: any) => {
    const bucketName = record.bucketName || record.s3.bucket.name;
    const objectKey = record.objectKey || record.s3.object.key;

    // Check if the file exists in S3
    const fileExists = await checkFileExists(bucketName, objectKey);
    if (!fileExists) {
        logger.error(`File was deleted before processing`, objectKey, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File doesn't exist: ${objectKey}`);
    }
    const fileColumns = [
        'VENDOR_CODE',
        'ALLOWANCE_TYPE',
        'ALLOWANCE_PER',
        'ALLOWANCE_AMOUNT'
    ];
    const archiveFileObjectKey = await getLastFileFromPoArchive(bucketName, objectKey);
    let archiveData: any = [];
    if (archiveFileObjectKey) {
        archiveData = await compareCsvFiles(bucketName, objectKey, archiveFileObjectKey, fileColumns);
    }
    const s3FilePath = `s3://${bucketName}/${objectKey}`;
    const data = await retrieveRemoteFileData(s3FilePath);
    await moveS3FileToArchive(bucketName, objectKey);

    const configData = await retrieveModuleConfig({ moduleName: 'Vendor Allowance File Upload' });
    const validationRules = generateValidationRules(configData);
    const requiredFields: string[] = [];
    const vendorAllowanceData: { [key: string]: { "ALLOWANCE KEY": string, MESSAGE: string } } = {};

    let hasValidationErrors = false;
    (archiveData?.length > 0 ? archiveData : data[0].data).forEach((row: any) => {
        const allowanceKey = row.ALLOWANCE_KEY ? row.ALLOWANCE_KEY.toString() : "N/A";
        let missingMessages = '';

        for (const [field, rules] of Object.entries(validationRules)) {
            const fieldErrors = validateField(field, row[field], rules);
            if (fieldErrors.length > 0) {
                missingMessages += fieldErrors.join(' ') + ' ';
            }
        }

        if (missingMessages) {
            hasValidationErrors = true;
            if (vendorAllowanceData[allowanceKey]) {
                vendorAllowanceData[allowanceKey].MESSAGE += ` ${missingMessages}`;
            } else {
                vendorAllowanceData[allowanceKey] = {
                    "ALLOWANCE KEY": allowanceKey,
                    MESSAGE: missingMessages.trim()
                };
            }
        }
    });

    const missingFields = requiredFields.filter((field: PropertyKey) =>
        !data[0].data.some((item: { hasOwnProperty: (arg0: PropertyKey) => any; }) => item.hasOwnProperty(field))
    );

    if (missingFields.length > 0) {
        await sendEmailWithCsv(retailer.email, `CSV Vendor Allowance validation error.`, `File is missing required fields: ${missingFields.join(', ')}`, null, null, null, ccEmails);
        logger.error(`File is missing required fields`, { missingFields: missingFields.join(', '), objectKey }, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File is missing required fields: ${missingFields.join(', ')}`);
    }

    const allowanceMasterData = await getAllowanceMaster();
    const allowanceMap = new Map(allowanceMasterData.map((item: any) => [item.code, item.id]));

    await InterfaceLog.upsert({
        noOfRowsRead: (archiveFileObjectKey && archiveData?.length === 0) ? 0 : (archiveData?.length > 0 ? archiveData : data[0]?.data)?.length,
        s3PoPath: objectKey,
        fileName: objectKey
    });

    const transformedData = (archiveFileObjectKey && archiveData?.length === 0) ? [] : (archiveData?.length > 0 ? archiveData : data[0].data)
        .map((row: any) => ({
            allowanceId: allowanceMap.get(row.ALLOWANCE_TYPE) || null,
            supplierCode: row.VENDOR_CODE,
            allowancePer: isNaN(Number(row.ALLOWANCE_PER)) ? 0 : Number(row.ALLOWANCE_PER),
            allowanceAmount: isNaN(Number(row.ALLOWANCE_AMOUNT)) ? 0 : Number(row.ALLOWANCE_AMOUNT),
            createdAt: new Date(),
        }))
        .filter((row: any) => row.allowanceId !== null); // Filter out rows where allowanceId is null

    // if (!archiveFileObjectKey && transformedData?.length === 0) {
    //     await sendEmailWithCsv(retailer.email, `CSV Vendor Allowance validation error.`, `File has no data.`, null, null, null, ccEmails);
    //     logger.error(`File has no data.`, null, S3_EVENT_INDEX_PREFIX);
    //     throw new Error(`File has no data.`);
    // }


    await InterfaceLog.upsert({
        noOfRowsProcessed: transformedData.length, isFileIdentical: archiveFileObjectKey && archiveData?.length === 0,
        s3PoPath: objectKey,
        fileName: objectKey
    });
    await createVendorAllowances(transformedData);
    const options = {
        fields: ["ALLOWANCE KEY", "MESSAGE"],
        delimiter: ',',
        quote: '"',
        hasHeaders: true
    };

    if (hasValidationErrors) {
        const csv = convertJsonToCsv(Object.values(vendorAllowanceData), options);
        logger.error(`Issue found in csv file sent as an attachment.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `CSV Vendor Allowance validation error.`, `Please find the attached CSV file.`, csv, `vendor-allowance-validation-data.csv`, null, ccEmails);
    } else {
        logger.info(`All data is valid and successfully processed.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `Vendor Allowance upload success.`, `All data is valid and successfully processed.`, null, null, null, ccEmails);
    }
};


export const createProductVendorAllowances = async (data: any) => {
    const CHUNK_SIZE = 10000;
    try {
        for (let i = 0; i < data.length; i += CHUNK_SIZE) {
            const chunk = data.slice(i, i + CHUNK_SIZE);
            await ProductVendorAllowance.bulkCreate(chunk, {
                updateOnDuplicate: [
                    'productCode',
                    'supplierCode',
                    'storeCode',
                    'allowanceId',
                    'vendorAllowance',
                    'skuAllowance',
                    'allowanceAmount',
                    'allowancePercentage',
                    'allowanceValidFrom',
                    'allowanceValidTo',
                    'allowanceImpactId'
                ]
            });
        }
        return true;
    } catch (error) {
        throw error;
    }
};

export const getAllowanceImpact = async () => {
    return await AllowanceImpact.findAll();
};

export const processProductVendorAllowances = async (record: any) => {
    const bucketName = record.bucketName || record.s3.bucket.name;
    const objectKey = record.objectKey || record.s3.object.key;

    // Check if the file exists in S3
    const fileExists = await checkFileExists(bucketName, objectKey);
    if (!fileExists) {
        logger.error(`File was deleted before processing`, objectKey, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File doesn't exist: ${objectKey}`);
    }
    const fileColumns = [
        'PRODUCT_CODE',
        'VENDOR_CODE',
        'LOCATION_CODE',
        'VENDOR_ALLOWANCE',
        'SKU_ALLOWANCE',
        'ALLOWANCE_TYPE',
        'ALLOWANCE_COMMENTS',
        'ALLOWANCE_AMOUNT',
        'ALLOWANCE_PERCENTAGE',
        'ALLOWANCE_VALID_FROM',
        'ALLOWANCE_VALID_TO',
        'ALLOWANCE_IMPACT_CODE'
    ];
    const archiveFileObjectKey = await getLastFileFromPoArchive(bucketName, objectKey);
    let archiveData: any = [];
    if (archiveFileObjectKey) {
        archiveData = await compareCsvFiles(bucketName, objectKey, archiveFileObjectKey, fileColumns);
    }
    const s3FilePath = `s3://${bucketName}/${objectKey}`;
    const data = await retrieveRemoteFileData(s3FilePath);
    await moveS3FileToArchive(bucketName, objectKey);

    const configData = await retrieveModuleConfig({ moduleName: 'Product Vendor Allowance File Upload' });
    const validationRules = generateValidationRules(configData);
    const requiredFields: string[] = [];
    const productVendorAllowanceData: { [key: string]: { "PRODUCT CODE": string, MESSAGE: string } } = {};

    let hasValidationErrors = false;
    (archiveData?.length > 0 ? archiveData : data[0].data).forEach((row: any) => {
        const productCode = row.PRODUCT_CODE ? row.PRODUCT_CODE.toString() : "N/A";
        let missingMessages = '';

        for (const [field, rules] of Object.entries(validationRules)) {
            const fieldErrors = validateField(field, row[field], rules);
            if (fieldErrors.length > 0) {
                missingMessages += fieldErrors.join(' ') + ' ';
            }
        }

        if (missingMessages) {
            hasValidationErrors = true;
            if (productVendorAllowanceData[productCode]) {
                productVendorAllowanceData[productCode].MESSAGE += ` ${missingMessages}`;
            } else {
                productVendorAllowanceData[productCode] = {
                    "PRODUCT CODE": productCode,
                    MESSAGE: missingMessages.trim()
                };
            }
        }
    });

    const missingFields = requiredFields.filter((field: PropertyKey) =>
        !data[0].data.some((item: { hasOwnProperty: (arg0: PropertyKey) => any; }) => item.hasOwnProperty(field))
    );

    if (missingFields.length > 0) {
        await sendEmailWithCsv(retailer.email, `CSV Product Vendor Allowance validation error.`, `File is missing required fields: ${missingFields.join(', ')}`, null, null, null, ccEmails);
        logger.error(`File is missing required fields`, { missingFields: missingFields.join(', '), objectKey }, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File is missing required fields: ${missingFields.join(', ')}`);
    }

    const allowanceImpactData = await getAllowanceImpact();
    const allowanceImpMap = new Map(allowanceImpactData.map((item: any) => [item.code, item.id]));

    const allowanceMasterData = await getAllowanceMaster();
    const allowanceMsMap = new Map(allowanceMasterData.map((item: any) => [item.code, item.id]));

    const storeCodes = await StoreMaster.findAll({ attributes: ['storeCode'] });
    const storeCodeMap = new Map(storeCodes.map((item: any) => [item.storeCode, item.storeCode]));

    await InterfaceLog.upsert({
        noOfRowsRead: (archiveFileObjectKey && archiveData?.length === 0) ? 0 : (archiveData?.length > 0 ? archiveData : data[0]?.data)?.length,
        s3PoPath: objectKey,
        fileName: objectKey
    });


    const transformedData = (archiveFileObjectKey && archiveData?.length === 0) ? [] : (archiveData?.length > 0 ? archiveData : data[0].data)
        .filter((row: any) => storeCodeMap.has(row.LOCATION_CODE))
        .map((row: any) => ({
            productCode: row.PRODUCT_CODE,
            supplierCode: row.VENDOR_CODE,
            storeCode: row.LOCATION_CODE,
            vendorAllowance: row.VENDOR_ALLOWANCE === '1',
            skuAllowance: row.SKU_ALLOWANCE === '1',
            allowanceId: allowanceMsMap.get(row.ALLOWANCE_TYPE) || null,
            allowanceAmount: row.ALLOWANCE_AMOUNT || 0,
            allowancePercentage: row.ALLOWANCE_PERCENTAGE || 0,
            allowanceValidFrom: row.ALLOWANCE_VALID_FROM ? excelDateToMySQLDate(row.ALLOWANCE_VALID_FROM) : null,
            allowanceValidTo: row.ALLOWANCE_VALID_TO ? excelDateToMySQLDate(row.ALLOWANCE_VALID_TO) : null,
            allowanceImpactId: allowanceImpMap.get(row.ALLOWANCE_IMPACT_CODE) || null,
            createdAt: new Date(),
        }));

    // if (!archiveFileObjectKey && transformedData?.length === 0) {
    //     await sendEmailWithCsv(retailer.email, `CSV Product Vendor Allowance validation error.`, `File has no data.`, null, null, null, ccEmails);
    //     logger.error(`File has no data.`, null, S3_EVENT_INDEX_PREFIX);
    //     throw new Error(`File has no data.`);
    // }

    await InterfaceLog.upsert({
        noOfRowsProcessed: transformedData.length, isFileIdentical: archiveFileObjectKey && archiveData?.length === 0,
        s3PoPath: objectKey,
        fileName: objectKey
    });
    await createProductVendorAllowances(transformedData);

    const options = {
        fields: ["PRODUCT CODE", "MESSAGE"],
        delimiter: ',',
        quote: '"',
        hasHeaders: true
    };

    if (hasValidationErrors) {
        const csv = convertJsonToCsv(Object.values(productVendorAllowanceData), options);
        logger.error(`Issue found in csv file sent as an attachment.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `CSV Product Vendor Allowance validation error.`, `Please find the attached CSV file.`, csv, `product-vendor-allowance-validation-data.csv`, null, ccEmails);
    } else {
        logger.info(`All data is valid and successfully processed.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `Product Vendor Allowance upload success.`, `All data is valid and successfully processed.`, null, null, null, ccEmails);
    }
};

export const createProductSecondaryVendorDims = async (data: any) => {
    const CHUNK_SIZE = 10000 * 5;
    try {
        for (let i = 0; i < data.length; i += CHUNK_SIZE) {
            const chunk = data.slice(i, i + CHUNK_SIZE);
            await ProductSecondaryVendorDim.bulkCreate(chunk, {
                updateOnDuplicate: ['primaryVendorCode', 'secondaryVendorCode', 'storeCode', 'productCode']
            });
        }
        return true;
    } catch (error) {
        throw error;
    }
};

export const processProductSecondaryVendorDims = async (record: any) => {
    const bucketName = record.bucketName || record.s3.bucket.name;
    const objectKey = record.objectKey || record.s3.object.key;

    // Check if the file exists in S3
    const fileExists = await checkFileExists(bucketName, objectKey);
    if (!fileExists) {
        logger.error(`File was deleted before processing`, objectKey, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File doesn't exist: ${objectKey}`);
    }
    const fileColumns = [
        'PRIMARY_VENDOR_CODE',
        'SECONDARY_VENDOR_CODE',
        'LOCATION',
        'PRODUCT_CODE',
        'DATE_CREATED'
    ];
    const archiveFileObjectKey = await getLastFileFromPoArchive(bucketName, objectKey);
    let archiveData: any = [];
    if (archiveFileObjectKey) {
        archiveData = await compareCsvFiles(bucketName, objectKey, archiveFileObjectKey, fileColumns);
    }
    const s3FilePath = `s3://${bucketName}/${objectKey}`;
    const data = await retrieveRemoteFileData(s3FilePath);
    await moveS3FileToArchive(bucketName, objectKey);

    const configData = await retrieveModuleConfig({ moduleName: 'Product Secondary Vendor Dim File Upload' });
    const validationRules = generateValidationRules(configData);
    const requiredFields: string[] = [];
    const productSecondaryVendorDimData: { [key: string]: { "PRODUCT CODE": string, MESSAGE: string } } = {};

    let hasValidationErrors = false;
    (archiveData?.length > 0 ? archiveData : data[0].data).forEach((row: any) => {
        const productCode = row.PRODUCT_CODE ? row.PRODUCT_CODE.toString() : "N/A";
        let missingMessages = '';

        for (const [field, rules] of Object.entries(validationRules)) {
            const fieldErrors = validateField(field, row[field], rules);
            if (fieldErrors.length > 0) {
                missingMessages += fieldErrors.join(' ') + ' ';
            }
        }

        if (missingMessages) {
            hasValidationErrors = true;
            if (productSecondaryVendorDimData[productCode]) {
                productSecondaryVendorDimData[productCode].MESSAGE += ` ${missingMessages}`;
            } else {
                productSecondaryVendorDimData[productCode] = {
                    "PRODUCT CODE": productCode,
                    MESSAGE: missingMessages.trim()
                };
            }
        }
    });

    const missingFields = requiredFields.filter((field: PropertyKey) =>
        !data[0].data.some((item: { hasOwnProperty: (arg0: PropertyKey) => any; }) => item.hasOwnProperty(field))
    );

    if (missingFields.length > 0) {
        await sendEmailWithCsv(retailer.email, `CSV Product Secondary Vendor Dim validation error.`, `File is missing required fields: ${missingFields.join(', ')}`, null, null, null, ccEmails);
        logger.error(`File is missing required fields`, { missingFields: missingFields.join(', '), objectKey }, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File is missing required fields: ${missingFields.join(', ')}`);
    }
    const storeCodes = await StoreMaster.findAll({ attributes: ['storeCode'] });
    const storeCodeMap = new Map(storeCodes.map((item: any) => [item.storeCode, item.storeCode]));

    await InterfaceLog.upsert({
        noOfRowsRead: (archiveFileObjectKey && archiveData?.length === 0) ? 0 : (archiveData?.length > 0 ? archiveData : data[0]?.data)?.length,
        s3PoPath: objectKey,
        fileName: objectKey
    });


    const transformedData = (archiveFileObjectKey && archiveData?.length === 0) ? [] : (archiveData?.length > 0 ? archiveData : data[0].data)
        .filter((row: any) => storeCodeMap.has(row.LOCATION))
        .map((row: any) => ({
            primaryVendorCode: row.PRIMARY_VENDOR_CODE,
            secondaryVendorCode: row.SECONDARY_VENDOR_CODE,
            storeCode: row.LOCATION,
            productCode: row.PRODUCT_CODE,
            dateCreated: row.DATE_CREATED && moment(row.DATE_CREATED, 'YYYY-MM-DD HH:mm:ss.SSSSSSSSS', true).isValid() ? moment(row.DATE_CREATED, 'YYYY-MM-DD HH:mm:ss').toDate() : null,
            createdAt: new Date(),
            // updatedAt: new Date()
        }));

    // if (!archiveFileObjectKey && transformedData?.length === 0) {
    //     await sendEmailWithCsv(retailer.email, `CSV Product Secondary Vendor Dim validation error.`, `File has no data.`, null, null, null, ccEmails);
    //     logger.error(`File has no data.`, null, S3_EVENT_INDEX_PREFIX);
    //     throw new Error(`File has no data.`);
    // }

    await InterfaceLog.upsert({
        noOfRowsProcessed: transformedData.length, isFileIdentical: archiveFileObjectKey && archiveData?.length === 0,
        s3PoPath: objectKey,
        fileName: objectKey
    });
    await createProductSecondaryVendorDims(transformedData);

    const options = {
        fields: ["PRODUCT CODE", "MESSAGE"],
        delimiter: ',',
        quote: '"',
        hasHeaders: true
    };

    if (hasValidationErrors) {
        const csv = convertJsonToCsv(Object.values(productSecondaryVendorDimData), options);
        logger.error(`Issue found in csv file sent as an attachment.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `CSV Product Secondary Vendor Dim validation error.`, `Please find the attached CSV file.`, csv, `product-secondary-vendor-dim-validation-data.csv`, null, ccEmails);
    } else {
        logger.info(`All data is valid and successfully processed.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `Product Secondary Vendor Dim upload success.`, `All data is valid and successfully processed.`, null, null, null, ccEmails);
    }
};

export const createVendorProductDiscounts = async (data: any) => {
    const CHUNK_SIZE = 1000;
    try {
        for (let i = 0; i < data.length; i += CHUNK_SIZE) {
            const chunk = data.slice(i, i + CHUNK_SIZE);
            await VendorProductDiscount.bulkCreate(chunk, {
                updateOnDuplicate: [
                    'productCode',
                    'vendorCode',
                    'discountId',
                    'productDiscountLevel',
                    'productDiscountSeq',
                    'productDiscountValue',
                    'productDiscountPer',
                    'productDiscountValidFrom',
                    'productDiscountValidTo'
                ]
            });
        }
        return true;
    } catch (error) {
        throw error;
    }
};

export const processVendorProductDiscounts = async (record: any) => {
    const bucketName = record.bucketName || record.s3.bucket.name;
    const objectKey = record.objectKey || record.s3.object.key;

    // Check if the file exists in S3
    const fileExists = await checkFileExists(bucketName, objectKey);
    if (!fileExists) {
        logger.error(`File was deleted before processing`, objectKey, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File doesn't exist: ${objectKey}`);
    }
    const fileColumns = [
        'PRODUCT_CODE',
        'VENDOR_CODE',
        'PRODUCT_DISCOUNT_TYPE',
        'PRODUCT_DISCOUNT_LEVEL',
        'PRODUCT_DISCOUNT_SEQ',
        'PRODUCT_DISCOUNT_VALUE',
        'PRODUCT_DISCOUNT_PER',
        'PRODUCT_DISCOUNT_VALID_FROM',
        'PRODUCT_DISCOUNT_VALID_TO'
    ];
    const archiveFileObjectKey = await getLastFileFromPoArchive(bucketName, objectKey);
    let archiveData: any = [];
    if (archiveFileObjectKey) {
        archiveData = await compareCsvFiles(bucketName, objectKey, archiveFileObjectKey, fileColumns);
    }
    const s3FilePath = `s3://${bucketName}/${objectKey}`;
    const data = await retrieveRemoteFileData(s3FilePath);
    await moveS3FileToArchive(bucketName, objectKey);

    const configData = await retrieveModuleConfig({ moduleName: 'Vendor Product Discount File Upload' });
    const validationRules = generateValidationRules(configData);
    const requiredFields: string[] = [];
    const vendorProductDiscountData: { [key: string]: { "PRODUCT CODE": string, MESSAGE: string } } = {};

    let hasValidationErrors = false;
    (archiveData?.length > 0 ? archiveData : data[0].data).forEach((row: any) => {
        const productCode = row.PRODUCT_CODE ? row.PRODUCT_CODE.toString() : "N/A";
        let missingMessages = '';

        for (const [field, rules] of Object.entries(validationRules)) {
            const fieldErrors = validateField(field, row[field], rules);
            if (fieldErrors.length > 0) {
                missingMessages += fieldErrors.join(' ') + ' ';
            }
        }

        if (missingMessages) {
            hasValidationErrors = true;
            if (vendorProductDiscountData[productCode]) {
                vendorProductDiscountData[productCode].MESSAGE += ` ${missingMessages}`;
            } else {
                vendorProductDiscountData[productCode] = {
                    "PRODUCT CODE": productCode,
                    MESSAGE: missingMessages.trim()
                };
            }
        }
    });

    const missingFields = requiredFields.filter((field: PropertyKey) =>
        !data[0].data.some((item: { hasOwnProperty: (arg0: PropertyKey) => any; }) => item.hasOwnProperty(field))
    );

    if (missingFields.length > 0) {
        await sendEmailWithCsv(retailer.email, `CSV Vendor Product Discount validation error.`, `File is missing required fields: ${missingFields.join(', ')}`, null, null, null, ccEmails);
        logger.error(`File is missing required fields`, { missingFields: missingFields.join(', '), objectKey }, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File is missing required fields: ${missingFields.join(', ')}`);
    }
    const allDiscount = await DiscountMaster.findAll({ attributes: ['id', 'code'] });
    const discountMap = new Map(allDiscount.map(discount => [discount.code, discount.id]));

    await InterfaceLog.upsert({
        noOfRowsRead: (archiveFileObjectKey && archiveData?.length === 0) ? 0 : (archiveData?.length > 0 ? archiveData : data[0]?.data)?.length,
        s3PoPath: objectKey,
        fileName: objectKey
    });


    const transformedData = (archiveFileObjectKey && archiveData?.length === 0) ? [] : (archiveData?.length > 0 ? archiveData : data[0].data).map((row: any) => ({
        productCode: row.PRODUCT_CODE,
        vendorCode: row.VENDOR_CODE,
        discountId: discountMap.get(row.PRODUCT_DISCOUNT_TYPE) || null,
        productDiscountLevel: row.PRODUCT_DISCOUNT_LEVEL === 'Y',
        productDiscountSeq: row.PRODUCT_DISCOUNT_SEQ,
        productDiscountValue: row.PRODUCT_DISCOUNT_VALUE,
        productDiscountPer: row.PRODUCT_DISCOUNT_PER,
        productDiscountValidFrom: row.PRODUCT_DISCOUNT_VALID_FROM ? moment(row.PRODUCT_DISCOUNT_VALID_FROM, 'DD-MM-YYYY HH:mm').toDate() : null,
        productDiscountValidTo: row.PRODUCT_DISCOUNT_VALID_TO ? moment(row.PRODUCT_DISCOUNT_VALID_TO, 'DD-MM-YYYY HH:mm').toDate() : null,
        createdAt: new Date(),
        // updatedAt: new Date()
    }));

    // if (!archiveFileObjectKey && transformedData?.length === 0) {
    //     await sendEmailWithCsv(retailer.email, `CSV Vendor Product Discount validation error.`, `File has no data.`, null, null, null, ccEmails);
    //     logger.error(`File has no data.`, null, S3_EVENT_INDEX_PREFIX);
    //     throw new Error(`File has no data.`);
    // }

    await InterfaceLog.upsert({
        noOfRowsProcessed: transformedData.length, isFileIdentical: archiveFileObjectKey && archiveData?.length === 0,
        s3PoPath: objectKey,
        fileName: objectKey
    });
    await createVendorProductDiscounts(transformedData);

    const options = {
        fields: ["PRODUCT CODE", "MESSAGE"],
        delimiter: ',',
        quote: '"',
        hasHeaders: true
    };

    if (hasValidationErrors) {
        const csv = convertJsonToCsv(Object.values(vendorProductDiscountData), options);
        logger.error(`Issue found in csv file sent as an attachment.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `CSV Vendor Product Discount validation error.`, `Please find the attached CSV file.`, csv, `vendor-product-discount-validation-data.csv`, null, ccEmails);
    } else {
        logger.info(`All data is valid and successfully processed.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `Vendor Product Discount upload success.`, `All data is valid and successfully processed.`, null, null, null, ccEmails);
    }
};

export const createProductAttrMasters = async (data: any) => {
    const CHUNK_SIZE = 10000;
    try {
        for (let i = 0; i < data.length; i += CHUNK_SIZE) {
            const chunk = data.slice(i, i + CHUNK_SIZE);
            await ProductAttrMaster.bulkCreate(chunk, {
                updateOnDuplicate: ['code', 'description']
            });
        }
        return true;
    } catch (error) {
        throw error;
    }
};

export const createProductAttrMappings = async (data: any) => {
    const CHUNK_SIZE = 10000;
    try {
        for (let i = 0; i < data.length; i += CHUNK_SIZE) {
            const chunk = data.slice(i, i + CHUNK_SIZE);
            await ProductAttrMapping.bulkCreate(chunk, {
                updateOnDuplicate: ['productCode', 'productAttrId']
            });
        }
        return true;
    } catch (error) {
        throw error;
    }
};

export const processProductAttrDims = async (record: any) => {
    const bucketName = record.bucketName || record.s3.bucket.name;
    const objectKey = record.objectKey || record.s3.object.key;

    // Check if the file exists in S3
    const fileExists = await checkFileExists(bucketName, objectKey);
    if (!fileExists) {
        logger.error(`File was deleted before processing`, objectKey, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File doesn't exist: ${objectKey}`);
    }
    const fileColumns = [
        'PRODUCT_CODE',
        'PRODUCT_ATTRIBUTE_CODE',
        'PRODUCT_ATTRIBUTE_DESC'
    ];
    const archiveFileObjectKey = await getLastFileFromPoArchive(bucketName, objectKey);
    let archiveData: any = [];
    if (archiveFileObjectKey) {
        archiveData = await compareCsvFiles(bucketName, objectKey, archiveFileObjectKey, fileColumns);
    }
    const s3FilePath = `s3://${bucketName}/${objectKey}`;
    const data = await retrieveRemoteFileData(s3FilePath);
    await moveS3FileToArchive(bucketName, objectKey);

    const configData = await retrieveModuleConfig({ moduleName: 'Product Attribute Dim File Upload' });
    const validationRules = generateValidationRules(configData);
    const requiredFields: string[] = [];
    const productAttrDimData: { [key: string]: { "PRODUCT CODE": string, MESSAGE: string } } = {};

    let hasValidationErrors = false;
    (archiveData?.length > 0 ? archiveData : data[0].data).forEach((row: any) => {
        const productCode = row.PRODUCT_CODE ? row.PRODUCT_CODE.toString() : "N/A";
        let missingMessages = '';

        for (const [field, rules] of Object.entries(validationRules)) {
            const fieldErrors = validateField(field, row[field], rules);
            if (fieldErrors.length > 0) {
                missingMessages += fieldErrors.join(' ') + ' ';
            }
        }

        if (missingMessages) {
            hasValidationErrors = true;
            if (productAttrDimData[productCode]) {
                productAttrDimData[productCode].MESSAGE += ` ${missingMessages}`;
            } else {
                productAttrDimData[productCode] = {
                    "PRODUCT CODE": productCode,
                    MESSAGE: missingMessages.trim()
                };
            }
        }
    });

    const missingFields = requiredFields.filter((field: PropertyKey) =>
        !data[0].data.some((item: { hasOwnProperty: (arg0: PropertyKey) => any; }) => item.hasOwnProperty(field))
    );

    if (missingFields.length > 0) {
        await sendEmailWithCsv(retailer.email, `CSV Product Attribute Dim validation error.`, `File is missing required fields: ${missingFields.join(', ')}`, null, null, null, ccEmails);
        logger.error(`File is missing required fields`, { missingFields: missingFields.join(', '), objectKey }, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File is missing required fields: ${missingFields.join(', ')}`);
    }

    await InterfaceLog.upsert({
        noOfRowsRead: (archiveFileObjectKey && archiveData?.length === 0) ? 0 : (archiveData?.length > 0 ? archiveData : data[0]?.data)?.length,
        s3PoPath: objectKey,
        fileName: objectKey
    });

    const transformedData = (archiveFileObjectKey && archiveData?.length === 0) ? [] : (archiveData?.length > 0 ? archiveData : data[0].data).map((row: any) => ({
        code: row.PRODUCT_ATTRIBUTE_CODE,
        description: row.PRODUCT_ATTRIBUTE_DESC,
        createdAt: new Date(),
    }));

    // if (!archiveFileObjectKey && transformedData?.length === 0) {
    //     await sendEmailWithCsv(retailer.email, `CSV Product Attribute Dim validation error.`, `File has no data.`, null, null, null, ccEmails);
    //     logger.error(`File has no data.`, null, S3_EVENT_INDEX_PREFIX);
    //     throw new Error(`File has no data.`);
    // }

    await InterfaceLog.upsert({
        noOfRowsProcessed: transformedData.length, isFileIdentical: archiveFileObjectKey && archiveData?.length === 0,
        s3PoPath: objectKey,
        fileName: objectKey
    });
    await createProductAttrMasters(transformedData);

    const productAttrMasters = await ProductAttrMaster.findAll({
        attributes: ['id', 'code']
    });

    const productAttrMap = new Map(productAttrMasters.map(attr => [attr.code, attr.id]));

    const productAttrMappings = (archiveData?.length > 0 ? archiveData : data[0].data).map((row: any) => ({
        productCode: row.PRODUCT_CODE,
        productAttrId: productAttrMap.get(row.PRODUCT_ATTRIBUTE_CODE) || null,
        createdAt: new Date(),
    }));

    await InterfaceLog.upsert({
        noOfRowsProcessed: transformedData.length, isFileIdentical: archiveFileObjectKey && archiveData?.length === 0,
        s3PoPath: objectKey,
        fileName: objectKey
    });
    await createProductAttrMappings(productAttrMappings);

    const options = {
        fields: ["PRODUCT CODE", "MESSAGE"],
        delimiter: ',',
        quote: '"',
        hasHeaders: true
    };

    if (hasValidationErrors) {
        const csv = convertJsonToCsv(Object.values(productAttrDimData), options);
        logger.error(`Issue found in csv file sent as an attachment.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `CSV Product Attribute Dim validation error.`, `Please find the attached CSV file.`, csv, `product-attribute-dim-validation-data.csv`, null, ccEmails);
    } else {
        logger.info(`All data is valid and successfully processed.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `Product Attribute Dim upload success.`, `All data is valid and successfully processed.`, null, null, null, ccEmails);
    }
};

export const createProductSetAttrDims = async (data: any) => {
    const CHUNK_SIZE = 10000;
    try {
        for (let i = 0; i < data.length; i += CHUNK_SIZE) {
            const chunk = data.slice(i, i + CHUNK_SIZE);
            await ProductSetAttrDim.bulkCreate(chunk, {
                updateOnDuplicate: ['packCode', 'componentCode']
            });
        }
        return true;
    } catch (error) {
        throw error;
    }
};

export const processProductSetAttrDims = async (record: any) => {
    const bucketName = record.bucketName || record.s3.bucket.name;
    const objectKey = record.objectKey || record.s3.object.key;

    // Check if the file exists in S3
    const fileExists = await checkFileExists(bucketName, objectKey);
    if (!fileExists) {
        logger.error(`File was deleted before processing`, objectKey, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File doesn't exist: ${objectKey}`);
    }
    const fileColumns = [
        'PACK_CODE',
        'COMPONENT_CODE'
    ];
    const archiveFileObjectKey = await getLastFileFromPoArchive(bucketName, objectKey);
    let archiveData: any = [];
    if (archiveFileObjectKey) {
        archiveData = await compareCsvFiles(bucketName, objectKey, archiveFileObjectKey, fileColumns);
    }
    const s3FilePath = `s3://${bucketName}/${objectKey}`;
    const data = await retrieveRemoteFileData(s3FilePath);
    await moveS3FileToArchive(bucketName, objectKey);

    const configData = await retrieveModuleConfig({ moduleName: 'Product Set Attribute Dim File Upload' });
    const validationRules = generateValidationRules(configData);
    const requiredFields: string[] = [];
    const productSetAttrDimData: { [key: string]: { "PACK CODE": string, MESSAGE: string } } = {};

    let hasValidationErrors = false;
    (archiveData?.length > 0 ? archiveData : data[0].data).forEach((row: any) => {
        const packCode = row.PACK_CODE ? row.PACK_CODE.toString() : "N/A";
        let missingMessages = '';

        for (const [field, rules] of Object.entries(validationRules)) {
            const fieldErrors = validateField(field, row[field], rules);
            if (fieldErrors.length > 0) {
                missingMessages += fieldErrors.join(' ') + ' ';
            }
        }

        if (missingMessages) {
            hasValidationErrors = true;
            if (productSetAttrDimData[packCode]) {
                productSetAttrDimData[packCode].MESSAGE += ` ${missingMessages}`;
            } else {
                productSetAttrDimData[packCode] = {
                    "PACK CODE": packCode,
                    MESSAGE: missingMessages.trim()
                };
            }
        }
    });

    const missingFields = requiredFields.filter((field: PropertyKey) =>
        !data[0].data.some((item: { hasOwnProperty: (arg0: PropertyKey) => any; }) => item.hasOwnProperty(field))
    );

    if (missingFields.length > 0) {
        await sendEmailWithCsv(retailer.email, `CSV Product Set Attribute Dim validation error.`, `File is missing required fields: ${missingFields.join(', ')}`, null, null, null, ccEmails);
        logger.error(`File is missing required fields`, { missingFields: missingFields.join(', '), objectKey }, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File is missing required fields: ${missingFields.join(', ')}`);
    }

    await InterfaceLog.upsert({
        noOfRowsRead: (archiveFileObjectKey && archiveData?.length === 0) ? 0 : (archiveData?.length > 0 ? archiveData : data[0]?.data)?.length,
        s3PoPath: objectKey,
        fileName: objectKey
    });


    const transformedData = (archiveFileObjectKey && archiveData?.length === 0) ? [] : (archiveData?.length > 0 ? archiveData : data[0].data).map((row: any) => ({
        packCode: row.PACK_CODE,
        componentCode: row.COMPONENT_CODE,
        createdAt: new Date(),
        // updatedAt: new Date()
    }));

    // if (!archiveFileObjectKey && transformedData?.length === 0) {
    //     await sendEmailWithCsv(retailer.email, `CSV Product Set Attribute Dim validation error.`, `File has no data.`, null, null, null, ccEmails);
    //     logger.error(`File has no data.`, null, S3_EVENT_INDEX_PREFIX);
    //     throw new Error(`File has no data.`);
    // }

    await InterfaceLog.upsert({
        noOfRowsProcessed: transformedData.length, isFileIdentical: archiveFileObjectKey && archiveData?.length === 0,
        s3PoPath: objectKey,
        fileName: objectKey
    });
    await createProductSetAttrDims(transformedData);

    const options = {
        fields: ["PACK CODE", "MESSAGE"],
        delimiter: ',',
        quote: '"',
        hasHeaders: true
    };

    if (hasValidationErrors) {
        const csv = convertJsonToCsv(Object.values(productSetAttrDimData), options);
        logger.error(`Issue found in csv file sent as an attachment.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `CSV Product Set Attribute Dim validation error.`, `Please find the attached CSV file.`, csv, `product-set-attr-dim-validation-data.csv`, null, ccEmails);
    } else {
        logger.info(`All data is valid and successfully processed.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `Product Set Attribute Dim upload success.`, `All data is valid and successfully processed.`, null, null, null, ccEmails);
    }
};

export const createGLCompanies = async (data: any) => {
    const CHUNK_SIZE = 1000;
    try {
        for (let i = 0; i < data.length; i += CHUNK_SIZE) {
            const chunk = data.slice(i, i + CHUNK_SIZE);
            await GLCompany.bulkCreate(chunk, {
                updateOnDuplicate: ['code', 'description', 'address1', 'address2', 'address3']
            });
        }
        return true;
    } catch (error) {
        throw error;
    }
};

export const processGLCompanies = async (record: any) => {
    const bucketName = record.bucketName || record.s3.bucket.name;
    const objectKey = record.objectKey || record.s3.object.key;

    // Check if the file exists in S3
    const fileExists = await checkFileExists(bucketName, objectKey);
    if (!fileExists) {
        logger.error(`File was deleted before processing`, objectKey, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File doesn't exist: ${objectKey}`);
    }
    const fileColumns = [
        'GL_COMPANY_CODE',
        'GL_COMPANY_DESC',
        'STORE_CODE',
        'GL_COMPANY_ADD1',
        'GL_COMPANY_ADD2',
        'GL_COMPANY_ADD3'
    ];
    const archiveFileObjectKey = await getLastFileFromPoArchive(bucketName, objectKey);
    let archiveData: any = [];
    if (archiveFileObjectKey) {
        archiveData = await compareCsvFiles(bucketName, objectKey, archiveFileObjectKey, fileColumns);
    }
    const s3FilePath = `s3://${bucketName}/${objectKey}`;
    const data = await retrieveRemoteFileData(s3FilePath);
    await moveS3FileToArchive(bucketName, objectKey);

    const configData = await retrieveModuleConfig({ moduleName: 'GL Company File Upload' });
    const validationRules = generateValidationRules(configData);
    const requiredFields: string[] = [];
    const glCompanyData: { [key: string]: { "GL COMPANY CODE": string, MESSAGE: string } } = {};

    let hasValidationErrors = false;
    (archiveData?.length > 0 ? archiveData : data[0].data).forEach((row: any) => {
        const glCompanyCode = row.GL_COMPANY_CODE ? row.GL_COMPANY_CODE.toString() : "N/A";
        let missingMessages = '';

        for (const [field, rules] of Object.entries(validationRules)) {
            const fieldErrors = validateField(field, row[field], rules);
            if (fieldErrors.length > 0) {
                missingMessages += fieldErrors.join(' ') + ' ';
            }
        }

        if (missingMessages) {
            hasValidationErrors = true;
            if (glCompanyData[glCompanyCode]) {
                glCompanyData[glCompanyCode].MESSAGE += ` ${missingMessages}`;
            } else {
                glCompanyData[glCompanyCode] = {
                    "GL COMPANY CODE": glCompanyCode,
                    MESSAGE: missingMessages.trim()
                };
            }
        }
    });

    const missingFields = requiredFields.filter((field: PropertyKey) =>
        !data[0].data.some((item: { hasOwnProperty: (arg0: PropertyKey) => any; }) => item.hasOwnProperty(field))
    );

    if (missingFields.length > 0) {
        await sendEmailWithCsv(retailer.email, `CSV GL Company validation error.`, `File is missing required fields: ${missingFields.join(', ')}`, null, null, null, ccEmails);
        logger.error(`File is missing required fields`, { missingFields: missingFields.join(', '), objectKey }, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File is missing required fields: ${missingFields.join(', ')}`);
    }

    // const storeCodes = await StoreMaster.findAll({ attributes: ['storeCode'] });
    // const storeCodeMap = new Map(storeCodes.map((item: any) => [item.storeCode, item.storeCode]));

    await InterfaceLog.upsert({
        noOfRowsRead: (archiveFileObjectKey && archiveData?.length === 0) ? 0 : (archiveData?.length > 0 ? archiveData : data[0]?.data)?.length,
        s3PoPath: objectKey,
        fileName: objectKey
    });


    const transformedData = (archiveFileObjectKey && archiveData?.length === 0) ? [] : (archiveData?.length > 0 ? archiveData : data[0].data)
        // .filter(row => storeCodeMap.has(row.STORE_CODE))
        .map((row: any) => ({
            code: row.GL_COMPANY_CODE,
            description: row.GL_COMPANY_DESC,
            address1: row.GL_COMPANY_ADD1,
            address2: row.GL_COMPANY_ADD2,
            address3: row.GL_COMPANY_ADD3,
            createdAt: new Date(),
            // updatedAt: new Date()
        }));

    // if (!archiveFileObjectKey && transformedData?.length === 0) {
    //     await sendEmailWithCsv(retailer.email, `CSV GL Company validation error.`, `File has no data.`, null, null, null, ccEmails);
    //     logger.error(`File has no data.`, null, S3_EVENT_INDEX_PREFIX);
    //     throw new Error(`File has no data.`);
    // }

    await InterfaceLog.upsert({
        noOfRowsProcessed: transformedData.length, isFileIdentical: archiveFileObjectKey && archiveData?.length === 0,
        s3PoPath: objectKey,
        fileName: objectKey
    });
    await createGLCompanies(transformedData);

    const options = {
        fields: ["GL COMPANY CODE", "MESSAGE"],
        delimiter: ',',
        quote: '"',
        hasHeaders: true
    };

    if (hasValidationErrors) {
        const csv = convertJsonToCsv(Object.values(glCompanyData), options);
        logger.error(`Issue found in csv file sent as an attachment.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `CSV GL Company validation error.`, `Please find the attached CSV file.`, csv, `gl-company-validation-data.csv`, null, ccEmails);
    } else {
        logger.info(`All data is valid and successfully processed.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `GL Company upload success.`, `All data is valid and successfully processed.`, null, null, null, ccEmails);
    }
};

export const createAllowanceImpacts = async (data: any) => {
    const CHUNK_SIZE = 1000;
    try {
        for (let i = 0; i < data.length; i += CHUNK_SIZE) {
            const chunk = data.slice(i, i + CHUNK_SIZE);
            await AllowanceImpact.bulkCreate(chunk, {
                updateOnDuplicate: ['code', 'description']
            });
        }
        return true;
    } catch (error) {
        throw error;
    }
};

export const processAllowanceImpacts = async (record: any) => {
    const bucketName = record.bucketName || record.s3.bucket.name;
    const objectKey = record.objectKey || record.s3.object.key;

    // Check if the file exists in S3
    const fileExists = await checkFileExists(bucketName, objectKey);
    if (!fileExists) {
        logger.error(`File was deleted before processing`, objectKey, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File doesn't exist: ${objectKey}`);
    }
    const fileColumns = [
        'ALLOWANCE_IMPACT_CODE',
        'ALLOWANCE_IMPACT_DESC'
    ];
    const archiveFileObjectKey = await getLastFileFromPoArchive(bucketName, objectKey);
    let archiveData: any = [];
    if (archiveFileObjectKey) {
        archiveData = await compareCsvFiles(bucketName, objectKey, archiveFileObjectKey, fileColumns);
    }
    const s3FilePath = `s3://${bucketName}/${objectKey}`;
    const data = await retrieveRemoteFileData(s3FilePath);
    await moveS3FileToArchive(bucketName, objectKey);

    const configData = await retrieveModuleConfig({ moduleName: 'Allowance Impact File Upload' });
    const validationRules = generateValidationRules(configData);
    const requiredFields: string[] = [];
    const allowanceImpactData: { [key: string]: { "ALLOWANCE IMPACT CODE": string, MESSAGE: string } } = {};

    let hasValidationErrors = false;
    (archiveData?.length > 0 ? archiveData : data[0].data).forEach((row: any) => {
        const allowanceImpactCode = row.ALLOWANCE_IMPACT_CODE ? row.ALLOWANCE_IMPACT_CODE.toString() : "N/A";
        let missingMessages = '';

        for (const [field, rules] of Object.entries(validationRules)) {
            const fieldErrors = validateField(field, row[field], rules);
            if (fieldErrors.length > 0) {
                missingMessages += fieldErrors.join(' ') + ' ';
            }
        }

        if (missingMessages) {
            hasValidationErrors = true;
            if (allowanceImpactData[allowanceImpactCode]) {
                allowanceImpactData[allowanceImpactCode].MESSAGE += ` ${missingMessages}`;
            } else {
                allowanceImpactData[allowanceImpactCode] = {
                    "ALLOWANCE IMPACT CODE": allowanceImpactCode,
                    MESSAGE: missingMessages.trim()
                };
            }
        }
    });

    const missingFields = requiredFields.filter((field: PropertyKey) =>
        !data[0].data.some((item: { hasOwnProperty: (arg0: PropertyKey) => any; }) => item.hasOwnProperty(field))
    );

    if (missingFields.length > 0) {
        await sendEmailWithCsv(retailer.email, `CSV Allowance Impact validation error.`, `File is missing required fields: ${missingFields.join(', ')}`, null, null, null, ccEmails);
        logger.error(`File is missing required fields`, { missingFields: missingFields.join(', '), objectKey }, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File is missing required fields: ${missingFields.join(', ')}`);
    }

    await InterfaceLog.upsert({
        noOfRowsRead: (archiveFileObjectKey && archiveData?.length === 0) ? 0 : (archiveData?.length > 0 ? archiveData : data[0]?.data)?.length,
        s3PoPath: objectKey,
        fileName: objectKey
    });


    const transformedData = (archiveFileObjectKey && archiveData?.length === 0) ? [] : (archiveData?.length > 0 ? archiveData : data[0].data).map((row: any) => ({
        code: row.ALLOWANCE_IMPACT_CODE,
        description: row.ALLOWANCE_IMPACT_DESC,
        createdAt: new Date(),
        // updatedAt: new Date()
    }));

    // if (!archiveFileObjectKey && transformedData?.length === 0) {
    //     await sendEmailWithCsv(retailer.email, `CSV Allowance Impact validation error.`, `File has no data.`, null, null, null, ccEmails);
    //     logger.error(`File has no data.`, null, S3_EVENT_INDEX_PREFIX);
    //     throw new Error(`File has no data.`);
    // }

    await InterfaceLog.upsert({
        noOfRowsProcessed: transformedData.length, isFileIdentical: archiveFileObjectKey && archiveData?.length === 0,
        s3PoPath: objectKey,
        fileName: objectKey
    });
    await createAllowanceImpacts(transformedData);

    const options = {
        fields: ["ALLOWANCE IMPACT CODE", "MESSAGE"],
        delimiter: ',',
        quote: '"',
        hasHeaders: true
    };

    if (hasValidationErrors) {
        const csv = convertJsonToCsv(Object.values(allowanceImpactData), options);
        logger.error(`Issue found in csv file sent as an attachment.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `CSV Allowance Impact validation error.`, `Please find the attached CSV file.`, csv, `allowance-impact-validation-data.csv`, null, ccEmails);
    } else {
        logger.info(`All data is valid and successfully processed.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `Allowance Impact upload success.`, `All data is valid and successfully processed.`, null, null, null, ccEmails);
    }
};

export const createAllowanceMasters = async (data: any) => {
    const CHUNK_SIZE = 1000;
    try {
        for (let i = 0; i < data.length; i += CHUNK_SIZE) {
            const chunk = data.slice(i, i + CHUNK_SIZE);
            await AllowanceMaster.bulkCreate(chunk, {
                updateOnDuplicate: ['code', 'description']
            });
        }
        return true;
    } catch (error) {
        throw error;
    }
};

export const processAllowanceMasters = async (record: any) => {
    const bucketName = record.bucketName || record.s3.bucket.name;
    const objectKey = record.objectKey || record.s3.object.key;

    // Check if the file exists in S3
    const fileExists = await checkFileExists(bucketName, objectKey);
    if (!fileExists) {
        logger.error(`File was deleted before processing`, objectKey, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File doesn't exist: ${objectKey}`);
    }
    const fileColumns = [
        'ALLOWANCE_TYPE',
        'ALLOWANCE_DESC'
    ];
    const archiveFileObjectKey = await getLastFileFromPoArchive(bucketName, objectKey);
    let archiveData: any = [];
    if (archiveFileObjectKey) {
        archiveData = await compareCsvFiles(bucketName, objectKey, archiveFileObjectKey, fileColumns);
    }
    const s3FilePath = `s3://${bucketName}/${objectKey}`;
    const data = await retrieveRemoteFileData(s3FilePath);
    await moveS3FileToArchive(bucketName, objectKey);

    const configData = await retrieveModuleConfig({ moduleName: 'Allowance Master File Upload' });
    const validationRules = generateValidationRules(configData);
    const requiredFields: string[] = [];
    const allowanceMasterData: { [key: string]: { "ALLOWANCE TYPE": string, MESSAGE: string } } = {};

    let hasValidationErrors = false;
    (archiveData?.length > 0 ? archiveData : data[0].data).forEach((row: any) => {
        const allowanceType = row.ALLOWANCE_TYPE ? row.ALLOWANCE_TYPE.toString() : "N/A";
        let missingMessages = '';

        for (const [field, rules] of Object.entries(validationRules)) {
            const fieldErrors = validateField(field, row[field], rules);
            if (fieldErrors.length > 0) {
                missingMessages += fieldErrors.join(' ') + ' ';
            }
        }

        if (missingMessages) {
            hasValidationErrors = true;
            if (allowanceMasterData[allowanceType]) {
                allowanceMasterData[allowanceType].MESSAGE += ` ${missingMessages}`;
            } else {
                allowanceMasterData[allowanceType] = {
                    "ALLOWANCE TYPE": allowanceType,
                    MESSAGE: missingMessages.trim()
                };
            }
        }
    });

    const missingFields = requiredFields.filter((field: PropertyKey) =>
        !data[0].data.some((item: { hasOwnProperty: (arg0: PropertyKey) => any; }) => item.hasOwnProperty(field))
    );

    if (missingFields.length > 0) {
        await sendEmailWithCsv(retailer.email, `CSV Allowance Master validation error.`, `File is missing required fields: ${missingFields.join(', ')}`, null, null, null, ccEmails);
        logger.error(`File is missing required fields`, { missingFields: missingFields.join(', '), objectKey }, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File is missing required fields: ${missingFields.join(', ')}`);
    }

    await InterfaceLog.upsert({
        noOfRowsRead: (archiveFileObjectKey && archiveData?.length === 0) ? 0 : (archiveData?.length > 0 ? archiveData : data[0]?.data)?.length,
        s3PoPath: objectKey,
        fileName: objectKey
    });

    const transformedData = (archiveFileObjectKey && archiveData?.length === 0) ? [] : (archiveData?.length > 0 ? archiveData : data[0].data).map((row: any) => ({
        code: row.ALLOWANCE_TYPE,
        description: row.ALLOWANCE_DESC,
        createdAt: new Date(),
        // updatedAt: new Date()
    }));

    // if (!archiveFileObjectKey && transformedData?.length === 0) {
    //     await sendEmailWithCsv(retailer.email, `CSV Allowance Master validation error.`, `File has no data.`, null, null, null, ccEmails);
    //     logger.error(`File has no data.`, null, S3_EVENT_INDEX_PREFIX);
    //     throw new Error(`File has no data.`);
    // }

    await InterfaceLog.upsert({
        noOfRowsProcessed: transformedData.length, isFileIdentical: archiveFileObjectKey && archiveData?.length === 0,
        s3PoPath: objectKey,
        fileName: objectKey
    });
    await createAllowanceMasters(transformedData);

    const options = {
        fields: ["ALLOWANCE TYPE", "MESSAGE"],
        delimiter: ',',
        quote: '"',
        hasHeaders: true
    };

    if (hasValidationErrors) {
        const csv = convertJsonToCsv(Object.values(allowanceMasterData), options);
        logger.error(`Issue found in csv file sent as an attachment.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `CSV Allowance Master validation error.`, `Please find the attached CSV file.`, csv, `allowance-master-validation-data.csv`, null, ccEmails);
    } else {
        logger.info(`All data is valid and successfully processed.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `Allowance Master upload success.`, `All data is valid and successfully processed.`, null, null, null, ccEmails);
    }
};

export const createBrandMasters = async (data: any) => {
    const CHUNK_SIZE = 1000;
    try {
        for (let i = 0; i < data.length; i += CHUNK_SIZE) {
            const chunk = data.slice(i, i + CHUNK_SIZE);
            await BrandMasters.bulkCreate(chunk, {
                updateOnDuplicate: ['code', 'description']
            });
        }
        return true;
    } catch (error) {
        throw error;
    }
};

export const processBrandMasters = async (record: any) => {
    const bucketName = record.bucketName || record.s3.bucket.name;
    const objectKey = record.objectKey || record.s3.object.key;

    // Check if the file exists in S3
    const fileExists = await checkFileExists(bucketName, objectKey);
    if (!fileExists) {
        logger.error(`File was deleted before processing`, objectKey, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File doesn't exist: ${objectKey}`);
    }
    const fileColumns = [
        'BRAND_CODE',
        'BRAND_NAME'
    ];
    const archiveFileObjectKey = await getLastFileFromPoArchive(bucketName, objectKey);
    let archiveData: any = [];
    if (archiveFileObjectKey) {
        archiveData = await compareCsvFiles(bucketName, objectKey, archiveFileObjectKey, fileColumns);
    }
    const s3FilePath = `s3://${bucketName}/${objectKey}`;
    const data = await retrieveRemoteFileData(s3FilePath);
    await moveS3FileToArchive(bucketName, objectKey);

    const configData = await retrieveModuleConfig({ moduleName: 'Brand File Upload' });
    const validationRules = generateValidationRules(configData);
    const requiredFields: string[] = [];
    const brandData: { [key: string]: { "BRAND CODE": string, MESSAGE: string } } = {};

    let hasValidationErrors = false;
    (archiveData?.length > 0 ? archiveData : data[0].data).forEach((row: any) => {
        const brandCode = row.BRAND_CODE ? row.BRAND_CODE.toString() : "N/A";
        let missingMessages = '';

        for (const [field, rules] of Object.entries(validationRules)) {
            const fieldErrors = validateField(field, row[field], rules);
            if (fieldErrors.length > 0) {
                missingMessages += fieldErrors.join(' ') + ' ';
            }
        }

        if (missingMessages) {
            hasValidationErrors = true;
            if (brandData[brandCode]) {
                brandData[brandCode].MESSAGE += ` ${missingMessages}`;
            } else {
                brandData[brandCode] = {
                    "BRAND CODE": brandCode,
                    MESSAGE: missingMessages.trim()
                };
            }
        }
    });

    const missingFields = requiredFields.filter((field: PropertyKey) =>
        !data[0].data.some((item: { hasOwnProperty: (arg0: PropertyKey) => any; }) => item.hasOwnProperty(field))
    );

    if (missingFields.length > 0) {
        await sendEmailWithCsv(retailer.email, `CSV Brand validation error.`, `File is missing required fields: ${missingFields.join(', ')}`, null, null, null, ccEmails);
        logger.error(`File is missing required fields`, { missingFields: missingFields.join(', '), objectKey }, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File is missing required fields: ${missingFields.join(', ')}`);
    }

    await InterfaceLog.upsert({
        noOfRowsRead: (archiveFileObjectKey && archiveData?.length === 0) ? 0 : (archiveData?.length > 0 ? archiveData : data[0]?.data)?.length,
        s3PoPath: objectKey,
        fileName: objectKey
    });


    const transformedData = (archiveFileObjectKey && archiveData?.length === 0) ? [] : (archiveData?.length > 0 ? archiveData : data[0].data).map((row: any) => ({
        code: row.BRAND_CODE,
        description: row.BRAND_DESC,
        createdAt: new Date(),
        // updatedAt: new Date()
    }));

    // if (!archiveFileObjectKey && transformedData?.length === 0) {
    //     await sendEmailWithCsv(retailer.email, `CSV Brand validation error.`, `File has no data.`, null, null, null, ccEmails);
    //     logger.error(`File has no data.`, null, S3_EVENT_INDEX_PREFIX);
    //     throw new Error(`File has no data.`);
    // }

    await InterfaceLog.upsert({
        noOfRowsProcessed: transformedData.length, isFileIdentical: archiveFileObjectKey && archiveData?.length === 0,
        s3PoPath: objectKey,
        fileName: objectKey
    });
    await createBrandMasters(transformedData);

    const options = {
        fields: ["BRAND CODE", "MESSAGE"],
        delimiter: ',',
        quote: '"',
        hasHeaders: true
    };

    if (hasValidationErrors) {
        const csv = convertJsonToCsv(Object.values(brandData), options);
        logger.error(`Issue found in csv file sent as an attachment.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `CSV Brand validation error.`, `Please find the attached CSV file.`, csv, `brand-validation-data.csv`, null, ccEmails);
    } else {
        logger.info(`All data is valid and successfully processed.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `Brand upload success.`, `All data is valid and successfully processed.`, null, null, null, ccEmails);
    }
};

export const createBuyers = async (data: any) => {
    const CHUNK_SIZE = 1000;
    try {
        for (let i = 0; i < data.length; i += CHUNK_SIZE) {
            const chunk = data.slice(i, i + CHUNK_SIZE);
            await Buyer.bulkCreate(chunk, {
                updateOnDuplicate: ['code', 'name', 'description']
            });
        }
        return true;
    } catch (error) {
        throw error;
    }
};

export const processBuyers = async (record: any) => {
    const bucketName = record.bucketName || record.s3.bucket.name;
    const objectKey = record.objectKey || record.s3.object.key;

    // Check if the file exists in S3
    const fileExists = await checkFileExists(bucketName, objectKey);
    if (!fileExists) {
        logger.error(`File was deleted before processing`, objectKey, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File doesn't exist: ${objectKey}`);
    }
    const fileColumns = [
        'BUYER_LEVEL1_CODE',
        'BUYER_LEVEL1_NAME'
    ];
    const archiveFileObjectKey = await getLastFileFromPoArchive(bucketName, objectKey);
    let archiveData: any = [];
    if (archiveFileObjectKey) {
        archiveData = await compareCsvFiles(bucketName, objectKey, archiveFileObjectKey, fileColumns);
    }
    const s3FilePath = `s3://${bucketName}/${objectKey}`;
    const data = await retrieveRemoteFileData(s3FilePath);
    await moveS3FileToArchive(bucketName, objectKey);

    const configData = await retrieveModuleConfig({ moduleName: 'Buyer File Upload' });
    const validationRules = generateValidationRules(configData);
    const requiredFields: string[] = [];
    const buyerData: { [key: string]: { "BUYER CODE": string, MESSAGE: string } } = {};

    let hasValidationErrors = false;
    (archiveData?.length > 0 ? archiveData : data[0].data).forEach((row: any) => {
        const buyerCode = row.BUYER_LEVEL1_CODE ? row.BUYER_LEVEL1_CODE.toString() : "N/A";
        let missingMessages = '';

        for (const [field, rules] of Object.entries(validationRules)) {
            const fieldErrors = validateField(field, row[field], rules);
            if (fieldErrors.length > 0) {
                missingMessages += fieldErrors.join(' ') + ' ';
            }
        }

        if (missingMessages) {
            hasValidationErrors = true;
            if (buyerData[buyerCode]) {
                buyerData[buyerCode].MESSAGE += ` ${missingMessages}`;
            } else {
                buyerData[buyerCode] = {
                    "BUYER CODE": buyerCode,
                    MESSAGE: missingMessages.trim()
                };
            }
        }
    });

    const missingFields = requiredFields.filter((field: PropertyKey) =>
        !data[0].data.some((item: { hasOwnProperty: (arg0: PropertyKey) => any; }) => item.hasOwnProperty(field))
    );

    if (missingFields.length > 0) {
        await sendEmailWithCsv(retailer.email, `CSV Buyer validation error.`, `File is missing required fields: ${missingFields.join(', ')}`, null, null, null, ccEmails);
        logger.error(`File is missing required fields`, { missingFields: missingFields.join(', '), objectKey }, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File is missing required fields: ${missingFields.join(', ')}`);
    }

    await InterfaceLog.upsert({
        noOfRowsRead: (archiveFileObjectKey && archiveData?.length === 0) ? 0 : (archiveData?.length > 0 ? archiveData : data[0]?.data)?.length,
        s3PoPath: objectKey,
        fileName: objectKey
    });

    const transformedData = (archiveFileObjectKey && archiveData?.length === 0) ? [] : (archiveData?.length > 0 ? archiveData : data[0].data).map((row: any) => ({
        code: row.BUYER_LEVEL1_CODE,
        name: row.BUYER_LEVEL1_NAME,
        description: row.BUYER_LEVEL1_NAME,
        createdAt: new Date(),
        // updatedAt: new Date()
    }));

    // if (!archiveFileObjectKey && transformedData?.length === 0) {
    //     await sendEmailWithCsv(retailer.email, `CSV Buyer validation error.`, `File has no data.`, null, null, null, ccEmails);
    //     logger.error(`File has no data.`, null, S3_EVENT_INDEX_PREFIX);
    //     throw new Error(`File has no data.`);
    // }

    await InterfaceLog.upsert({
        noOfRowsProcessed: transformedData.length, isFileIdentical: archiveFileObjectKey && archiveData?.length === 0,
        s3PoPath: objectKey,
        fileName: objectKey
    });
    await createBuyers(transformedData);

    const options = {
        fields: ["BUYER CODE", "MESSAGE"],
        delimiter: ',',
        quote: '"',
        hasHeaders: true
    };

    if (hasValidationErrors) {
        const csv = convertJsonToCsv(Object.values(buyerData), options);
        logger.error(`Issue found in csv file sent as an attachment.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `CSV Buyer validation error.`, `Please find the attached CSV file.`, csv, `buyer-validation-data.csv`, null, ccEmails);
    } else {
        logger.info(`All data is valid and successfully processed.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `Buyer upload success.`, `All data is valid and successfully processed.`, null, null, null, ccEmails);
    }
};

export const createDiscountMasters = async (data: any) => {
    const CHUNK_SIZE = 1000;
    try {
        for (let i = 0; i < data.length; i += CHUNK_SIZE) {
            const chunk = data.slice(i, i + CHUNK_SIZE);
            await DiscountMaster.bulkCreate(chunk, {
                updateOnDuplicate: ['code', 'description', 'discountAtGross', 'discountAtNet']
            });
        }
        return true;
    } catch (error) {
        throw error;
    }
};

export const processDiscountMasters = async (record: any) => {
    const bucketName = record.bucketName || record.s3.bucket.name;
    const objectKey = record.objectKey || record.s3.object.key;

    // Check if the file exists in S3
    const fileExists = await checkFileExists(bucketName, objectKey);
    if (!fileExists) {
        logger.error(`File was deleted before processing`, objectKey, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File doesn't exist: ${objectKey}`);
    }
    const fileColumns = [
        'DISCOUNT_TYPE_CODE',
        'DISCOUNT_TYPE_DESC',
        'DISCOUNT_AT_GROSS',
        'DISCOUNT_AT_NET'
    ];
    const archiveFileObjectKey = await getLastFileFromPoArchive(bucketName, objectKey);
    let archiveData: any = [];
    if (archiveFileObjectKey) {
        archiveData = await compareCsvFiles(bucketName, objectKey, archiveFileObjectKey, fileColumns);
    }
    const s3FilePath = `s3://${bucketName}/${objectKey}`;
    const data = await retrieveRemoteFileData(s3FilePath);
    await moveS3FileToArchive(bucketName, objectKey);

    const configData = await retrieveModuleConfig({ moduleName: 'Discount Master File Upload' });
    const validationRules = generateValidationRules(configData);
    const requiredFields: string[] = [];
    const discountMasterData: { [key: string]: { "DISCOUNT TYPE CODE": string, MESSAGE: string } } = {};

    let hasValidationErrors = false;
    (archiveData?.length > 0 ? archiveData : data[0].data).forEach((row: any) => {
        const discountTypeCode = row.DISCOUNT_TYPE_CODE ? row.DISCOUNT_TYPE_CODE.toString() : "N/A";
        let missingMessages = '';

        for (const [field, rules] of Object.entries(validationRules)) {
            const fieldErrors = validateField(field, row[field], rules);
            if (fieldErrors.length > 0) {
                missingMessages += fieldErrors.join(' ') + ' ';
            }
        }

        if (missingMessages) {
            hasValidationErrors = true;
            if (discountMasterData[discountTypeCode]) {
                discountMasterData[discountTypeCode].MESSAGE += ` ${missingMessages}`;
            } else {
                discountMasterData[discountTypeCode] = {
                    "DISCOUNT TYPE CODE": discountTypeCode,
                    MESSAGE: missingMessages.trim()
                };
            }
        }
    });

    const missingFields = requiredFields.filter((field: PropertyKey) =>
        !data[0].data.some((item: { hasOwnProperty: (arg0: PropertyKey) => any; }) => item.hasOwnProperty(field))
    );

    if (missingFields.length > 0) {
        await sendEmailWithCsv(retailer.email, `CSV Discount Master validation error.`, `File is missing required fields: ${missingFields.join(', ')}`, null, null, null, ccEmails);
        logger.error(`File is missing required fields`, { missingFields: missingFields.join(', '), objectKey }, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File is missing required fields: ${missingFields.join(', ')}`);
    }

    await InterfaceLog.upsert({
        noOfRowsRead: (archiveFileObjectKey && archiveData?.length === 0) ? 0 : (archiveData?.length > 0 ? archiveData : data[0]?.data)?.length,
        s3PoPath: objectKey,
        fileName: objectKey
    });

    const transformedData = (archiveFileObjectKey && archiveData?.length === 0) ? [] : (archiveData?.length > 0 ? archiveData : data[0].data).map((row: any) => ({
        code: row.DISCOUNT_TYPE_CODE,
        description: row.DISCOUNT_TYPE_DESC,
        discountAtGross: row.DISCOUNT_AT_GROSS === 'Y',
        discountAtNet: row.DISCOUNT_AT_NET === 'Y',
        createdAt: new Date(),
        // updatedAt: new Date()
    }));

    // if (!archiveFileObjectKey && transformedData?.length === 0) {
    //     await sendEmailWithCsv(retailer.email, `CSV Discount Master validation error.`, `File has no data.`, null, null, null, ccEmails);
    //     logger.error(`File has no data.`, null, S3_EVENT_INDEX_PREFIX);
    //     throw new Error(`File has no data.`);
    // }

    await InterfaceLog.upsert({
        noOfRowsProcessed: (archiveFileObjectKey && archiveData?.length === 0) ? [] : (archiveData?.length > 0 ? archiveData : data[0]?.data)?.length,
        s3PoPath: objectKey,
        fileName: objectKey
    });


    await InterfaceLog.upsert({
        noOfRowsProcessed: transformedData.length, isFileIdentical: archiveFileObjectKey && archiveData?.length === 0,
        s3PoPath: objectKey,
        fileName: objectKey
    });
    await createDiscountMasters(transformedData);

    const options = {
        fields: ["DISCOUNT TYPE CODE", "MESSAGE"],
        delimiter: ',',
        quote: '"',
        hasHeaders: true
    };

    if (hasValidationErrors) {
        const csv = convertJsonToCsv(Object.values(discountMasterData), options);
        logger.error(`Issue found in csv file sent as an attachment.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `CSV Discount Master validation error.`, `Please find the attached CSV file.`, csv, `discount-master-validation-data.csv`, null, ccEmails);
    } else {
        logger.info(`All data is valid and successfully processed.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `Discount Master upload success.`, `All data is valid and successfully processed.`, null, null, null, ccEmails);
    }
};

export const getAllBrands = async () => await BrandMasters.findAll({ attributes: ['id', 'code'] });

export const createBrandMapping = async (data: any) => {
    const CHUNK_SIZE = 10000 * 5;
    try {
        for (let i = 0; i < data.length; i += CHUNK_SIZE) {
            const chunk = data.slice(i, i + CHUNK_SIZE);
            await VendorBrandMapping.bulkCreate(chunk, {
                updateOnDuplicate: ['vendorCode', 'brandId']
            });
        }
        return true;
    } catch (error) {
        throw error;
    }
};

export const processVendorBrandMapping = async (record: any) => {
    const bucketName = record.bucketName || record.s3.bucket.name;
    const objectKey = record.objectKey || record.s3.object.key;

    // Check if the file exists in S3
    const fileExists = await checkFileExists(bucketName, objectKey);
    if (!fileExists) {
        logger.error(`File was deleted before processing`, objectKey, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File doesn't exist: ${objectKey}`);
    }
    const fileColumns = [
        'VENDOR_CODE',
        'BRAND_CODE',
        'BRAND_NAME'
    ];
    const archiveFileObjectKey = await getLastFileFromPoArchive(bucketName, objectKey);
    let archiveData: any = [];
    if (archiveFileObjectKey) {
        archiveData = await compareCsvFiles(bucketName, objectKey, archiveFileObjectKey, fileColumns);
    }
    const s3FilePath = `s3://${bucketName}/${objectKey}`;
    const data = await retrieveRemoteFileData(s3FilePath);
    await moveS3FileToArchive(bucketName, objectKey);

    const configData = await retrieveModuleConfig({ moduleName: 'Vendor Brand Mapping File Upload' });
    const validationRules = generateValidationRules(configData);
    const requiredFields: string[] = [];
    const vendorBrandMappingData: { [key: string]: { "VENDOR CODE": string, MESSAGE: string } } = {};

    let hasValidationErrors = false;
    (archiveData?.length > 0 ? archiveData : data[0].data).forEach((row: any) => {
        const vendorCode = row.VENDOR_CODE ? row.VENDOR_CODE.toString() : "N/A";
        let missingMessages = '';

        for (const [field, rules] of Object.entries(validationRules)) {
            const fieldErrors = validateField(field, row[field], rules);
            if (fieldErrors.length > 0) {
                missingMessages += fieldErrors.join(' ') + ' ';
            }
        }

        if (missingMessages) {
            hasValidationErrors = true;
            if (vendorBrandMappingData[vendorCode]) {
                vendorBrandMappingData[vendorCode].MESSAGE += ` ${missingMessages}`;
            } else {
                vendorBrandMappingData[vendorCode] = {
                    "VENDOR CODE": vendorCode,
                    MESSAGE: missingMessages.trim()
                };
            }
        }
    });

    const missingFields = requiredFields.filter((field: PropertyKey) =>
        !data[0].data.some((item: { hasOwnProperty: (arg0: PropertyKey) => any; }) => item.hasOwnProperty(field))
    );

    if (missingFields.length > 0) {
        await sendEmailWithCsv(retailer.email, `CSV Vendor Brand Mapping validation error.`, `File is missing required fields: ${missingFields.join(', ')}`, null, null, null, ccEmails);
        logger.error(`File is missing required fields`, { missingFields: missingFields.join(', '), objectKey }, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File is missing required fields: ${missingFields.join(', ')}`);
    }
    let vendorBrands = await getAllBrands();
    const vendorBrandsMsMap = new Map(vendorBrands.map((item: any) => [item.code, item.id]));

    await InterfaceLog.upsert({
        noOfRowsRead: (archiveFileObjectKey && archiveData?.length === 0) ? 0 : (archiveData?.length > 0 ? archiveData : data[0]?.data)?.length,
        s3PoPath: objectKey,
        fileName: objectKey
    });

    const transformedData = (archiveFileObjectKey && archiveData?.length === 0)
        ? [] : (archiveData?.length > 0 ? archiveData : data[0].data)
            .filter((row: any) => vendorBrandsMsMap.has(row.BRAND_CODE)).map((row: any) => ({
                vendorCode: row.VENDOR_CODE,
                brandId: vendorBrandsMsMap.get(row.BRAND_CODE),
                createdAt: new Date(),
                // updatedAt: new Date()
            }));


    // if (!archiveFileObjectKey && transformedData?.length === 0) {
    //     await sendEmailWithCsv(retailer.email, `CSV Vendor Brand Mapping validation error.`, `File has no data.`, null, null, null, ccEmails);
    //     logger.error(`File has no data.`, null, S3_EVENT_INDEX_PREFIX);
    //     throw new Error(`File has no data.`);
    // }



    await InterfaceLog.upsert({
        noOfRowsProcessed: transformedData.length, isFileIdentical: archiveFileObjectKey && archiveData?.length === 0,
        s3PoPath: objectKey,
        fileName: objectKey
    });
    await createBrandMapping(transformedData);

    const options = {
        fields: ["DISCOUNT TYPE CODE", "MESSAGE"],
        delimiter: ',',
        quote: '"',
        hasHeaders: true
    };

    if (hasValidationErrors) {
        const csv = convertJsonToCsv(Object.values(vendorBrandMappingData), options);
        logger.error(`Issue found in csv file sent as an attachment.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `CSV Vendor Brand Mapping validation error.`, `Please find the attached CSV file.`, csv, `vendor-brand-validation-data.csv`, null, ccEmails);
    } else {
        logger.info(`All data is valid and successfully processed.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `Vendor Brand Mapping upload success.`, `All data is valid and successfully processed.`, null, null, null, ccEmails);
    }
}

export const createBillCreditNotes = async (data: any) => {
    const CHUNK_SIZE = 1000;
    try {
        for (let i = 0; i < data.length; i += CHUNK_SIZE) {
            const chunk = data.slice(i, i + CHUNK_SIZE);
            await BillCreditNotes.bulkCreate(chunk, {
                updateOnDuplicate: [
                    'internalId',
                    'lineId',
                    'subsidiary',
                    'date',
                    'supplierCode',
                    'subsidiaryAddress',
                    'reportingClass',
                    'storeCode',
                    'debitMemoNo',
                    'taxItem',
                    'transactionType',
                    'department',
                    'subDepartment',
                    'item',
                    'description',
                    'quantity',
                    'units',
                    'rate',
                    'vatExAmount',
                    'account',
                    'vat',
                    'wtax',
                    'netAmount'
                ]
            });
        }
        return true;
    } catch (error) {
        throw error;
    }
}

export const processBillCreditNotes = async (record: any) => {
    const bucketName = record.bucketName || record.s3.bucket.name;
    const objectKey = record.objectKey || record.s3.object.key;

    // Check if the file exists in S3
    const fileExists = await checkFileExists(bucketName, objectKey);
    if (!fileExists) {
        logger.error(`File was deleted before processing`, objectKey, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File doesn't exist: ${objectKey}`);
    }

    const fileColumns = [
        'INTERNALID',
        'LINEID',
        'SUBSIDIARY',
        'DATE',
        'VENDOR_CODE',
        'VENDOR_COMPANY_NAME',
        'SUBSIDIARY_ADDRESS',
        'REPORTINGCLASS',
        'STORE_CODE',
        'STORE_DESCRIPTION',
        'DOCUMENTNUMBER',
        'TAXITEM',
        'PRGTRANSACTIONTYPE',
        'DEPARTMENT',
        'SUBDEPARTMENT',
        'ITEM',
        'DESCRIPTION',
        'QUANTITY',
        'UNITS',
        'RATE',
        'VATEXAMOUNT',
        'ACCOUNT',
        'VAT',
        'WTAX',
        'NETAMOUNT'
    ];

    const archiveFileObjectKey = await getLastFileFromPoArchive(bucketName, objectKey);
    let archiveData: any = [];
    if (archiveFileObjectKey) {
        archiveData = await compareCsvFiles(bucketName, objectKey, archiveFileObjectKey, fileColumns);
    }

    const s3FilePath = `s3://${bucketName}/${objectKey}`;
    const data = await retrieveRemoteFileData(s3FilePath);
    await moveS3FileToArchive(bucketName, objectKey);

    const configData = await retrieveModuleConfig({ moduleName: 'Bill Credit Notes File Upload' });
    const validationRules = generateValidationRules(configData);
    const requiredFields: string[] = [];
    const billCreditNotesData: { [key: string]: { "INTERNAL ID": string, MESSAGE: string } } = {};

    let hasValidationErrors = false;
    (archiveData?.length > 0 ? archiveData : data[0].data).forEach((row: any) => {
        const internalId = row.INTERNALID ? row.INTERNALID.toString() : "N/A";
        let missingMessages = '';

        for (const [field, rules] of Object.entries(validationRules)) {
            const fieldErrors = validateField(field, row[field], rules);
            if (fieldErrors.length > 0) {
                missingMessages += fieldErrors.join(' ') + ' ';
            }
        }

        if (missingMessages) {
            hasValidationErrors = true;
            if (billCreditNotesData[internalId]) {
                billCreditNotesData[internalId].MESSAGE += ` ${missingMessages}`;
            } else {
                billCreditNotesData[internalId] = {
                    "INTERNAL ID": internalId,
                    MESSAGE: missingMessages.trim()
                };
            }
        }
    });

    const missingFields = requiredFields.filter((field: PropertyKey) =>
        !data[0].data.some((item: { hasOwnProperty: (arg0: PropertyKey) => any; }) => item.hasOwnProperty(field))
    );

    if (missingFields.length > 0) {
        await sendEmailWithCsv(retailer.email, `CSV Bill Credit Notes validation error.`, `File is missing required fields: ${missingFields.join(', ')}`, null, null, null, ccEmails);
        logger.error(`File is missing required fields`, { missingFields: missingFields.join(', '), objectKey }, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File is missing required fields: ${missingFields.join(', ')}`);
    }

    await InterfaceLog.upsert({
        noOfRowsRead: (archiveFileObjectKey && archiveData?.length === 0) ? 0 : (archiveData?.length > 0 ? archiveData : data[0]?.data)?.length,
        s3PoPath: objectKey,
        fileName: objectKey
    });
    const transformedData = (archiveFileObjectKey && archiveData?.length === 0) ? [] : (archiveData?.length > 0 ? archiveData : data[0].data).map((row: any) => ({
        internalId: row.INTERNALID,
        lineId: row.LINEID,
        subsidiary: row.SUBSIDIARY,
        date: row.DATE ? moment(row.DATE, 'M/D/YYYY').format('YYYY-MM-DD') : null,
        supplierCode: row.VENDOR_CODE,
        subsidiaryAddress: row.SUBSIDIARY_ADDRESS,
        reportingClass: row.REPORTINGCLASS,
        storeCode: row.STORE_CODE,
        debitMemoNo: row.DOCUMENTNUMBER,
        taxItem: row.TAXITEM,
        transactionType: row.PRGTRANSACTIONTYPE,
        department: row.DEPARTMENT,
        subDepartment: row.SUBDEPARTMENT,
        item: row.ITEM,
        description: row.DESCRIPTION,
        quantity: parseFloat(row.QUANTITY) || 0,
        units: row.UNITS,
        rate: parseFloat(row.RATE) || 0,
        vatExAmount: parseFloat(row.VATEXAMOUNT) || 0,
        account: row.ACCOUNT || null,
        vat: parseFloat(row.VAT) || 0,
        wtax: parseFloat(row.WTAX) || 0,
        netAmount: parseFloat(row.NETAMOUNT) || 0,
        createdAt: new Date(),
    }));

    // if (!archiveFileObjectKey && transformedData?.length === 0) {
    //     await sendEmailWithCsv(retailer.email, `CSV Bill Credit Notes validation error.`, `File has no data.`, null, null, null, ccEmails);
    //     logger.error(`File has no data.`, null, S3_EVENT_INDEX_PREFIX);
    //     throw new Error(`File has no data.`);
    // }

    await InterfaceLog.upsert({
        noOfRowsProcessed: transformedData.length, isFileIdentical: archiveFileObjectKey && archiveData?.length === 0,
        s3PoPath: objectKey,
        fileName: objectKey
    });
    await createBillCreditNotes(transformedData);

    const options = {
        fields: ["INTERNAL ID", "MESSAGE"],
        delimiter: ',',
        quote: '"',
        hasHeaders: true
    };

    if (hasValidationErrors) {
        const csv = convertJsonToCsv(Object.values(billCreditNotesData), options);
        logger.error(`Issue found in csv file sent as an attachment.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `CSV Bill Credit Notes validation error.`, `Please find the attached CSV file.`, csv, `bill-credit-notes-validation-data.csv`, null, ccEmails);
    } else {
        logger.info(`All data is valid and successfully processed.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `Bill Credit Notes upload success.`, `All data is valid and successfully processed.`, null, null, null, ccEmails);
    }
};

export const createBillCreditApplications = async (data: any) => {
    const CHUNK_SIZE = 1000;
    try {
        for (let i = 0; i < data.length; i += CHUNK_SIZE) {
            const chunk = data.slice(i, i + CHUNK_SIZE);
            await BillCreditApplications.bulkCreate(chunk, {
                updateOnDuplicate: [
                    'poNumber',
                    'billNumber',
                    'date',
                    'supplierCode',
                    'department',
                    'debitMemoNo',
                    'deductionType',
                    'storeCode',
                    'billDueDate',
                    'billReferenceNo',
                    'amountDeducted',
                    'amountRemaining',
                    'billDate',
                    'billAmount',
                    'internalId',
                    'dateApplied',
                    'remarks',
                    'otherReference'
                ]
            });
        }
        return true;
    } catch (error) {
        throw error;
    }
}

export const processBillCreditApplications = async (record: any) => {
    const bucketName = record.bucketName || record.s3.bucket.name;
    const objectKey = record.objectKey || record.s3.object.key;

    // Check if the file exists in S3
    const fileExists = await checkFileExists(bucketName, objectKey);
    if (!fileExists) {
        logger.error(`File was deleted before processing`, objectKey, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File doesn't exist: ${objectKey}`);
    }

    const fileColumns = [
        'PONUMBER',
        'BILLNUMBER',
        'DATE',
        'VENDOR_CODE',
        'VENDOR_COMPANY_NAME',
        'DEPARTMENT',
        'DEBITMEMONO',
        'DEDUCTIONTYPE',
        'STORE_CODE',
        'BILLDUEDATE',
        'BILLREFERENCENO',
        'AMOUNTDEDUCTED',
        'AMOUNTREMAINING',
        'BILLDATE',
        'BILLAMOUNT',
        'INTERNALID',
        'DATEAPPLIED',
        'REMARKS',
        'OTHERREFERENCE',
    ];

    const archiveFileObjectKey = await getLastFileFromPoArchive(bucketName, objectKey);
    let archiveData: any = [];
    if (archiveFileObjectKey) {
        archiveData = await compareCsvFiles(bucketName, objectKey, archiveFileObjectKey, fileColumns);
    }

    const s3FilePath = `s3://${bucketName}/${objectKey}`;
    const data = await retrieveRemoteFileData(s3FilePath);
    await moveS3FileToArchive(bucketName, objectKey);

    const configData = await retrieveModuleConfig({ moduleName: 'Bill Credit Applications File Upload' });
    const validationRules = generateValidationRules(configData);
    const requiredFields: string[] = [];
    const billCreditApplicationsData: { [key: string]: { "BILL NUMBER": string, MESSAGE: string } } = {};

    let hasValidationErrors = false;
    (archiveData?.length > 0 ? archiveData : data[0].data).forEach((row: any) => {
        const billNumber = row.BILLNUMBER ? row.BILLNUMBER.toString() : "N/A";
        let missingMessages = '';

        for (const [field, rules] of Object.entries(validationRules)) {
            const fieldErrors = validateField(field, row[field], rules);
            if (fieldErrors.length > 0) {
                missingMessages += fieldErrors.join(' ') + ' ';
            }
        }

        if (missingMessages) {
            hasValidationErrors = true;
            if (billCreditApplicationsData[billNumber]) {
                billCreditApplicationsData[billNumber].MESSAGE += ` ${missingMessages}`;
            } else {
                billCreditApplicationsData[billNumber] = {
                    "BILL NUMBER": billNumber,
                    MESSAGE: missingMessages.trim()
                };
            }
        }
    });

    const missingFields = requiredFields.filter((field: PropertyKey) =>
        !data[0].data.some((item: { hasOwnProperty: (arg0: PropertyKey) => any; }) => item.hasOwnProperty(field))
    );

    if (missingFields.length > 0) {
        await sendEmailWithCsv(retailer.email, `CSV Bill Credit Applications validation error.`, `File is missing required fields: ${missingFields.join(', ')}`, null, null, null, ccEmails);
        logger.error(`File is missing required fields`, { missingFields: missingFields.join(', '), objectKey }, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File is missing required fields: ${missingFields.join(', ')}`);
    }

    await InterfaceLog.upsert({
        noOfRowsRead: (archiveFileObjectKey && archiveData?.length === 0) ? 0 : (archiveData?.length > 0 ? archiveData : data[0]?.data)?.length,
        s3PoPath: objectKey,
        fileName: objectKey
    });

    const transformedData = (archiveFileObjectKey && archiveData?.length === 0) ? [] : (archiveData?.length > 0 ? archiveData : data[0].data).map((row: any) => ({
        poNumber: row.PONUMBER,
        billNumber: row.BILLNUMBER,
        date: row.DATE ? moment(row.DATE, 'M/D/YYYY').toDate() : null,
        supplierCode: row.VENDOR_CODE,
        department: row.DEPARTMENT,
        debitMemoNo: row.DEBITMEMONO,
        deductionType: row.DEDUCTIONTYPE,
        storeCode: row.STORE_CODE,
        billDueDate: row.BILLDUEDATE ? moment(row.BILLDUEDATE, 'M/D/YYYY').toDate() : null,
        billReferenceNo: row.BILLREFERENCENO,
        amountDeducted: parseFloat(row.AMOUNTDEDUCTED) || 0,
        amountRemaining: parseFloat(row.AMOUNTREMAINING) || 0,
        billDate: row.BILLDATE ? moment(row.BILLDATE, 'M/D/YYYY').toDate() : null,
        billAmount: parseFloat(row.BILLAMOUNT) || 0,
        internalId: parseInt(row.INTERNALID, 10) || null,
        dateApplied: row.DATEAPPLIED ? moment(row.DATEAPPLIED, 'M/D/YYYY h:mm a').toDate() : null,
        remarks: row.REMARKS,
        otherReference: row.OTHERREFERENCE,
        createdAt: new Date(),
    }));

    // if (!archiveFileObjectKey && transformedData?.length === 0) {
    //     await sendEmailWithCsv(retailer.email, `CSV Bill Credit Applications validation error.`, `File has no data.`, null, null, null, ccEmails);
    //     logger.error(`File has no data.`, null, S3_EVENT_INDEX_PREFIX);
    //     throw new Error(`File has no data.`);
    // }

    await InterfaceLog.upsert({
        noOfRowsProcessed: transformedData.length, isFileIdentical: archiveFileObjectKey && archiveData?.length === 0,
        s3PoPath: objectKey,
        fileName: objectKey
    });
    await createBillCreditApplications(transformedData);

    const options = {
        fields: ["BILL NUMBER", "MESSAGE"],
        delimiter: ',',
        quote: '"',
        hasHeaders: true
    };

    if (hasValidationErrors) {
        const csv = convertJsonToCsv(Object.values(billCreditApplicationsData), options);
        logger.error(`Issue found in csv file sent as an attachment.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `CSV Bill Credit Applications validation error.`, `Please find the attached CSV file.`, csv, `bill-credit-applications-validation-data.csv`, null, ccEmails);
    } else {
        logger.info(`All data is valid and successfully processed.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `Bill Credit Applications upload success.`, `All data is valid and successfully processed.`, null, null, null, ccEmails);
    }
};
export const processSaleHeader = async (record: any) => {
    const bucketName = record.bucketName || record.s3.bucket.name;
    const objectKey = record.objectKey || record.s3.object.key;

    // Check if the file exists in S3
    const fileExists = await checkFileExists(bucketName, objectKey);
    if (!fileExists) {
        logger.error(`File was deleted before processing`, objectKey, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File doesn't exist: ${objectKey}`);
    }

    const fileColumns = [
        'SALE_TRANS_DATE',
        'STORE_CODE',
        'TILL_NO',
        'SALE_TYPE',
        'SALE_TRANS_NO',
        'EMPLOYEE_CODE',
        'CUSTOMER_CODE',
        'SALE_TRANS_TIME',
        'SALE_TOT_QTY',
        'SALE_NET_VAL',
        'SALE_RECD_VAL',
        'ITEM_PACK_COUNT'
    ];

    const archiveFileObjectKey = await getLastFileFromPoArchive(bucketName, objectKey);
    let archiveData: any = [];
    if (archiveFileObjectKey) {
        archiveData = await compareCsvFiles(bucketName, objectKey, archiveFileObjectKey, fileColumns);
    }

    const s3FilePath = `s3://${bucketName}/${objectKey}`;
    const data = await retrieveRemoteFileData(s3FilePath);
    // await moveS3FileToArchive(bucketName, objectKey);

    const configData = await retrieveModuleConfig({ moduleName: 'Sale Header File Upload' });
    const validationRules = generateValidationRules(configData);
    const requiredFields: string[] = [];
    const saleHeaderData: { [key: string]: { "SALE TRANS NO": string, MESSAGE: string } } = {};

    let hasValidationErrors = false;
    (archiveData?.length > 0 ? archiveData : data[0].data).forEach((row: any) => {
        const saleTransNo = row.SALE_TRANS_NO ? row.SALE_TRANS_NO.toString() : "N/A";
        let missingMessages = '';

        for (const [field, rules] of Object.entries(validationRules)) {
            const fieldErrors = validateField(field, row[field], rules);
            if (fieldErrors.length > 0) {
                missingMessages += fieldErrors.join(' ') + ' ';
            }
        }

        if (missingMessages) {
            hasValidationErrors = true;
            if (saleHeaderData[saleTransNo]) {
                saleHeaderData[saleTransNo].MESSAGE += ` ${missingMessages}`;
            } else {
                saleHeaderData[saleTransNo] = {
                    "SALE TRANS NO": saleTransNo,
                    MESSAGE: missingMessages.trim()
                };
            }
        }
    });

    const missingFields = requiredFields.filter((field: PropertyKey) =>
        !data[0].data.some((item: { hasOwnProperty: (arg0: PropertyKey) => any; }) => item.hasOwnProperty(field))
    );

    if (missingFields.length > 0) {
        await sendEmailWithCsv(retailer.email, `CSV Sale Header validation error.`, `File is missing required fields: ${missingFields.join(', ')}`, null, null, null, ccEmails);
        logger.error(`File is missing required fields`, { missingFields: missingFields.join(', '), objectKey }, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File is missing required fields: ${missingFields.join(', ')}`);
    }

    await InterfaceLog.upsert({
        noOfRowsRead: (archiveFileObjectKey && archiveData?.length === 0) ? 0 : (archiveData?.length > 0 ? archiveData : data[0]?.data)?.length,
        s3PoPath: objectKey,
        fileName: objectKey
    });

    const transformedData = (archiveFileObjectKey && archiveData?.length === 0) ? [] : (archiveData?.length > 0 ? archiveData : data[0].data).map((row: any) => ({
        saleTransDate: row.SALE_TRANS_DATE ? moment(row.SALE_TRANS_DATE, 'YYYY-MM-DD HH:mm:ss').toDate() : null,
        storeCode: row.STORE_CODE,
        tillNo: row.TILL_NO,
        saleType: parseInt(row.SALE_TYPE, 10),
        saleTransNo: row.SALE_TRANS_NO,
        employeeCode: row.EMPLOYEE_CODE,
        customerCode: row.CUSTOMER_CODE,
        saleTransTime: row.SALE_TRANS_TIME ? moment(row.SALE_TRANS_TIME, 'YYYY-MM-DD HH:mm:ss').toDate() : null,
        saleTotQty: parseFloat(row.SALE_TOT_QTY) || 0,
        saleNetVal: parseFloat(row.SALE_NET_VAL) || 0,
        saleRecdVal: parseFloat(row.SALE_RECD_VAL) || 0,
        itemPackCount: parseInt(row.ITEM_PACK_COUNT, 10) || 0,
        createdAt: new Date(),
    }));

    // if (!archiveFileObjectKey && transformedData?.length === 0) {
    //     await sendEmailWithCsv(retailer.email, `CSV Sale Header validation error.`, `File has no data.`, null, null, null, ccEmails);
    //     logger.error(`File has no data.`, null, S3_EVENT_INDEX_PREFIX);
    //     throw new Error(`File has no data.`);
    // }

    await InterfaceLog.upsert({
        noOfRowsProcessed: transformedData.length, isFileIdentical: archiveFileObjectKey && archiveData?.length === 0,
        s3PoPath: objectKey,
        fileName: objectKey
    });
    await SaleHeader.bulkCreate(transformedData, {
        updateOnDuplicate: [
            'saleTransDate',
            'storeCode',
            'tillNo',
            'saleType',
            'saleTransNo',
            'employeeCode',
            'customerCode',
            'saleTransTime',
            'saleTotQty',
            'saleNetVal',
            'saleRecdVal',
            'itemPackCount'
        ]
    });

    const options = {
        fields: ["SALE TRANS NO", "MESSAGE"],
        delimiter: ',',
        quote: '"',
        hasHeaders: true
    };

    if (hasValidationErrors) {
        const csv = convertJsonToCsv(Object.values(saleHeaderData), options);
        logger.error(`Issue found in csv file sent as an attachment.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `CSV Sale Header validation error.`, `Please find the attached CSV file.`, csv, `sale-header-validation-data.csv`, null, ccEmails);
    } else {
        logger.info(`All data is valid and successfully processed.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `Sale Header upload success.`, `All data is valid and successfully processed.`, null, null, null, ccEmails);
    }
};

export const processSaleLine = async (record: any) => {
    const bucketName = record.bucketName || record.s3.bucket.name;
    const objectKey = record.objectKey || record.s3.object.key;

    // Check if the file exists in S3
    const fileExists = await checkFileExists(bucketName, objectKey);
    if (!fileExists) {
        logger.error(`File was deleted before processing`, objectKey, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File doesn't exist: ${objectKey}`);
    }

    const fileColumns = [
        'SALE_TRANS_DATE',
        'STORE_CODE',
        'TILL_NO',
        'SALE_TYPE',
        'SALE_TRANS_NO',
        'SALE_LINE_NO',
        'SALE_LINE_TYPE',
        'PRODUCT_CODE',
        'BAR_CODE',
        'EMPLOYEE_CODE',
        'SALE_TOT_QTY',
        'SALE_NET_VAL',
        'ACTUAL_PRODUCT_PRICE',
        'PRODUCT_PRICE',
        'PRODUCT_COST',
        'DISCOUNT_TYPE_CODE',
        'DISCOUNT_REASON_CODE',
        'SALE_DISC_VAL',
        'RET_REASON_CODE',
        'SALE_OVERRIDE_FLG',
        'SALE_STATUS_FLG',
        'LOAD_DATE',
        'EXTENDED_PRICE_VALUE',
        'VAT_VALUE'
    ];

    const archiveFileObjectKey = await getLastFileFromPoArchive(bucketName, objectKey);
    let archiveData: any = [];
    if (archiveFileObjectKey) {
        archiveData = await compareCsvFiles(bucketName, objectKey, archiveFileObjectKey, fileColumns);
    }

    const s3FilePath = `s3://${bucketName}/${objectKey}`;
    const data = await retrieveRemoteFileData(s3FilePath);
    // await moveS3FileToArchive(bucketName, objectKey);

    const configData = await retrieveModuleConfig({ moduleName: 'Sale Line File Upload' });
    const validationRules = generateValidationRules(configData);
    const requiredFields: string[] = [];
    const saleLineData: { [key: string]: { "SALE LINE NO": string, MESSAGE: string } } = {};

    let hasValidationErrors = false;
    (archiveData?.length > 0 ? archiveData : data[0].data).forEach((row: any) => {
        const saleLineNo = row.SALE_LINE_NO ? row.SALE_LINE_NO.toString() : "N/A";
        let missingMessages = '';

        for (const [field, rules] of Object.entries(validationRules)) {
            const fieldErrors = validateField(field, row[field], rules);
            if (fieldErrors.length > 0) {
                missingMessages += fieldErrors.join(' ') + ' ';
            }
        }

        if (missingMessages) {
            hasValidationErrors = true;
            if (saleLineData[saleLineNo]) {
                saleLineData[saleLineNo].MESSAGE += ` ${missingMessages}`;
            } else {
                saleLineData[saleLineNo] = {
                    "SALE LINE NO": saleLineNo,
                    MESSAGE: missingMessages.trim()
                };
            }
        }
    });

    const missingFields = requiredFields.filter((field: PropertyKey) =>
        !data[0].data.some((item: { hasOwnProperty: (arg0: PropertyKey) => any; }) => item.hasOwnProperty(field))
    );

    if (missingFields.length > 0) {
        await sendEmailWithCsv(retailer.email, `CSV Sale Line validation error.`, `File is missing required fields: ${missingFields.join(', ')}`, null, null, null, ccEmails);
        logger.error(`File is missing required fields`, { missingFields: missingFields.join(', '), objectKey }, S3_EVENT_INDEX_PREFIX);
        throw new Error(`File is missing required fields: ${missingFields.join(', ')}`);
    }

    await InterfaceLog.upsert({
        noOfRowsRead: (archiveFileObjectKey && archiveData?.length === 0) ? 0 : (archiveData?.length > 0 ? archiveData : data[0]?.data)?.length,
        s3PoPath: objectKey,
        fileName: objectKey
    });

    const transformedData = (archiveFileObjectKey && archiveData?.length === 0) ? [] : (archiveData?.length > 0 ? archiveData : data[0].data).map((row: any) => ({
        saleTransDate: row.SALE_TRANS_DATE ? moment(row.SALE_TRANS_DATE, 'YYYY-MM-DD HH:mm:ss').toDate() : null,
        storeCode: row.STORE_CODE,
        tillNo: row.TILL_NO,
        saleType: parseInt(row.SALE_TYPE, 10),
        saleTransNo: row.SALE_TRANS_NO,
        saleLineNo: parseInt(row.SALE_LINE_NO, 10),
        saleLineType: parseInt(row.SALE_LINE_TYPE, 10),
        productCode: row.PRODUCT_CODE,
        barCode: row.BAR_CODE,
        employeeCode: row.EMPLOYEE_CODE,
        saleTotQty: parseFloat(row.SALE_TOT_QTY) || 0,
        saleNetVal: parseFloat(row.SALE_NET_VAL) || 0,
        actualProductPrice: parseFloat(row.ACTUAL_PRODUCT_PRICE) || 0,
        productPrice: parseFloat(row.PRODUCT_PRICE) || 0,
        productCost: parseFloat(row.PRODUCT_COST) || 0,
        discountTypeCode: row.DISCOUNT_TYPE_CODE || null,
        discountReasonCode: row.DISCOUNT_REASON_CODE || null,
        saleDiscVal: parseFloat(row.SALE_DISC_VAL) || 0,
        retReasonCode: row.RET_REASON_CODE || null,
        saleOverrideFlg: row.SALE_OVERRIDE_FLG === '1',
        saleStatusFlg: row.SALE_STATUS_FLG === '1',
        loadDate: row.LOAD_DATE ? moment(row.LOAD_DATE, 'YYYY-MM-DD HH:mm:ss').toDate() : null,
        extendedPriceValue: parseFloat(row.EXTENDED_PRICE_VALUE) || 0,
        vatValue: parseFloat(row.VAT_VALUE) || 0,
        createdAt: new Date(),
    }));

    // if (!archiveFileObjectKey && transformedData?.length === 0) {
    //     await sendEmailWithCsv(retailer.email, `CSV Sale Line validation error.`, `File has no data.`, null, null, null, ccEmails);
    //     logger.error(`File has no data.`, null, S3_EVENT_INDEX_PREFIX);
    //     throw new Error(`File has no data.`);
    // }

    await InterfaceLog.upsert({
        noOfRowsProcessed: transformedData.length, isFileIdentical: archiveFileObjectKey && archiveData?.length === 0,
        s3PoPath: objectKey,
        fileName: objectKey
    });
    await SaleLine.bulkCreate(transformedData, {
        updateOnDuplicate: [
            'saleTransDate',
            'storeCode',
            'tillNo',
            'saleType',
            'saleTransNo',
            'saleLineNo',
            'saleLineType',
            'productCode',
            'barCode',
            'employeeCode',
            'saleTotQty',
            'saleNetVal',
            'actualProductPrice',
            'productPrice',
            'productCost',
            'discountTypeCode',
            'discountReasonCode',
            'saleDiscVal',
            'retReasonCode',
            'saleOverrideFlg',
            'saleStatusFlg',
            'loadDate',
            'extendedPriceValue',
            'vatValue'
        ]
    });

    const options = {
        fields: ["SALE LINE NO", "MESSAGE"],
        delimiter: ',',
        quote: '"',
        hasHeaders: true
    };

    if (hasValidationErrors) {
        const csv = convertJsonToCsv(Object.values(saleLineData), options);
        logger.error(`Issue found in csv file sent as an attachment.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `CSV Sale Line validation error.`, `Please find the attached CSV file.`, csv, `sale-line-validation-data.csv`, null, ccEmails);
    } else {
        logger.info(`All data is valid and successfully processed.`, null, S3_EVENT_INDEX_PREFIX);
        await sendEmailWithCsv(retailer.email, `Sale Line upload success.`, `All data is valid and successfully processed.`, null, null, null, ccEmails);
    }
};

export const createEwtLogs = async (data: any[]) => {
    const CHUNK_SIZE = 1000;
    try {
        for (let i = 0; i < data.length; i += CHUNK_SIZE) {
            const chunk = data.slice(i, i + CHUNK_SIZE);
            await EwtLogs.bulkCreate(chunk, {
                updateOnDuplicate: [
                    'parsedStatus',
                    'dateCreated',
                    'postingPeriod',
                    'filename',
                    'fileAvailability',
                    'statusId',
                    'status',
                    'dateUpdated',
                    'createdBy',
                    'parsedAddedDate',
                    'parsedLogDate',
                    'loadDate',
                ],
            });
        }
        return true;
    } catch (error) {
        console.error("Error in createEwtLogs:", error);
        throw error;
    }
};

export const processEwtLogs = async (record: any) => {
    const bucketName = record.bucketName || record.s3.bucket.name;
    const objectKey = record.objectKey || record.s3.object.key;

    const fileExists = await checkFileExists(bucketName, objectKey);
    if (!fileExists) {
        logger.error(`EWT file missing`, objectKey);
        throw new Error(`File not found in S3: ${objectKey}`);
    }

    const s3FilePath = `s3://${bucketName}/${objectKey}`;
    const fileData = await retrieveRemoteFileData(s3FilePath);

    const transformedData = fileData[0].data.map((row: any) => ({
        logid: row.LOGID?.toString(),
        venbill: row.VENBILL,
        parsedStatus: row.PARSED_STATUS || null,
        dateCreated: row.DATE_CREATED ? new Date(row.DATE_CREATED) : null,
        postingPeriod: row.POSTING_PERIOD || null,
        supplierCode: row.VENDOR_CODE,
        filename: row.FILENAME,
        fileAvailability: row.FILE_AVAILABILITY || null,
        statusId: row.STATUS_ID ? parseInt(row.STATUS_ID) : null,
        status: row.STATUS || null,
        dateUpdated: row.DATE_UPDATED || null,
        createdBy: row.CREATED_BY || null,
        parsedAddedDate: row.PARSED_ADDED_DATE ? new Date(row.PARSED_ADDED_DATE) : null,
        parsedLogDate: row.PARSED_LOG_DATE ? new Date(row.PARSED_LOG_DATE) : null,
        loadDate: row.LOAD_DATE ? new Date(row.LOAD_DATE) : null,
    }));

    await moveS3FileToArchive(bucketName, objectKey);
    await createEwtLogs(transformedData);
    await unzipEws();
};