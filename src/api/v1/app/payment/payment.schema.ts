import { Joi, Segments } from "celebrate";

export const checkListFilter = {
    [Segments.QUERY]: {
        isExporting: Joi.boolean().optional(),
        page: Joi.number().optional().min(0),
        size: Joi.number().optional().min(1),
        search: Joi.string().trim().optional(),
        sort: Joi.string().valid(
            'check_no', 'name_on_print', 'store_description', 'po_number', 'invoice_number', 'received_amount', 'delivery_date', 'date_transmitted', 'date_released_to_supplier', 'payment_status', 'prg_company_name', 'collection_site', 'received_by', 'supplier_company_name', 'supplier_code', 'store_code', 'deduction', 'withholding_tax', 'paid_amount', 'date_received_from_hq_releasing', 'bill_credit_type', 'reference_number', 'net_deduction_amount_vat_ex', 'vat12_percent', 'deduction_withholding_tax', 'vendor_bill_number', 'bill_total_amount', 'purchase_price_variance_vat_in'
        ).optional(),
        order: Joi.string().valid('ASC', 'DESC', 'asc', 'desc').optional(),
        checkNumbers: Joi.array().items(Joi.string()).optional(),
        poNumbers: Joi.array().items(Joi.number().min(1)).optional(),
        supplierCodes: Joi.array().items(Joi.number().min(1)).optional(),
        storeCodes: Joi.array().items(Joi.number().min(1)).optional(),
        vendorBillNumbers: Joi.array().items(Joi.string()).optional(),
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

export const poListFilter = {
    [Segments.QUERY]: {
        isExporting: Joi.boolean().optional(),
        page: Joi.number().optional().min(0),
        size: Joi.number().optional().min(1),
        search: Joi.string().trim().optional(),
        sort: Joi.string().valid(
            'check_no', 'name_on_print', 'store_description', 'po_number', 'invoice_number', 'received_amount', 'delivery_date', 'date_transmitted', 'received_date', 'payment_status', 'prg_company_name', 'collection_site', 'received_by', 'supplier_company_name', 'supplier_code', 'store_code', 'deduction', 'withholding_tax', 'paid_amount', 'date_received_from_hq_releasing', 'bill_credit_type', 'reference_number', 'net_deduction_amount_vat_ex', 'vat12_percent', 'deduction_withholding_tax', 'vendor_bill_number', 'bill_total_amount', 'purchase_price_variance_vat_in'
        ).optional(),
        order: Joi.string().valid('ASC', 'DESC', 'asc', 'desc').optional(),
        checkNumbers: Joi.array().items(Joi.string()).optional(),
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


export const deductionDetailsFilter = {
    [Segments.QUERY]: {
        isExporting: Joi.boolean().optional(),
        page: Joi.number().optional().min(0),
        size: Joi.number().optional().min(1),
        search: Joi.string().trim().optional(),
        sort: Joi.string().valid(
            'check_no', 'received_amount', 'total_deduction', 'total_deduction_withholding_tax', 'paid_amount', 'paid_for_count', 'total_deduction_count', 'name_on_print', 'store_description', 'po_number', 'invoice_number', 'delivery_date', 'date_transmitted', 'date_released_to_supplier', 'payment_status', 'prg_company_name', 'collection_site', 'received_by', 'supplier_company_name', 'supplier_code', 'store_code', 'deduction', 'withholding_tax', 'date_received_from_hq_releasing', 'bill_credit_type', 'reference_number', 'net_deduction_amount_vat_ex', 'vat12_percent', 'deduction_withholding_tax', 'vendor_bill_number', 'bill_total_amount', 'purchase_price_variance_vat_in', 'is_redirectable'
        ).optional(),
        order: Joi.string().valid('ASC', 'DESC', 'asc', 'desc').optional(),
        checkNumbers: Joi.array().items(Joi.string()).optional(),
        poNumbers: Joi.array().items(Joi.number().min(1)).optional(),
        supplierCodes: Joi.array().items(Joi.number().min(1)).optional(),
        storeCodes: Joi.array().items(Joi.number().min(1)).optional(),
        vendorBillNumbers: Joi.array().items(Joi.string()).optional(),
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

export const deductionListFilter = {
    [Segments.QUERY]: {
        isExporting: Joi.boolean().optional(),
        page: Joi.number().optional().min(0),
        size: Joi.number().optional().min(1),
        search: Joi.string().trim().optional(),
        sort: Joi.string().valid(
            'check_no', 'name_on_print', 'store_description', 'po_number', 'invoice_number', 'received_amount', 'delivery_date', 'date_transmitted', 'date_released_to_supplier', 'payment_status', 'prg_company_name', 'collection_site', 'received_by', 'supplier_company_name', 'supplier_code', 'store_code', 'deduction', 'withholding_tax', 'paid_amount', 'date_received_from_hq_releasing', 'deduction_type', 'reference_number', 'net_deduction_amount_vat_ex', 'vat12_percent', 'deduction_withholding_tax', 'vendor_bill_number', 'bill_total_amount', 'purchase_price_variance_vat_in'
        ).optional(),
        order: Joi.string().valid('ASC', 'DESC', 'asc', 'desc').optional(),
        checkNumbers: Joi.array().items(Joi.string()).optional(),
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
