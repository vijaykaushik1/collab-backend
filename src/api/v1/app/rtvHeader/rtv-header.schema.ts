import { Joi, Segments } from "celebrate";

export const rtvFilter = {
    [Segments.QUERY]: {
        pageId: Joi.number().min(1).required().allow(1, 2, 3, -1, -2), // 1-A-Allocated, 2-S-Shipped, 3-W-WIP, -1 - Today's Pickups, -2 - Past Pickups,
        page: Joi.number().optional().min(0),
        size: Joi.number().optional().min(1),
        searchQuery: Joi.string().trim().optional().allow(null, ''),
        sortField: Joi.string().valid('rtv_number', 'store_code', 'return_store_description', 'rtv_date', 'shipping_by_date', 'shipment_date', 'return_reason', 'rtv_instruction').optional().allow('', null),
        sortOrder: Joi.string().valid('ASC', 'DESC', 'asc', 'desc').optional(),
        rtvNumbers: Joi.array().items(Joi.number().min(1)).optional(),
        vendorCodes: Joi.array().items(Joi.number().min(1)).optional(),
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
        filters: Joi.string().default('{}'), // Defaults to an empty object if omitted
    },
};

export const downloadList = {
    [Segments.QUERY]: {
        is_exporting_all: Joi.boolean().required(),
        rtvStatus: Joi.alternatives().conditional('is_exporting_all', {
            is: true,
            then: Joi.number().min(1).required().allow(1, 2, 3, -1, -2),
            otherwise: Joi.number().min(1).optional().allow(1, 2, 3, -1, -2)
        }), // 1-A-approved, 2-S-Shipped, 3-W-WIP, -1 - Today's Pickups, -2 - Past Pickups,
        is_header_only: Joi.boolean().optional(),
        search: Joi.string().trim().optional(),
        rtvNumbers: Joi.alternatives().conditional('is_exporting_all', {
            is: false,
            then: Joi.array().items(Joi.number().min(1)).optional().min(1),
            otherwise: Joi.array().items(Joi.number().min(1)).optional()
        }),
        vendorCodes: Joi.array().items(Joi.number().min(1)).optional(),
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
    },
};
