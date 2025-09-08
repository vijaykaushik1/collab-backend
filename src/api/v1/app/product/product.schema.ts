import { Joi, Segments } from "celebrate";

export const productListFilter = {
    [Segments.QUERY]: {
        isExporting: Joi.boolean().optional(),
        page: Joi.number().optional().min(0),
        size: Joi.number().optional().min(1),
        search: Joi.string().trim().optional(),
        sort: Joi.string().valid('product_short_desc', 'created_at').optional(),
        order: Joi.string().valid('ASC', 'DESC', 'asc', 'desc').optional(),
        supplierCodes: Joi.array().items(Joi.number().min(1)).optional(),
        productCodes: Joi.array().items(Joi.number().min(1)).optional(),
        productStatus: Joi.string().valid('Active', 'New', 'Inactive').optional(),
        listType: Joi.string().valid('productMaster', 'OrderSuggestion').optional(),
        startDate: Joi.alternatives().conditional('endDate', {
            is: Joi.exist(),
            then: Joi.date().required(),
            otherwise: Joi.date().optional(),
        }),
        endDate: Joi.alternatives().conditional('startDate', {
            is: Joi.exist(),
            then: Joi.date().required(),
            otherwise: Joi.date().optional(),
        }),
        departments: Joi.array().items(Joi.string()).optional(),
        classes: Joi.array().items(Joi.string()).optional(),
        subClass: Joi.array().items(Joi.string()).optional(),
        productType: Joi.array().items(Joi.string()).optional(),
    },
};

export const getFilterValidator = {
    [Segments.QUERY]: {
        departments: Joi.array().items(Joi.string()).optional(),
        classes: Joi.array().items(Joi.string()).optional(),
        subClasses: Joi.array().items(Joi.string()).optional(),
    }
}

export const imageValidation = {
    [Segments.BODY]: {
        productCode: Joi.string().required(),
    }
}

export const downloadFileParam = {
    [Segments.PARAMS]: {
        fileName: Joi.string().required(),
    }
}

export const deleteProductImageSchema = {
    [Segments.PARAMS]: {
        imageName: Joi.string().required(),
    }
}

export const details = {
    [Segments.PARAMS]: {
        productCode: Joi.string().required(),
    }
}

export const supplierDetail = {
    [Segments.PARAMS]: {
        supplierCode: Joi.string().trim().required().min(1),
    }
}

export const costRevision = {
    [Segments.BODY]: {
        supplier_code: Joi.string().required(),
        remarks: Joi.array().items(Joi.string().optional()).required(),
        initiate_date: Joi.date().required(),
        // file_name: Joi.string().required(),
        // unique_file_name: Joi.string().required(),
    }
}

export const costRevisionList = {
    [Segments.QUERY]: {
        isExporting: Joi.boolean().optional(),
        page: Joi.number().optional().min(0),
        size: Joi.number().optional().min(1),
        search: Joi.string().trim().optional(),
        sort: Joi.string().valid('id', 'supplier_code', 'initiate_date', 'file_name', 'unique_file_name', 'created_at').optional(),
        order: Joi.string().valid('ASC', 'DESC', 'asc', 'desc').optional(),
        supplierCodes: Joi.array().items(Joi.string().trim()).optional(),
        listType: Joi.string().valid('view', 'review').required(),
        costRevisionIds: Joi.array().items(Joi.number().min(1)).optional(),
        startDate: Joi.alternatives().conditional('endDate', {
            is: Joi.exist(),
            then: Joi.date().required(),
            otherwise: Joi.date().optional(),
        }),
        endDate: Joi.alternatives().conditional('startDate', {
            is: Joi.exist(),
            then: Joi.date().required(),
            otherwise: Joi.date().optional(),
        }),
    }
}

export const updateCostRevisionStatusSchema = {
    [Segments.BODY]: {
        costRevisionId: Joi.number().min(1).required(),
        status: Joi.string().valid('approved', 'rejected').required(),
        remarks: Joi.array().items(Joi.string().optional()).required(),
        approvalFileName: Joi.alternatives().conditional('status', {
            is: 'approved',
            then: Joi.string().required(),
            otherwise: Joi.string().optional(),
        }),
        approvalUniqueFileName: Joi.alternatives().conditional('status', {
            is: 'approved',
            then: Joi.string().required(),
            otherwise: Joi.string().optional(),
        }),
    }
}

export const storeAssortmentSchema = {
    [Segments.QUERY]: {
        isExporting: Joi.boolean().optional(),
        page: Joi.number().optional().min(0),
        size: Joi.number().optional().min(1),
        search: Joi.string().trim().optional(),
        sort: Joi.string().valid(
            'product_code',
            'product_full_desc',
            'store_code',
            'store_name',
            'supplier_code',
            'supplier_name',
            'product_status',
            'selling_cost_uom',
            'buying_cost_uom',
            'buying_uom',
            'selling_uom',
            'barcode',
            'orderable_flag'
        ).optional(),
        order: Joi.string().valid('ASC', 'DESC', 'asc', 'desc').optional(),
        storeCodes: Joi.array().items(Joi.number().min(1)).optional(),
        orderableFlag: Joi.number().min(0).max(1).optional(),
        supplierCodes: Joi.array().items(Joi.number().min(1)).optional(),
        productCodes: Joi.array().items(Joi.number().min(1)).optional(),
        productStatus: Joi.string().valid('Active', 'Inactive').optional(),
    },
};

export default {
    [Segments.PARAMS]: {
        id: Joi.number().min(1).required(),
    },
};