import { Joi, Segments } from "celebrate";
import config from '../../../../config/global.constants';
const { EWT_STATUS } = config;
export const ewtListSchema = {
    [Segments.QUERY]: {
        isExporting: Joi.boolean().optional(),
        page: Joi.number().optional(),
        size: Joi.number().optional(),
        search: Joi.string().optional(),
        status: Joi.string().valid(...Object.values(EWT_STATUS)).optional(),
        ids: Joi.array().items(Joi.number().min(1)).optional(),
        vendorBillNumbers: Joi.array().items(Joi.string()).optional(),
        sort: Joi.string().valid(
            'id',
            'logid',
            'venbill',
            'supplier_name',
            'parsed_status',
            'date_created',
            'posting_period',
            'supplier_code',
            'filename',
            'file_availability',
            'is_downloaded',
            'status_id',
            'status',
            'date_updated',
            'created_by',
            'parsed_added_date',
            'parsed_log_date',
            'load_date',
            'po_number',
            'created_at',
            'updated_at'
        ).optional(),
        listType: Joi.string().valid('AVAILABLE', 'DOWNLOADED', 'IN_PROGRESS').required(), // 'AVAILABLE'-(File Available-Y,Downloaded-N),'DOWNLOADED'-(File Available-Y,Downloaded-Y),'IN_PROGRESS'-(File Available-N,Downloaded-N)
        order: Joi.string().valid('ASC', 'DESC', 'asc', 'desc').optional(),
        supplierCodes: Joi.array().items(Joi.string()).optional(),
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
}

export const downloadDocSchema = {
    [Segments.PARAMS]: {
        ewtId: Joi.number().min(1).required()
    }
}

export const downloadMultiDocSchema = {
    [Segments.BODY]: {
        ids: Joi.array().items(Joi.number().min(1)).required(),
    }
}

export default {
    id: {
        [Segments.PARAMS]: {
            id: Joi.number().min(1).required(),
        },
    },
};
