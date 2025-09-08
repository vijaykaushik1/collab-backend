import { Joi, Segments } from "celebrate";

export const addEditSupplierValidation = {
    [Segments.BODY]: {
        supplierCode: Joi.number().required(),
        primaryNotificationStatus: Joi.boolean().required(),
        supplierAddresses: Joi.array().items(Joi.object().keys({
            id: Joi.number().min(1).optional(),
            address_name: Joi.string().required().max(255),
            address_line1: Joi.string().required(),
            address_line2: Joi.string().optional().allow(''),
            address_line3: Joi.string().optional().allow(''),
            country: Joi.string().required().max(255),
            // state: Joi.string().required().max(255),
            city: Joi.string().required().max(255),
            zip: Joi.string().required().max(10),
            phone_country_code: Joi.string().required().max(255),
            phone_number: Joi.string().required().max(255),
            mobile_country_code: Joi.string().allow('').optional().max(255),
            mobile_number: Joi.string().allow('').optional().max(255),
            fax_country_code: Joi.string().optional().allow('').max(255),
            fax_number: Joi.string().optional().allow('').max(255),
        })).optional(),
        supplierContacts: Joi.array().items(Joi.object().keys({
            id: Joi.number().min(1).optional(),
            type_of_contact: Joi.string().required().max(255),
            contact_name: Joi.string().required().max(255),
            country_code: Joi.string().required().max(255),
            mobile_number: Joi.string().required().max(255),
            email: Joi.string().email().required().max(255),
            notification_status: Joi.number().valid(0, 1).required(), // 0 = No, 1 = Yes    
        })).optional(),
        supplierDocuments: Joi.array().items(Joi.object().keys({
            id: Joi.number().min(1).optional(),
            document_name: Joi.string().required().max(255),
            expiry_date: Joi.date().required(),
            date_of_upload: Joi.date().required(),
            file_name: Joi.string().required().max(255),
            unique_document_name: Joi.string().required().max(255),
        })).optional(),
    }
}

export const supplierListFilter = {
    [Segments.QUERY]: {
        isExporting: Joi.boolean().optional(),
        page: Joi.number().optional().min(0),
        size: Joi.number().optional().min(1),
        search: Joi.string().trim().optional(),
        sort: Joi.string().valid('id', 'supplier_code', 'supplier_company_name', 'buyer_code', 'buyer_name', 'address', 'supplier_email', 'status', 'supplier_type', 'created_at').optional(),
        order: Joi.string().valid('ASC', 'DESC', 'asc', 'desc').optional(),
        supplierCodes: Joi.array().items(Joi.number().min(1)).optional(),
        supplierStatus: Joi.string().valid('Active', 'Inactive').optional(),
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

export const supplierDetail = {
    [Segments.PARAMS]: {
        supplierCode: Joi.string().trim().required(),
    }
}

export const documentDetailValidation = {
    [Segments.PARAMS]: {
        fileName: Joi.string().required().max(200),
    }
}

export default {
    id: {
        [Segments.PARAMS]: {
            id: Joi.number().min(1).required(),
        },
    }
};
