import express from "express";
import { folderListing, filesListing, addEditFolder, addEditFiles, deleteFolder, deleteFile, deleteFiles, addEditFilePermission, addEditFolderPermission, getFileContent, viewFolderPermission, viewFilePermission, removeFolderAccessPermission, removeFileAccessPermission, getFileContents, getFolderPermissionUsersController } from "./documentCenter.controller";
import authenticate from "../../../../middlewares/authenticate";
import { celebrate } from "celebrate";
import documentCenterSchema from "./documentCenter.schema";
import upload from "../../../../middlewares/multerConfig";

const documentCenterRouter = express.Router();

documentCenterRouter.get("/get-folders", authenticate, folderListing);

documentCenterRouter.get("/get-files/:folderId", authenticate, celebrate(documentCenterSchema.filesLists), filesListing);

documentCenterRouter.post("/add-edit-folder", authenticate, celebrate(documentCenterSchema.folderBody), addEditFolder);

documentCenterRouter.post("/add-edit-file", authenticate, upload.single("file"), addEditFiles);

documentCenterRouter.delete("/delete-folder/:id", authenticate, celebrate(documentCenterSchema.deleteFile), deleteFolder);

documentCenterRouter.delete("/delete-file/:id", authenticate, celebrate(documentCenterSchema.deleteFolder), deleteFile);

documentCenterRouter.delete("/delete-files", authenticate, celebrate(documentCenterSchema.deleteFiles), deleteFiles);

documentCenterRouter.post("/add-edit-file-permission", authenticate, celebrate(documentCenterSchema.addFilePermission), addEditFilePermission);

documentCenterRouter.post("/add-edit-folder-permission", authenticate, celebrate(documentCenterSchema.addFolderPermission), addEditFolderPermission);

documentCenterRouter.get(`/get-file-content/:id`, authenticate, celebrate(documentCenterSchema.commonIdParamValidation), getFileContent);

documentCenterRouter.get(`/view-folder-permission/:id`, authenticate, celebrate(documentCenterSchema.deleteFolder), viewFolderPermission);

documentCenterRouter.get(`/view-file-permission/:id`, authenticate, celebrate(documentCenterSchema.commonIdParamValidation), viewFilePermission);

documentCenterRouter.delete(`/remove-folder-permission/:id`, authenticate, celebrate(documentCenterSchema.commonIdParamValidation), removeFolderAccessPermission);

documentCenterRouter.delete(`/remove-file-permission/:id`, authenticate, celebrate(documentCenterSchema.deleteFiles), removeFileAccessPermission);

documentCenterRouter.get(`/get-file-contents/:fileIds`, authenticate, celebrate(documentCenterSchema.fileIdsValidation), getFileContents);

documentCenterRouter.get(`/get-permissions-users-listing/:folderId`, authenticate, celebrate(documentCenterSchema.folderPermissionUsers), getFolderPermissionUsersController);

export default documentCenterRouter;