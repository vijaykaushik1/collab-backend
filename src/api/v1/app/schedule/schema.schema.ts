import { Joi, Segments } from "celebrate";
import config from './../../../../config/global.constants';
const { SCHEDULE_DELIVERY_TO } = config;
const schedule_type = ["FULL", "PARTIAL"];
export default {
  create: {
    [Segments.BODY]: {
      poNum: Joi.string().required(),
      scheduleType: Joi.string()
        .valid(...schedule_type)
        .required(),
      deliveryDate: Joi.date().required(),
      scheduleDetails: Joi.array().required(),
      remark: Joi.string(),
    },
  },

  getScheduleLists: {
    [Segments.PARAMS]: {
      poNum: Joi.string().required(),
    },
  },

  pohScheduleList: {
    [Segments.QUERY]: {
      isExporting: Joi.boolean().optional(),
      page: Joi.number().optional(),
      size: Joi.number().optional(),
      list_type: Joi.string().valid("pending", "review", "invoiced", "asn").optional(),
      search: Joi.string().allow(null, '').optional(),
      sort: Joi.string().valid(
        'id',
        'po_number',
        'delivery_date',
        'supplier_code',
        'store_code',
        'store_description',
        'created_at',
        'store_address1',
        'store_address2',
        'store_address3',
        'store_address4',
        'store_city',
        'store_zip',
        'store_state',
        'store_country',
        'supplier_company_name',
        'delivery_task_status',
        'po_cancel_date',
        'schedule_id',
        'no_of_boxes',
        'delivery_to',
        'cbm',
        'truck_type',
        'number_of_trucks',
        'elapse_time_supplier',
        'elapse_time_store',
        'propose_delivery_date'
      ).optional(),
      order: Joi.string().valid('ASC', 'DESC').optional(),
      storeCodes: Joi.array().items(Joi.string()).optional(),
      supplierCodes: Joi.array().items(Joi.string()).optional(),
      poNumbers: Joi.array().items(Joi.string()).optional(),
      scheduleIds: Joi.array().items(Joi.string()).optional(),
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
    },
  },

  resubmitDeliveryScheduleSchema: {
    [Segments.BODY]: {
      data: Joi.array().items(
        Joi.object({
          scheduleId: Joi.number().required(),
          propose_delivery_date: Joi.date().required(),
          remarks: Joi.string().optional(),
        })
      ).required(),
    }
  },

  createDelivery: {
    [Segments.BODY]: Joi.array().items(
      Joi.object({
        po_number: Joi.number().integer().required(),
        propose_delivery_date: Joi.date().required(),
        delivery_to: Joi.string().valid(...Object.values(SCHEDULE_DELIVERY_TO)).required(),
        no_of_boxes: Joi.number().required(),
        cbm: Joi.number().required(),
        truck_type: Joi.string().required(),
        number_of_trucks: Joi.number().required(),
        remarks: Joi.array().items(Joi.string().trim().optional()).required(),
      })
    ).required().min(1),
  },

  updateSchedule: {
    [Segments.BODY]: {
      scheduleId: Joi.number().required(),
      proDelDate: Joi.date().optional(),
      newProDelDate: Joi.date().optional(),
      deliveryTo: Joi.string().valid(...Object.values(SCHEDULE_DELIVERY_TO)).optional(),
      status: Joi.string().valid('approved', 'resubmitted', 'pending').required(),
      noOfBoxes: Joi.number().optional(),
      cbm: Joi.number().optional(),
      truckType: Joi.string().optional(),
      numberOfTrucks: Joi.number().optional(),
      storeRemarks: Joi.when('status', {
        is: 'resubmitted',
        then: Joi.array().items(Joi.string().trim()).required().min(1),
        otherwise: Joi.array().items(Joi.string().trim().optional()).optional(),
      }),
    },
  },

  reScheduleDelivery: {
    [Segments.BODY]: {
      schedules: Joi.array().items(
        Joi.object({
          scheduleId: Joi.number().min(1).required(),
          newProDelDate: Joi.date().required(),
          deliveryTo: Joi.string().valid(...Object.values(SCHEDULE_DELIVERY_TO)).optional(),
          remarks: Joi.array().items(Joi.string().trim().optional()).required(),
        })
      ).required()
    }
  }
};
