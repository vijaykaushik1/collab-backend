import { Joi, Segments } from 'celebrate';
export default {
  register: {
    [Segments.BODY]: {
      email: Joi.string().email().required(),
      password: Joi.string().min(5).max(20).required(),
      firstName: Joi.string().required(),
      middleName: Joi.string(),
      lastName: Joi.string().required(),
      active: Joi.boolean(),
      role: Joi.string()
    },
  },
  login: {
    [Segments.BODY]: {
      username: Joi.string().required().min(5).max(265),
      password: Joi.string().required(),
    },
  },
  update: {
    body: {},
  },
  forgotPassword: {
    [Segments.BODY]: {
      username: Joi.string().max(265).required(),
    },
  },
  resetPassword: {
    [Segments.BODY]: {
      token: Joi.string().required(),
      password: Joi.string().min(8).max(30).required().pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#\\$%\\^&\\*])')).messages({
        'string.pattern.base': 'Password must contain at least one uppercase letter, one lowercase letter, one number, one special character, and be between 8 to 30 characters long.'
      }),
    },
  },
};
