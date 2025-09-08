import { Segments } from "celebrate";
import Joi from "joi";
export default {
    id: {
        [Segments.PARAMS]: {
            id: Joi.number().min(1).required(),
        },
    },
    soListing: {
        [Segments.QUERY]: {
            page: Joi.number().integer().min(0).optional(),
            size: Joi.number().integer().min(1).optional(),
            search: Joi.string().allow(null, '').optional(),
            sort: Joi.string().valid(
                'id',
                'created_at',
                'supplier_code',
                'store_code',
                'store_description',
                'supplier_company_name',
                'status'
            ).optional(),
            order: Joi.string().valid('ASC', 'DESC', 'asc', 'desc').optional(),
            store_codes: Joi.array().items(Joi.string()).optional(),
            supplier_codes: Joi.array().items(Joi.string()).optional(),
            suggestion_ids: Joi.array().items(Joi.string()).optional(),
            start_date: Joi.alternatives().conditional('end_date', {
                is: Joi.exist(),
                then: Joi.date().required(),
                otherwise: Joi.date().optional()
            }),
            end_date: Joi.alternatives().conditional('start_date', {
                is: Joi.exist(),
                then: Joi.date().required(),
                otherwise: Joi.date().optional()
            }),
            list_type: Joi.string().valid('pending', 'approved', 'rejected', 'review').optional(),
        }
    },
    soExport: {
        [Segments.QUERY]: {
            isHeaderOnly: Joi.boolean().optional(),
            search: Joi.string().allow(null, '').optional(),
            sort: Joi.string().valid(
                'id',
                'created_at',
                'supplier_code',
                'store_code',
                'store_description',
                'supplier_company_name',
                'status'
            ).optional(),
            order: Joi.string().valid('ASC', 'DESC', 'asc', 'desc').optional(),
            store_codes: Joi.array().items(Joi.string()).optional(),
            supplier_codes: Joi.array().items(Joi.string()).optional(),
            suggestion_ids: Joi.array().items(Joi.string()).optional(),
            start_date: Joi.alternatives().conditional('end_date', {
                is: Joi.exist(),
                then: Joi.date().required(),
                otherwise: Joi.date().optional()
            }),
            end_date: Joi.alternatives().conditional('start_date', {
                is: Joi.exist(),
                then: Joi.date().required(),
                otherwise: Joi.date().optional()
            }),
            list_type: Joi.string().valid('pending', 'approved', 'rejected', 'review').optional(),
        }
    },
    submitOrderSuggestions: {
        [Segments.BODY]: Joi.object({
            remarks: Joi.array().items(Joi.string().optional()).required(),
            data: Joi.array().items(
                Joi.object({
                    vendor_code: Joi.number().required(),
                    store_code: Joi.number().required(),
                    product_code: Joi.number().required(),
                    qty: Joi.number().required().greater(0),
                    upc: Joi.string().required(),
                })
            ).required() // Ensures that 'data' is a required field
        })
    },
    changeStatusValidation: {
        [Segments.BODY]: Joi.object({
            id: Joi.number().min(1).required(),
            status: Joi.string().valid('pending', 'approved', 'rejected').required(),
            remarks: Joi.array().items(Joi.string().optional()).required(),
        })
    },
    createTemplate: {
        [Segments.BODY]: Joi.object({
            supplierCode: Joi.number().min(1).required(),
            storeCodes: Joi.array().items(Joi.number().min(1)).required(),
            productCodes: Joi.array().items(Joi.number().min(1)).optional(),
            isSelectedAll: Joi.boolean().required(),
            search: Joi.string().optional(),
            sort: Joi.string().valid('product_code', 'product_short_desc', 'product_full_desc', 'supplier_code', 'vendor_name', 'department', 'class', 'subclass', 'product_type', 'created_on', 'brand_code', 'weight', 'height', 'width', 'depth', 'buying_uom', 'selling_uom', 'barcode').optional(),
            order: Joi.string().valid('ASC', 'DESC', 'asc', 'desc').optional(),
        }).when(Joi.object({ isSelectedAll: Joi.boolean().valid(false).required() }), {
            then: Joi.object({
                productCodes: Joi.array().items(Joi.number().min(1)).required()
            })
        })
    }
}

