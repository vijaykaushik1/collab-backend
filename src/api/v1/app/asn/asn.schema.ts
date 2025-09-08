import { Joi, Segments } from "celebrate";
export const getAsnListSchema = {
  [Segments.QUERY]: {
    isExporting: Joi.boolean().optional(),
    page: Joi.number().integer().min(0).optional(),
    size: Joi.number().integer().min(1).optional(),
    search: Joi.string().allow(null, '').optional(),
    sort: Joi.string().valid(
      'asn_no',
      'po_number',
      'po_date',
      'store_code',
      'supplier_code',
      'po_expected_delivery_date',
      'confirm_delivery_date',
      'release_date',
      'po_net_value',
      'po_total_qty',
      'store_description',
      'supplier_company_name',
      'delivery_schedule_id',
      'invoice_id',
      'invoice_uploaded_date',
      'remarks',
      'vehicle_number',
      'contact_person_name',
      'contact_number',
      'backup_number',      
    ).optional(),
    order: Joi.string().valid('ASC', 'DESC', 'asc', 'desc').optional(),
    poNumbers: Joi.array().items(Joi.string()).optional(),
    scheduleIds: Joi.array().items(Joi.string()).optional(),
    asnIds: Joi.array().items(Joi.string()).optional(),
    storeCodes: Joi.array().items(Joi.string()).optional(),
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
    })
  }
};

export default {
  createAsn: {
    [Segments.BODY]: Joi.object({
      vehicleNumber: Joi.string().required(),
      contactPersonName: Joi.string().required(),
      contactNumber: Joi.string().required(),
      backupNumber: Joi.string().optional().allow('', null),
      remarks: Joi.string().trim().required(),
      pohScheduleIds: Joi.array().items(Joi.number().min(1)).required().min(1),
      // noOfCartons: Joi.number().required(),
      // cbm: Joi.number().required(),
    }),
  },
  asnDetails: {
    [Segments.PARAMS]: {
      schId: Joi.string().required(),
    },
  },
  pohasnHedingLists: {
    [Segments.QUERY]: {
      page: Joi.number().optional(),
      limit: Joi.number().optional(),
    },
  },
  confirmAsn: {
    [Segments.BODY]: Joi.object({
      asnDeliveryIds: Joi.array().items(Joi.number().required()).required(),
      // status: Joi.string().valid('approved', 'rejected', 'resubmitted').required(),
    }),
  }
};
