type FileIntegrationEventMap = {
    [key: string]: string; // Adjust the type of the value depending on your use case
};
const FILE_INTEGRATION_EVENT_MAP: FileIntegrationEventMap = {
    allowancedim: 'processAllowanceMastersS3Event',
    allowanceimpactdim: 'processAllowanceImpactsS3Event',
    branddim: 'processBrandMastersS3Event',
    glcompanydim: 'processGLCompaniesS3Event',
    vendordim: 'processSuppliersS3Event',
    productdim: 'processProductsS3Event',
    storedim: 'processStoresS3Event',
    buyerdim: 'processBuyersS3Event',
    productupcdim: 'processProductUpcDimsS3Event',
    vendorallowancefct: 'processVendorAllowancesS3Event',
    discounttypedim: 'processDiscountMastersS3Event',
    poallowancefct: 'processPoAllowancesS3Event',
    poheaderfct: 'processPoHeaderS3Event',
    polinefct: 'processPoLinesS3Event',
    returntovendorheaderfct: 'processRtvHeaderS3Event',
    returntovendordetailfct: 'processRtvLinesS3Event',
    voucherlinefct: 'processPolGrnVouchersS3Event',
    po_payment_ns_dim: 'processPoPaymentsS3Event',
    paymenttermdim: 'processPaymentTermsS3Event',
    prodvendorcostdim: 'processProductVendorCostDimS3Event',
    prodvendorallowancefct: 'processProductVendorAllowancesS3Event',
    // productsecondaryvendordim: 'processProductSecondaryVendorDimsS3Event', //*We are no longer needed this event.
    // vendorproductcategorydim doesn't use
    proddiscountdim: 'processVendorProductDiscountsS3Event',
    prodattbdim: 'processProductAttrDimsS3Event',
    prodsetattrbdim: 'processProductSetAttrDimsS3Event',
    vendorbrandfct: 'processVendorBrandMappingS3Event',
    billcredcreated: 'processBillCreditNotesS3Event',
    billcredapplied: 'processBillCreditApplicationsS3Event',
    ewtpaymentlink: 'processEwtPaymentLinkS3Event'

};

const COMMON_CONSTANTS = {
    DEFAULT_INDEX_PREFIX: 'logging-api-',
    S3_EVENT_INDEX_PREFIX: 's3-event-logging-api-',
    LOCALHOST_CONDITION_INDEX_PREFIX: 'LOCALHOST',
    DEVELOPMENT_CONDITION_INDEX_PREFIX: 'DEVELOPMENT',
    QA_CONDITION_INDEX_PREFIX: 'QA',
    PRODUCTION_CONDITION_INDEX_PREFIX: 'PRODUCTION',
    LOCALHOST_CONCAT_INDEX_PREFIX: 'local',
    DEVELOPMENT_CONCAT_INDEX_PREFIX: 'dev',
    QA_CONCAT_INDEX_PREFIX: 'qa',
    PRODUCTION_CONCAT_INDEX_PREFIX: 'prod',
    PERMISSION_TYPES: { VIEW: 'view', VIEW_DOWNLOAD: 'view_download', EDIT: 'edit' },
    DOCUMENT_CENTER_UPLOAD_FILE_LIMIT: 55, // in MB
    COMMON_PAGE_SIZE: 10,
    COMMON_PAGE_NO: 0,
    MAX_EXPORT_LIMIT_ROWS: 5000,
    ROLES: { ADMIN: 'admin', STORE_MANAGER: 'store_manager', VENDOR: 'vendor', BUYER: 'buyer', SUB_ADMIN: 'sub_admin', DEPARTMENT: 'department' },
    productFilesAllowedExtensions: [".jpg", ".jpeg", ".png"],
    PRODUCT_IMAGE_URL: process.env.PRODUCT_IMAGE_URL,
    EMAIL_S3_TEMPLATE: process.env.EMAIL_S3_TEMPLATE,
    MODULE_LOAD_TIMESTAMP: Date.now(),
    SALT_ROUND: 10,
    DEFAULT_CURRENCY: 'PHP',
    JWT_FORGOT_PASSWORD_TIME: '12h',
    TOKEN_SECRET_KEY: process.env.TOKEN_SECRET_KEY,
    FRONTEND_URL: process.env.FRONTEND_URL,
    S3_INTEGRATION_CHECK_INTERVAL: 30 * 1000, // 30 seconds in milliseconds
    S3_CSV_FILE_INTEGRATION_PARSER_DELIMITER: '|',
    DAILY_EXTRACT_S3_FOLDER: 'po/Daily-Extract/',
    INTRA_DAY_S3_FOLDER: 'po/Intra-Day/',
    EWT_LOGS_FOLDER: 'po/EWT/EWT_logs/',
    EWT_PDF_FILE_FOLDER: 'po/EWT/EWT_pdf_file/',
    PO_INVOICES_FOLDER: 'invoice/',
    FILE_PROCESSING_TYPE: { DAILY: "DAILY", INTRA_DAY: "INTRA_DAY" },
    EMAIL_STATUS: { pohScheduleCancel: 'pohScheduleCancel' },
    USER_COOKIE_EXPIRY: '720h',
    INVALID_LOGIN_ATTEMPT_COUNT_KEY: 'invalid_login_attempt_count',
    INVALID_LOGIN_ATTEMPT_ALLOW_KEY: 'invalid_login_allow_after',
    SCHEDULE_DELIVERY_TO: { CY: 'Manila Container Yard (CY)', NDC: 'National Distribution Center (NDC Cebu)', DIRECT_STORE: 'Direct to Store', RDC: 'Regional Distribution Center (RDC)' },
    TRUCK_TYPE: ['CVAN', '10 wheelers', '6 wheelers', '4 wheelers', '3 wheelers', '2 wheelers', 'Others'],
    EWT_STATUS: { Processed: 'Processed', Blank: 'Blank' },
    DEDUCTION_TYPES_AT_HEADER_LEVEL: {
        ADVANCES: "Advances",
        DEMO_POWER: "Demo Power",
        // JOURNAL: "Journal",
        OTHERS: "Others",
        REBATE: "Rebate",
        // RTV: "RTV",
        SUPPLIERS_PENALTY: "Suppliers Penalty"
    },
    DEFAULT_USER_REGISTRATION_PASSWORD: process.env.DEFAULT_USER_REGISTRATION_PASSWORD,
}
const ROLE_MAPPING: { [key: number]: string } = {
    1: 'admin',
    2: 'store_manager',
    3: 'vendor',
    4: 'department',
    5: 'buyer',
    6: 'sub_admin',
};
const CONSTANTS = {
    PRODUCTION: {
        ROLE_MAPPING,
        FILE_INTEGRATION_PROCESSING_ORDER: [
            'allowancedim',
            'allowanceimpactdim',
            'branddim',
            'glcompanydim',
            'vendordim',
            'productdim',
            'storedim',
            'buyerdim',
            'productupcdim',
            'vendorallowancefct',
            'discounttypedim',
            'poallowancefct',
            'poheaderfct',
            'polinefct',
            'returntovendorheaderfct',
            'returntovendordetailfct',
            'voucherlinefct',
            'po_payment_ns_dim',
            'paymenttermdim',
            'prodvendorcostdim',
            'prodvendorallowancefct',
            'proddiscountdim',
            'prodattbdim',
            'prodsetattrbdim',
            'vendorbrandfct',
            // 'billcredcreated',
            // 'Billcredapplied',
        ],
        FILE_INTEGRATION_EVENT_MAP,
        INTRA_DAY_FILES_INTEGRATION_PROCESSING_ORDER: [
            'poheaderfct',
            'polinefct',
            'productdim',
            'productupcdim',
            'prodattbdim',
            'proddiscountdim',
            'prodsetattrbdim',
            'prodvendorcostdim',
        ],
        EWT_FILES_PROCESSING_ORDER: [
            'ewtpaymentlink'
        ],
        EWT_FILES_INTEGRATION_EVENT_MAP: {
            ewtpaymentlink: 'processEwtPaymentLinkS3Event'
        },
        INTRA_DAY_FILES_INTEGRATION_EVENT_MAP: {
            poheaderfct: 'processPoHeaderS3Event',
            polinefct: 'processPoLinesS3Event'
        }
    },
    DEVELOPMENT: {
        ROLE_MAPPING,
        FILE_INTEGRATION_PROCESSING_ORDER: [
            'allowancedim',
            'allowanceimpactdim',
            'branddim',
            'glcompanydim',
            'vendordim',
            'productdim',
            'storedim',
            'buyerdim',
            'productupcdim',
            'vendorallowancefct',
            'discounttypedim',
            'poallowancefct',
            'poheaderfct',
            'polinefct',
            'returntovendorheaderfct',
            'returntovendordetailfct',
            'voucherlinefct',
            'po_payment_ns_dim',
            'paymenttermdim',
            'prodvendorcostdim',
            'prodvendorallowancefct',
            'proddiscountdim',
            'prodattbdim',
            'prodsetattrbdim',
            'vendorbrandfct',
            // 'billcredcreated',
            // 'Billcredapplied',
        ],
        FILE_INTEGRATION_EVENT_MAP,
        INTRA_DAY_FILES_INTEGRATION_PROCESSING_ORDER: [
            'poheaderfct',
            'polinefct',
            'productdim',
            'productupcdim',
            'prodattbdim',
            // 'poallowancefct',
            'proddiscountdim',
            'prodsetattrbdim',
            'prodvendorcostdim',
        ],
        EWT_FILES_PROCESSING_ORDER: [
            'ewtpaymentlink'
        ],
        EWT_FILES_INTEGRATION_EVENT_MAP: {
            ewtpaymentlink: 'processEwtPaymentLinkS3Event'
        },
        INTRA_DAY_FILES_INTEGRATION_EVENT_MAP: {
            poheaderfct: 'processPoHeaderS3Event',
            polinefct: 'processPoLinesS3Event'
        }
    }
}
const SELECTED_ENV = process.env.NODE_ENV === 'production' ? CONSTANTS.PRODUCTION : CONSTANTS.DEVELOPMENT;

export default { ...COMMON_CONSTANTS, ...SELECTED_ENV };