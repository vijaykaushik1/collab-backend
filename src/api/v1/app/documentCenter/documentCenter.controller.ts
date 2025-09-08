import helperQuery from '../../../../utils/HelperQuery';
import httpStatusCodes from "http-status-codes";
import apiResponse from "../../../../utils/apiResponse";
import {
    folderListingService, filesListingService, addEditFolderService, addEditFilesService, getFolder, getFile, deleteFolderService, deleteFileService, deleteFilesService, findMissingFileIds, findMissingUserIds, addEditFileUsersPermissionService, addEditFolderUsersPermissionService,  uploadDocumentFile, getFileContentService, getFolderPermissionInfo,
    checkFolderPermission, checkFilePermission, removeFolderPermissionAccess, removeFilePermissionAccess, viewFolderPermissionService, viewFilePermissionService, getFiles, sendFileContentService, editFileName,
    getFilePermissionInfo, getUsers, readFolder, getFolderHierarchyService, checkAlreadyExistFolder, checkAlreadyExistFile, removeAllUsersPermission
} from "./documentCenter.service";

import { removeUploadedFile } from '../../../../utils/apiUtils';
import config from '../../../../config/global.constants';
const { DOCUMENT_CENTER_UPLOAD_FILE_LIMIT, PERMISSION_TYPES } = config;

import db from '../../../../db/index';
import AdmZip from "adm-zip";

export const folderListing = async (
    req: Express.Request | any,
    res: Express.Response | any
) => {
    try {
        req.query.userId = req.currentUser.id;
        const role = await helperQuery.getUserRole(db, req.currentUser.id);
        const folders = await folderListingService(Object.keys(req.query).length ? req.query : {}, (role?.[0]?.role === 'admin') ? null : req.currentUser.id);
        folders.forEach((folder: any) => {
            folder.children = folder.children || [];
        });
        const folderIds = folders.map((folder: any) => folder.id);
        const subFolders = await getFolderHierarchyService(folderIds);
        subFolders.forEach((subFolder: any) => {
            const parent = folders.find((folder: any) => folder.id === subFolder.parent_id);
            if (parent) {
                parent.children.push(subFolder);
            }
        });
        let data = folders;
        if (folders.length === 0) {
            return apiResponse.result(res, [], httpStatusCodes.OK);
        }
        const files = await filesListingService(
            {
                folderId: data[0]?.id,
                ...(req.query.search && { search: req.query.search }),
                userId: req.currentUser.id,
            },
            (role?.[0]?.role === 'admin') ? null : req.currentUser.id
        );
        data[0].folder_files = files.map(file => file.get({ plain: true }));
        apiResponse.result(res, data, httpStatusCodes.OK);
        if (data[0]?.id) {
            await readFolder({ folderId: data[0].id, userId: req.currentUser.id });
        }
    } catch (error) {
        return apiResponse.error(res, 400, error || "invalid files listing");
    }
};

export const filesListing = async (
    req: Express.Request | any,
    res: Express.Response | any
) => {
    try {
        const userId = req.currentUser.id;
        const role = await helperQuery.getUserRole(db, userId);
        apiResponse.result(res, await filesListingService({ folderId: req.params.folderId, userId }, (role?.[0]?.role === 'admin') ? null : userId), httpStatusCodes.OK);
        await readFolder({ folderId: req.params.folderId, userId });
    } catch (error) {
        apiResponse.error(res, 400, error || "invalid format of file");
    }
};

export const addEditFolder = async (
    req: Express.Request | any,
    res: Express.Response | any
) => {
    try {
        if (req.body.name) {
            const data = await checkAlreadyExistFolder(req.body.name, req.body.id);
            if (data) {
                return apiResponse.error(res, 400, "This folder already exists, please put a different name.");
            }
        }

        if (req.body.id) {
            const folder = await getFolder(req.body.id);
            if (!folder) {
                return apiResponse.error(res, 400, "Folder doesn't exists.");
            }
            const role = await helperQuery.getUserRole(db, req.currentUser.id);
            const permission = await getFolderPermissionInfo(folder.id, req.currentUser.id);
            const folderPermission = JSON.parse(JSON.stringify(permission));
            if (role?.[0]?.role !== 'admin' && (!folderPermission || folderPermission?.doc_folder_permissions?.[0]?.permission_type !== PERMISSION_TYPES.EDIT)) {
                return apiResponse.error(res, 400, "You don't have permission to edit this folder.");
            }
        } else {
            req.body.createdBy = req.currentUser.id;
        }
        const transaction = await db.sequelize.transaction();
        try {
            const addEditFolderRes = await addEditFolderService(req.body, transaction);
            if (!req.body.id) {
                await addEditFolderUsersPermissionService({ folderId: addEditFolderRes.id, permissionType: PERMISSION_TYPES.EDIT, users: [{ id: req.currentUser.id, permissionType: PERMISSION_TYPES.EDIT }], createdBy: req.currentUser.id }, transaction);
            }
            await transaction.commit();
            return apiResponse.result(res, null, httpStatusCodes.OK);
        } catch (error) {
            await transaction.rollback();
            return apiResponse.error(res, 400, error || "Something went wrong.");
        }
    } catch (error) {
        return apiResponse.error(res, 400, error || "Something went wrong.");
    }
}

export const addEditFiles = async (
    req: Express.Request | any,
    res: Express.Response | any
) => {
    const transaction = await db.sequelize.transaction();
    try {
        const role = await helperQuery.getUserRole(db, req.currentUser.id, transaction);
        if (req.body.id) {
            const file = await getFile(req.body.id, null, transaction);
            if (!file) {
                transaction.rollback();
                return apiResponse.error(res, 400, "File doesn't exists.");
            }
            const permission = await getFilePermissionInfo(req.body.id, req.currentUser.id, transaction);
            const filePermission = JSON.parse(JSON.stringify(permission));
            if (role?.[0]?.role !== 'admin' && (!filePermission || filePermission?.doc_file_permissions?.[0]?.permission_type !== PERMISSION_TYPES.EDIT)) {
                transaction.rollback();
                return apiResponse.error(res, 400, "You don't have permission to edit this file.");
            }
            if (!req.body.name) {
                transaction.rollback();
                return apiResponse.error(res, 400, "Please pass name of the file.");
            } else {
                if (req.body.name) {
                    const data = await checkAlreadyExistFile(req.body.name, req.body.id, file.folderId);
                    if (data) {
                        return apiResponse.error(res, 400, "This file already exists, please put a different name.");
                    }
                }
                await editFileName(req.body, transaction);
                transaction.commit();
                return apiResponse.result(res, null, httpStatusCodes.OK);
            }
        } else {
            req.body.createdBy = req.currentUser.id;
        }
        const folder = await getFolder(req.body.folderId, transaction);
        if (!folder) {
            transaction.rollback();
            return apiResponse.error(res, 400, "Folder doesn't exists.");
        }
        if (req.file.size > (DOCUMENT_CENTER_UPLOAD_FILE_LIMIT * (1024 * 1024))) {
            transaction.rollback();
            return apiResponse.error(res, 400, `File size is more than ${DOCUMENT_CENTER_UPLOAD_FILE_LIMIT * (1024 * 1024)} MB`);
        }
        if (req?.file?.originalname) {
            const data = await checkAlreadyExistFile(req?.file?.originalname, null, req.body.folderId, transaction);
            if (data) {
                return apiResponse.error(res, 400, "This file already exists, please put a different name.");
            }
        }
        const uploadedDocFile = await uploadDocumentFile(req);
        req.body.name = uploadedDocFile.name;
        req.body.uniqueName = uploadedDocFile.uniqueName;
        req.body.size = uploadedDocFile.size;
        req.body.path = uploadedDocFile.path;
        req.body.type = uploadedDocFile.type;
        const addEditFileRes = await addEditFilesService(req.body);
        if (!req.body.id) {
            await addEditFileUsersPermissionService({ fileId: addEditFileRes.id, permissionType: PERMISSION_TYPES.EDIT, userIds: [req.currentUser.id], users: [{ id: req.currentUser.id, permissionType: PERMISSION_TYPES.EDIT }], createdBy: req.currentUser.id }, transaction);
        }
        transaction.commit();
        return apiResponse.result(res, null, httpStatusCodes.OK);
    } catch (error) {
        transaction.rollback();
        (req?.file?.path) && removeUploadedFile(req.file.path);
        return apiResponse.error(res, 400, error || "invalid format of file");
    }
}


export const deleteFile = async (
    req: Express.Request | any,
    res: Express.Response | any
) => {
    try {
        if (req.params.id) {
            if (!await getFile(req.params.id)) {
                return apiResponse.error(res, 400, "File doesn't exists.");
            }
        }
        const role = await helperQuery.getUserRole(db, req.currentUser.id);
        const permission = await getFilePermissionInfo(req.params.id, req.currentUser.id);
        const filePermission = JSON.parse(JSON.stringify(permission));
        if (role?.[0]?.role !== 'admin' && (!permission || filePermission?.doc_file_permissions?.[0]?.permission_type !== PERMISSION_TYPES.EDIT)) {
            return apiResponse.error(res, 400, "You don't have permission to delete this file.");
        }
        await deleteFileService(req.params.id)
        return apiResponse.result(res, null, httpStatusCodes.OK);
    } catch (error) {
        return apiResponse.error(res, 400, error);
    }
}
/**
 * 
 * @param req id as folder_id
 * @param res 
 * @returns 
 */
export const viewFolderPermission = async (
    req: Express.Request | any,
    res: Express.Response | any
) => {
    try {
        if (req.params.id) {
            if (!await getFolder(req.params.id)) {
                return apiResponse.error(res, 400, "Folder doesn't exists.");
            }
        }
        const role = await helperQuery.getUserRole(db, req.currentUser.id);
        const permission = await getFolderPermissionInfo(req.params.id, req.currentUser.id);
        const folderPermission = JSON.parse(JSON.stringify(permission));
        if (role?.[0]?.role !== 'admin' && (!folderPermission || !folderPermission.doc_folder_permissions?.[0]?.permission_type ||
            ![PERMISSION_TYPES.VIEW, PERMISSION_TYPES.VIEW_DOWNLOAD].some(type => folderPermission.doc_folder_permissions?.[0]?.permission_type?.includes(type)))) {
            return apiResponse.error(res, 400, "You don't have permission to view this folder permission.");
        }

        const viewFolderPermission = await viewFolderPermissionService(req.params.id);
        return apiResponse.result(res, viewFolderPermission, httpStatusCodes.OK);
    } catch (error) {
        return apiResponse.error(res, 400, error);
    }
}
/**
 * 
 * @param req id as file_id
 * @param res 
 * @returns 
 */
export const viewFilePermission = async (
    req: Express.Request | any,
    res: Express.Response | any
) => {
    try {
        if (req.params.id) {
            if (!await getFile(req.params.id)) {
                return apiResponse.error(res, 400, "File doesn't exists.");
            }
        }
        const role = await helperQuery.getUserRole(db, req.currentUser.id);
        const permission = await getFilePermissionInfo(req.params.id, req.currentUser.id);
        const filePermission = JSON.parse(JSON.stringify(permission));
        if (role?.[0]?.role !== 'admin' && (!filePermission || !filePermission.doc_file_permissions?.[0]?.permission_type ||
            ![PERMISSION_TYPES.VIEW, PERMISSION_TYPES.VIEW_DOWNLOAD].some(type => filePermission.doc_folder_permissions?.[0]?.permission_type?.includes(type)))) {
            return apiResponse.error(res, 400, "You don't have permission to view this file permission.");
        }
        return apiResponse.result(res, await viewFilePermissionService(req.params.id), httpStatusCodes.OK);
    } catch (error) {
        return apiResponse.error(res, 400, error);
    }
}


export const deleteFolder = async (
    req: Express.Request | any,
    res: Express.Response | any
) => {
    try {
        const userId = req.currentUser.id;
        const role = await helperQuery.getUserRole(db, userId);
        if (req.params.id) {
            if (!await getFolder(req.params.id)) {
                return apiResponse.error(res, 400, "Folder doesn't exists.");
            }
        }
        const rowPermission = await getFolderPermissionInfo(req.params.id, userId);
        const permission = JSON.parse(JSON.stringify(rowPermission));
        if (role?.[0]?.role !== 'admin' && (!permission || permission?.doc_file_permissions?.[0]?.permission_type !== PERMISSION_TYPES.EDIT)) {
            return apiResponse.error(res, 400, "You don't have permission to delete this folder.");
        }
        await deleteFolderService(req.params.id)
        return apiResponse.result(res, null, httpStatusCodes.OK);
    } catch (error) {
        return apiResponse.error(res, 400, error);
    }
}

export const deleteFiles = async (
    req: Express.Request | any,
    res: Express.Response | any
) => {
    try {
        const missingIds = await findMissingFileIds(req.body.ids);
        if (missingIds.length > 0) {
            return apiResponse.error(res, 400, `Invalid file id passed ${missingIds.map(item => item)}`);
        }
        const role = await helperQuery.getUserRole(db, req.currentUser.id);
        const rowPermission = await getFilePermissionInfo(req.params.id, req.currentUser.id);
        const permission = JSON.parse(JSON.stringify(rowPermission));
        if (role?.[0]?.role !== 'admin' && (!permission || permission?.doc_file_permissions?.[0]?.permission_type !== PERMISSION_TYPES.EDIT)) {
            return apiResponse.error(res, 400, "You don't have permission to delete this file.");
        }
        await deleteFilesService(req.body.ids);
        return apiResponse.result(res, null, httpStatusCodes.OK);
    } catch (error) {
        return apiResponse.error(res, 400, error);
    }
}


export const addEditFilePermission = async (
    req: Express.Request | any,
    res: Express.Response | any
) => {
    try {
        const missingUserIds = await findMissingUserIds(req.body.users.map((user: { id: number; permissionType: string }) => user.id));

        if (missingUserIds.length > 0) {
            return apiResponse.error(res, 400, `Invalid user id passed ${missingUserIds.map(item => item)}`);
        }
        const fileData = await getFile(req.body.fileId);
        if (!fileData) {
            return apiResponse.error(res, 400, "File doesn't exists.");
        }
        const role = await helperQuery.getUserRole(db, req.currentUser.id);
        const rowPermission = await getFilePermissionInfo(req.body.fileId, req.currentUser.id);
        const permission = JSON.parse(JSON.stringify(rowPermission));
        if (role?.[0]?.role !== 'admin' && (!permission || !permission.doc_file_permissions?.[0]?.permission_type ||
            ![PERMISSION_TYPES.VIEW, PERMISSION_TYPES.VIEW_DOWNLOAD].some(type => permission.doc_folder_permissions?.[0]?.permission_type?.includes(type)))) {
            return apiResponse.error(res, 400, "You don't have permission to add edit file permission.");
        }

        req.body.createdBy = req.currentUser.id;
        await addEditFolderUsersPermissionService({
            folderId: fileData.folderId,
            userIds: [req.currentUser.id],
            users: [{ id: req.currentUser.id, permissionType: PERMISSION_TYPES.EDIT }],
            permissionType: PERMISSION_TYPES.VIEW,
            createdBy: req.currentUser.id
        });
        await addEditFileUsersPermissionService(req.body);
        return apiResponse.result(res, null, httpStatusCodes.OK);
    } catch (error) {
        return apiResponse.error(res, 400, error);
    }
}

export const removeFolderAccessPermission = async (
    req: Express.Request | any,
    res: Express.Response | any
) => {
    // Take permission_id to remove user permission.
    try {
        const data = { message: "Folder deleted successfully" };
        const existFolderPermission = await checkFolderPermission(req.params.id)
        if (!existFolderPermission) {
            return apiResponse.error(res, 400, "Folder permission doesn't exists.");
        }
        const role = await helperQuery.getUserRole(db, req.currentUser.id);
        const rawPermission = await getFolderPermissionInfo(existFolderPermission.folderId, req.currentUser.id);
        const permission = JSON.parse(JSON.stringify(rawPermission));
        if (role?.[0]?.role !== 'admin' && (!permission || permission?.doc_folder_permissions?.[0]?.permission_type !== PERMISSION_TYPES.EDIT)) {
            return apiResponse.error(res, 400, "You don't have permission to remove.");
        }
        if (!await removeFolderPermissionAccess(req.params.id)) {
            return apiResponse.error(res, 400, "Folder permission did not delete.");
        }
        return apiResponse.result(res, data, httpStatusCodes.OK);
    } catch (error) {
        return apiResponse.error(res, 400, error);
    }
}

export const removeFileAccessPermission = async (
    req: Express.Request | any,
    res: Express.Response | any
) => {
    // Take permission_id to remove user permission.
    try {
        const data = { message: "File deleted successfully" };
        const existPermission = await checkFilePermission(req.params.id)
        if (!existPermission) {
            return apiResponse.error(res, 400, "File permission doesn't exists.");
        }
        const role = await helperQuery.getUserRole(db, req.currentUser.id);
        const rawPermission = await getFilePermissionInfo(existPermission.fileId, req.currentUser.id);
        const permission = JSON.parse(JSON.stringify(rawPermission));
        if (role?.[0]?.role !== 'admin' && (!permission || permission?.doc_file_permissions?.[0]?.permission_type !== PERMISSION_TYPES.EDIT)) {
            return apiResponse.error(res, 400, "You don't have permission to remove.");
        }
        if (!await removeFilePermissionAccess(req.params.id)) {
            return apiResponse.error(res, 400, "File permission did not delete.");
        }
        return apiResponse.result(res, data, httpStatusCodes.OK);
    } catch (error) {
        return apiResponse.error(res, 400, error);
    }
}

export const addEditFolderPermission = async (
    req: Express.Request | any,
    res: Express.Response | any
) => {
    try {
        const missingUserIds = await findMissingUserIds(req.body.users.map((user: { id: number; permissionType: string }) => user.id));
        if (missingUserIds.length > 0) {
            return apiResponse.error(res, 400, `Invalid user id passed ${missingUserIds.map(item => item)}`);
        }

        if (!await getFolder(req.body.folderId)) {
            return apiResponse.error(res, 400, "Folder doesn't exists.");
        }
        // console.log(`true true`)
        const role = await helperQuery.getUserRole(db, req.currentUser.id);
        const rowPermission = await getFolderPermissionInfo(req.body.folderId, req.currentUser.id);
        const permission = JSON.parse(JSON.stringify(rowPermission));
        if (role?.[0]?.role !== 'admin' && (!permission || !permission.doc_folder_permissions?.[0]?.permission_type ||
            ![PERMISSION_TYPES.VIEW, PERMISSION_TYPES.VIEW_DOWNLOAD].some(type => permission.doc_folder_permissions?.[0]?.permission_type?.includes(type)))) {
            return apiResponse.error(res, 400, "You don't have permission to add edit folder permission.");
        }
        req.body.createdBy = req.currentUser.id;
        if (req.body.users.length === 0) {
            await removeAllUsersPermission(req.body.folderId);
        }
        await addEditFolderUsersPermissionService(req.body);
        return apiResponse.result(res, null, httpStatusCodes.OK);
    } catch (error) {
        return apiResponse.error(res, 400, error);
    }
}


export const getFileContent = async (
    req: Express.Request | any,
    res: Express.Response | any
) => {
    try {
        const fileInfo = await getFile(req.params.id, req.currentUser.id);
        if (fileInfo) {
            sendFileContentService(fileInfo.path, res, fileInfo);
        } else {
            return apiResponse.error(res, 400, "File does't exist.");
        }
    } catch (error) {
        return apiResponse.error(res, 400, error);
    }
}

export const getFileContents = async (
    req: Express.Request | any,
    res: Express.Response | any
) => {
    try {
        const fileIds = req.params.fileIds ? req.params.fileIds.split(',').map(Number) : [];

        if (fileIds.length === 0) {
            return apiResponse.error(res, 400, "No file IDs provided.");
        }

        const filesInfo = await getFiles(fileIds, req.currentUser.id);

        if (filesInfo.length === 0) {
            return apiResponse.error(res, 400, "No files found.");
        }
        // If there is only one file, return it directly as a PDF
        if (filesInfo.length === 1) {
            const fileInfo = filesInfo[0];
            return sendFileContentService(fileInfo.path, res, fileInfo)
        }

        // If multiple files, package them into a ZIP
        const zip = new AdmZip();
        const fileNameCounts: Record<string, number> = {};
        // Loop through each file and add it to the ZIP
        for (const fileInfo of filesInfo) {
            const fileBuffer = await getFileContentService(fileInfo.path);
            let fileName = fileInfo.name;

            // If the file name already exists, append a number or make it unique
            if (fileNameCounts[fileName]) {
                fileNameCounts[fileName]++;
                const fileExtension = fileName.substring(fileName.lastIndexOf('.'));
                const baseName = fileName.substring(0, fileName.lastIndexOf('.'));
                fileName = `${baseName}(${fileNameCounts[fileName]})${fileExtension}`;
            } else {
                fileNameCounts[fileName] = 1;
            }
            zip.addFile(fileName, fileBuffer);
        }

        // Send the ZIP file as a response
        const zipBuffer = zip.toBuffer();
        res.setHeader('Content-Disposition', 'attachment; filename="files.zip"');
        res.setHeader('Content-Type', 'application/zip');
        res.setHeader('Content-Length', zipBuffer.length.toString());

        res.send(zipBuffer);
    } catch (error) {
        console.error(error);
        return apiResponse.error(res, 500, "An error occurred while processing the files.");
    }
}

export const getFolderPermissionUsersController = async (
    req: Express.Request | any,
    res: Express.Response | any
) => {
    try {
        // console.log(req.params.folderId);
        return apiResponse.result(res, await getUsers(), httpStatusCodes.OK);
    } catch (error) {
        console.error(error);
        return apiResponse.error(res, 500, "Get users list error.");
    }
}