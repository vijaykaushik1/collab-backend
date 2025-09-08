import { Joi, Segments } from 'celebrate';
export const registerUserSchema = {
  [Segments.BODY]: Joi.object({
    id: Joi.number().optional(),
    email: Joi.string().email().required().max(265),
    // password: Joi.when('id', {
    //   is: Joi.exist(),
    //   then: Joi.forbidden(),
    //   otherwise: Joi.string().min(8).max(30).required().pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#\\$%\\^&\\*])')).messages({
    //     'string.pattern.base': 'Password must contain at least one uppercase letter, one lowercase letter, one number, one special character, and be between 8 to 30 characters long.'
    //   })
    // }),
    firstName: Joi.string().required().max(265),
    middleName: Joi.string().optional().max(265).allow(null, ''),
    lastName: Joi.string().required().max(265),
    username: Joi.string()
      .min(5)
      .max(265)
      .required()
      .pattern(/^(?!.*__)(?!.*_$)(?!^_)(?!.*?_$)[a-zA-Z][a-zA-Z0-9_]*$/)
      .messages({
        'string.pattern.base': 'Username must be 5-265 characters long, start with a letter, contain only alphanumeric characters and underscores, and must not start or end with an underscore or contain consecutive underscores.',
      }),
    countryCode: Joi.string().optional().max(10).allow(''),
    mobileNumber: Joi.string().optional().max(30).allow(''),
    userEmails: Joi.string()
      .optional()
      .max(1000)
      .allow('')
      .custom((value, helpers) => {
        if (!value) return value;
        const emails = value.split(',').map((e: any) => e.trim()).filter(Boolean);
        if (emails.length > 20) {
          return helpers.message({ custom: 'A maximum of 20 emails are allowed.' });
        }
        const invalid = emails.filter((email: any) => !Joi.string().email().validate(email).error === false);
        if (invalid.length > 0) {
          return helpers.message({ custom: `Invalid email(s): ${invalid.join(', ')}` });
        }
        return value;
      }),
    active: Joi.boolean().optional(),
    role: Joi.number().required().min(0),
    unlockUser: Joi.boolean().optional(),
    storeCodes: Joi.array().items(Joi.string()).optional(),
    departmentCodes: Joi.array().items(Joi.string()).optional(),
    supplierCodes: Joi.array().items(Joi.string()).optional(),
    buyerCodes: Joi.array().items(Joi.string()).optional(),
  }).custom((value, helpers) => {
    if (![1, 6].includes(value.role)) {
      if (
        !value.storeCodes?.length &&
        !value.departmentCodes?.length &&
        !value.supplierCodes?.length &&
        !value.buyerCodes?.length
      ) {
        return helpers.message({ custom: 'At least one of storeCodes, departmentCodes, supplierCodes, or buyerCodes must be provided when role is not 1 (Admin) or 6 (Sub Admin).' });
      }
    }
    return value;
  })
}

export const idParamSchema = {
  [Segments.PARAMS]: {
    id: Joi.number().required()
  }
}

export const userListFilter = {
  [Segments.QUERY]: {
    isExporting: Joi.boolean().optional(),
    page: Joi.number().optional().min(0),
    size: Joi.number().optional().min(1),
    search: Joi.string().trim().optional(),
    sort: Joi.string().valid('id', 'first_name', 'middle_name', 'last_name', 'username', 'email', 'phone', 'role', 'status', 'lock_status', 'created_at', 'updated_at').optional(),
    order: Joi.string().valid('ASC', 'DESC', 'asc', 'desc').optional(),
    status: Joi.string().valid('Active', 'Inactive').optional(),
    userIds: Joi.array().items(Joi.string()).optional(),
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

export const checkUniqueUsernameSchema = {
  [Segments.BODY]: {
    username: Joi.string().required(),
    userId: Joi.number().optional()
  }
}


export const interfaceListValidation = {
  [Segments.QUERY]: {
    isExporting: Joi.boolean().optional(),
    ids: Joi.array().items(Joi.number()).optional(),
    page: Joi.number().optional().min(0),
    size: Joi.number().optional().min(1),
    search: Joi.string().trim().optional(),
    jobName: Joi.array().items(Joi.string()).optional(),
    sort: Joi.string().valid(
      'id', 'file_name', 'job_name',
      'interface_type', 'file_processing_date_time', 'file_completion_date_time',
      'no_of_rows_read', 'no_of_rows_processed', 'no_of_rows_rejected',
      'compared_file_name', 'is_file_identical', 'created_at'
    ).optional(),
    order: Joi.string().valid('ASC', 'DESC', 'asc', 'desc').optional(),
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

export const logsListValidation = {
  [Segments.QUERY]: {
    date: Joi.date().required(),
  },
};

export const logFileStreamValidation = {
  [Segments.PARAMS]: {
    filename: Joi.string().required()
  }
}