import { Joi, Segments } from "celebrate";
export default {
    configLists: {
        [Segments.QUERY]: {
            page: Joi.number().optional(),
            size: Joi.number().optional(),
        },
    },
    createConfig: {
        [Segments.BODY]: Joi.object({
            vehicleNumber: Joi.string().required(),
            contactNumber: Joi.string().required(),
            backupNumber: Joi.string().required(),
            pohScheduleId: Joi.number().required(),
            remarks: Joi.string(),
        }),
    },
};