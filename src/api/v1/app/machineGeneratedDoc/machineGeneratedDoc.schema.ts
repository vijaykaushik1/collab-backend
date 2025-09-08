import { Segments } from "celebrate";
import Joi from "joi";

export const documentDetailValidation = {
  [Segments.BODY]: {
    ids: Joi.array().items(Joi.number().min(1)).required(),
  }
}


export const documentLineDetailValidation = {
  [Segments.BODY]: {
    debit_memo_nums: Joi.array().items(Joi.string()).required(),
  }
}


export const getDeductionAtHeaderLevelSchema = {
  [Segments.QUERY]: {
    isExporting: Joi.boolean().optional(),
    page: Joi.number().optional().min(0),
    size: Joi.number().optional().min(1),
    search: Joi.string().trim().optional(),
    ids: Joi.array().items(Joi.number().min(1)).optional(),
    listType: Joi.string().valid('Advances', 'Others', 'Rebate', 'Demo Power', 'Suppliers Penalty').optional(),
    sort: Joi.string().valid(
      'vendor_code', 'vendor_name', 'store_code', 'store_description', 'internal_id', 'debit_memo_number', 'date_applied', 'bill_number', 'created_date', 'vat', 'wtax', 'net_amount', 'amount_to_be_deducted', 'amount_remaining', 'deduction_type', 'vendor_bill_number', 'amount_deducted', 'vat_ex_amount'
    ).optional(),
    order: Joi.string().valid('ASC', 'DESC', 'asc', 'desc').optional(),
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


export const getDeductionAtLineLevelSchema = {
  [Segments.QUERY]: {
    isExporting: Joi.boolean().optional(),
    page: Joi.number().optional().min(0),
    size: Joi.number().optional().min(1),
    search: Joi.string().trim().optional(),
    ids: Joi.array().items(Joi.string()).optional(),
    listType: Joi.string().valid('RTV', 'RCR').optional(),
    sort: Joi.string().valid(
      'debit_memo_no',
      'vendor_code',
      'vendor_name',
      'store_code',
      'store_description',
      'bill_number',
      'created_date',
      'date_applied',
      'quantity',
      'vat_ex_amount',
      'vat',
      'wtax',
      'net_amount',
      'amount_to_be_deducted',
      'amount_deducted',
      'amount_remaining',
      'deduction_type',
      'vendor_bill_number'
    ).optional(),
    order: Joi.string().valid('ASC', 'DESC', 'asc', 'desc').optional(),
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