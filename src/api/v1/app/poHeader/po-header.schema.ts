import { Joi, Segments } from "celebrate";
export const createNewOrderSchema = {
    [Segments.BODY]: {
        poNumbers: Joi.array().items(Joi.number().required()).required(),
    },
};
export const createReviewSchema = {
    [Segments.BODY]: {
        poNumber: Joi.string().required(),
        ratingId: Joi.number().required(),
        comment: Joi.string().allow("", null).trim().optional(),
    },
};
export const poNumberSchema = {
    [Segments.PARAMS]: {
        poNumber: Joi.string().required(),
    },
};
export const idParamSchema = {
    [Segments.PARAMS]: {
        id: Joi.number().required().required(),
    },
};

export const poFilter = {
    [Segments.QUERY]: {
        list_type: Joi.string().valid('new', 'confirm', 'cancelled').required(),
        page: Joi.number().optional().min(0),
        size: Joi.number().optional().min(1),
        search: Joi.string().trim().optional(),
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
        scheduledList: Joi.boolean().optional(),
        sort: Joi.string().valid('p_num', 'created_on', 'elapse_time_supplier', 'expect_on', 'po_status', 'code', 'desc', 'total_qty', 'total_cost', 'poStatus', 'acknowledge_status', 'release_date', 'supplier_code', 'supplier_company_name', 'po_cancel_date', 'delivery_status', 'invoice_status', 'asn_status', 'grn_status', 'payment_status', 'buyer_name').optional(),
        order: Joi.string().valid('ASC', 'DESC', 'asc', 'desc').optional(),
    },
};