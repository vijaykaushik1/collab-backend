import { Segments } from "celebrate";
import Joi from "joi";
export default {
  createInvoiceSchema: {
    [Segments.BODY]: Joi.object({
      invoices: Joi.array()
        .items(
          Joi.object({
            pohScheduleId: Joi.number().required().min(1).label('POH Schedule ID').messages({
              'number.base': 'POH Schedule ID must be a valid number',
              'any.required': 'POH Schedule ID is required',
              'number.min': 'POH Schedule ID must be greater than 0',
            }),
            documents: Joi.array().items(
              Joi.object({
                documentName: Joi.string().required().label('Document Name').messages({
                  'string.empty': 'Document Name is required',
                  'any.required': 'Document Name is required',
                }),
                uniqueDocumentName: Joi.string().required().label('Unique Document Name').messages({
                  'string.empty': 'Unique Document Name is required',
                  'any.required': 'Unique Document Name is required',
                }),
              })
            ).required().min(1).messages({
              'any.required': 'Documents are required',
              'array.min': 'At least one document is required',
            }),
            // documentName: Joi.string()
            //   .required()
            //   .label('Document Name')
            //   .messages({
            //     'string.empty': 'Document Name is required',
            //     'any.required': 'Document Name is required',
            //   }),

            // uniqueDocumentName: Joi.string()
            //   .required()
            //   .label('Unique Document Name')
            //   .messages({
            //     'string.empty': 'Unique Document Name is required',
            //     'any.required': 'Unique Document Name is required',
            //   }),

            remarks: Joi.array().items(Joi.string().trim().optional()).optional().label('Remarks').messages({
              'array.base': 'Remarks should be an array of strings',
            }),
          })
        )
        .required()
        .label('Invoices')
        .messages({
          'array.base': 'Invoices should be an array',
          'array.empty': 'Invoices cannot be empty',
          'any.required': 'Invoices are required',
        }),
    }),
  },
  getInvoiceDetailsSchema: {
    [Segments.PARAMS]: Joi.object({
      poNumber: Joi.string().required(),
    }),
  },
  approveInvoicesSchema: {
    [Segments.BODY]: Joi.object({
      // status: Joi.string().valid('approved', 'rejected', 'resubmitted', 'pending').required(),
      invoiceIds: Joi.array()
        .items(Joi.number().required().min(1))
        .required()
        .label('Invoice IDs')
        .messages({
          'array.base': 'Invoice IDs should be an array',
          'array.empty': 'Invoice IDs cannot be empty',
          'any.required': 'Invoice IDs are required',
          'number.base': 'Each Invoice ID must be a valid number',
          'number.min': 'Each Invoice ID must be greater than 0',
        }),
    }),
  },
};

export const invoiceListValidation = {
  [Segments.QUERY]: {
    isExporting: Joi.boolean().optional(),
    page: Joi.number().integer().min(0).optional(),
    size: Joi.number().integer().min(1).optional(),
    search: Joi.string().allow(null, '').optional(),
    sort: Joi.string().valid(
      'id',
      'po_number',
      'poh_schedule_id',
      'supplier_code',
      'store_code',
      'store_description',
      'supplier_company_name',
      'total_files',
      'remarks',
      'created_at'
    ).optional(),
    order: Joi.string().valid('ASC', 'DESC', 'asc', 'desc').optional(),
    poNumbers: Joi.array().items(Joi.string()).optional(),
    scheduleIds: Joi.array().items(Joi.string()).optional(),
    storeCodes: Joi.array().items(Joi.string()).optional(),
    supplierCodes: Joi.array().items(Joi.string()).optional(),
    invoiceIds: Joi.array().items(Joi.string()).optional(),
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
  }
}

export const documentDetailValidation = {
  [Segments.PARAMS]: {
    fileName: Joi.string().required().max(200),
  }
}

export const getAllFilesListOfInvoiceValidation = {
  [Segments.PARAMS]: {
    invoiceId: Joi.string().required().max(200),
  }
}

export const downloadAllInvoiceDocumentsValidation = {
  [Segments.PARAMS]: {
    invoiceId: Joi.number().required().min(1),
  }
}