import { Joi, Segments } from "celebrate";
export default {
    id: {
        [Segments.PARAMS]: {
            id: Joi.number().min(1).required(),
        },
    },
    idSchema: {
        [Segments.PARAMS]: {
            id: Joi.number().min(1).required(),
        },
    }
};
