import { Joi, Segments } from "celebrate";
import config from '../../../../config/global.constants';
const { PERMISSION_TYPES } = config;
export default {
    filesLists: {
        [Segments.PARAMS]: {
            folderId: Joi.number().min(1).required(),
        },
    },
    folderBody: {
        [Segments.BODY]: {
            id: Joi.number().min(1).optional(),
            name: Joi.string().max(255).required(),
            parentId: Joi.number().min(1).optional().allow(null),
        },
    },
    fileBody: {
        [Segments.BODY]: {
            id: Joi.number().min(1).optional(),
            folderId: Joi.number().min(1).required(),
            // name: Joi.string().max(255).required(),
            // type: Joi.string().max(255).required(),
            // size: Joi.number().min(0).required(),
        },
    },
    deleteFile: {
        [Segments.PARAMS]: {
            id: Joi.number().min(1).optional()
        },
    },
    deleteFolder: {
        [Segments.PARAMS]: {
            id: Joi.number().min(1).optional()
        },
    },
    deleteFiles: {
        [Segments.BODY]: {
            ids: Joi.array().items(Joi.number().min(1)).required()
        },
    },
    addFilePermission: {
        [Segments.BODY]: {
            // id: Joi.number().min(1).optional().allow('', null),
            // folderId: Joi.number().min(1).required(),
            // fileId: Joi.number().min(1).required(),
            // permissionType: Joi.string().valid('view', 'view_download', 'edit').required(),
            // userIds: Joi.array().items(Joi.number().min(1)).required(),
            // message: Joi.string().optional().allow(null, ''),
            fileId: Joi.number().min(1).required(),
            users: Joi.array()
                .items(
                    Joi.object({
                        id: Joi.number().min(1).required(),
                        permissionType: Joi.string().valid(...Object.values(PERMISSION_TYPES)).required(),
                    })
                )
                .required(),
            message: Joi.string().optional().allow(null, ''),
        },
    },
    addFolderPermission: {
        [Segments.BODY]: {
            folderId: Joi.number().min(1).required(),
            users: Joi.array()
                .items(
                    Joi.object({
                        id: Joi.number().min(1).required(),
                        permissionType: Joi.string().valid(...Object.values(PERMISSION_TYPES)).required(),
                    })
                )
                .required(),
            message: Joi.string().optional().allow(null, ''),
        },
    },
    commonIdParamValidation: {
        [Segments.PARAMS]: {
            id: Joi.number().min(1).required(),
        },
    },
    fileIdsValidation: {
        [Segments.PARAMS]: {
            fileIds: Joi.string().pattern(/^\d+(,\d+)*$/).required().messages({
                'string.pattern.base': 'fileIds must be a comma-separated list of numbers'
            }),
        },
    },
    folderPermissionUsers: {
        [Segments.PARAMS]: {
            folderId: Joi.number().min(1).required(),
        },
    }
};
