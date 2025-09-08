import { Joi, Segments } from "celebrate";

export const deliveredListValidation = {
    [Segments.QUERY]: {
        isExporting: Joi.boolean().optional(),
        page: Joi.number().optional().min(0),
        size: Joi.number().optional().min(1),
        search: Joi.string().trim().optional(),
        sort: Joi.string().valid(
            'vo_trans_no', 'po_trans_no', 'supplier_code', 'supplier_company_name',
            'store_code', 'store_description', 'po_number', 'po_creation_date',
            'gr_date', 'days_taken_to_deliver', 'po_qty', 'received_qty',
            'po_value', 'received_total_cost'
        ).optional(),
        order: Joi.string().valid('ASC', 'DESC', 'asc', 'desc').optional(),
        poNumbers: Joi.array().items(Joi.number().min(1)).optional(),
        grnIds: Joi.array().items(Joi.number().min(1)).optional(),
        supplierCodes: Joi.array().items(Joi.number().min(1)).optional(),
        storeCodes: Joi.array().items(Joi.number().min(1)).optional(),
        startDate: Joi.alternatives().conditional('endDate', {
            is: Joi.exist(),
            then: Joi.date().required(),
            otherwise: Joi.date().optional()
        }),
        endDate: Joi.alternatives().conditional('startDate', {
            is: Joi.exist(),
            then: Joi.date().required(),
            otherwise: Joi.date().optional()
        }),
        isHeaderOnly: Joi.boolean().optional(),
    },
};

export const DetailsListValidation = {
    [Segments.QUERY]: {
        isExporting: Joi.boolean().optional(),
        page: Joi.number().optional().min(0),
        size: Joi.number().optional().min(1),
        search: Joi.string().trim().optional(),
        sort: Joi.string().valid(
            'vo_trans_no', 'product_code', 'po_total_qty', 'gr_quantity',
            'po_total_cost', 'gr_total_cost'
        ).optional(),
        order: Joi.string().valid('ASC', 'DESC', 'asc', 'desc').optional(),
        grnIds: Joi.array().items(Joi.number().min(1)).optional(),
        poNumbers: Joi.array().items(Joi.number().min(1)).optional(),
        supplierCodes: Joi.array().items(Joi.number().min(1)).optional(),
        storeCodes: Joi.array().items(Joi.number().min(1)).optional(),
        startDate: Joi.alternatives().conditional('endDate', {
            is: Joi.exist(),
            then: Joi.date().required(),
            otherwise: Joi.date().optional()
        }),
        endDate: Joi.alternatives().conditional('startDate', {
            is: Joi.exist(),
            then: Joi.date().required(),
            otherwise: Joi.date().optional()
        }),
        isHeaderOnly: Joi.boolean().optional(),
    },
};

export const getPendingListValidation = {
    [Segments.QUERY]: {
        isExporting: Joi.boolean().optional(),
        page: Joi.number().optional().min(0),
        size: Joi.number().optional().min(1),
        search: Joi.string().trim().optional(),
        sort: Joi.string().valid(
            'po_number', 'po_date', 'supplier_code', 'supplier_company_name',
            'store_code', 'store_description', 'po_qty', 'po_value'
        ).optional(),
        order: Joi.string().valid('ASC', 'DESC', 'asc', 'desc').optional(),
        poNumbers: Joi.array().items(Joi.number().min(1)).optional(),      
        supplierCodes: Joi.array().items(Joi.number().min(1)).optional(),
        storeCodes: Joi.array().items(Joi.number().min(1)).optional(),
        startDate: Joi.alternatives().conditional('endDate', {
            is: Joi.exist(),
            then: Joi.date().required(),
            otherwise: Joi.date().optional()
        }),
        endDate: Joi.alternatives().conditional('startDate', {
            is: Joi.exist(),
            then: Joi.date().required(),
            otherwise: Joi.date().optional()
        }),
        isHeaderOnly: Joi.boolean().optional(),
    },
};

export default {
    id: {
        [Segments.PARAMS]: {
            id: Joi.number().min(1).required(),
        },
    }
};
