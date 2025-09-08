import { Sequelize, Op, OrderItem } from "sequelize";
import { DocFolders, DocFiles, User, DocFilePermissions, DocFolderPermissions, FileReadStatus } from "../../../../db/models";
import { SearchCriteria } from './documentCenter.interface';
import { PutObjectCommand, ObjectCannedACL, GetObjectCommand } from "@aws-sdk/client-s3";
import { v4 as uuidv4 } from "uuid";
import path from "path";
import db from "../../../../db";
import { streamToBuffer } from '../../../../utils/apiUtils';
import { Readable } from "stream";
import { deleteFileFromS3 } from '../../../../middlewares/multerConfig';
import config from '../../../../config/global.constants';
import s3 from '../../../../config/s3.config';
const { MODULE_LOAD_TIMESTAMP } = config;

export const folderListingService = async (data?: SearchCriteria, userId?: number | null, isAdmin?: boolean | null) => {
    const searchQuery = data?.search ? `%${data.search}%` : '%';
    const orderBy = data?.sortBy && ['id', 'name'].includes(data.sortBy)
        ? `ORDER BY ${data.sortBy} ${data.sortDirection === 'DESC' ? 'DESC' : 'ASC'}`
        : '';

    const query = `
        SELECT 
            doc_folders.id, 
            doc_folders.name, 
            (
                SELECT COUNT(CASE WHEN file_read_status.id IS NULL THEN 1 ELSE NULL END) 
                FROM doc_files AS doc_files 
                LEFT JOIN file_read_status ON file_read_status.file_id = doc_files.id 
                LEFT JOIN doc_file_permissions ON doc_file_permissions.file_id = doc_files.id 
                ${userId ? `AND doc_file_permissions.user_id = :userId` : ''}
                WHERE doc_folders.id = doc_files.folder_id 
                    AND doc_files.deleted_at IS NULL 
                    AND (
                        ${!isAdmin ? `doc_file_permissions.id IS NOT NULL OR ` : ``} 
                        (${!isAdmin ? `doc_folder_permissions.id IS NOT NULL OR ` : ``} doc_file_permissions.id IS NULL)
                    )
            ) AS unread_counts,
            CASE WHEN doc_folders.created_by = :userId OR :userId IS NULL THEN 0 ELSE 1 END AS isShared
        FROM doc_folders 
        LEFT JOIN doc_folder_permissions ON doc_folder_permissions.folder_id = doc_folders.id
        ${userId && !isAdmin ? `AND doc_folder_permissions.user_id = :userId` : ''} 
        LEFT JOIN doc_files ON doc_files.folder_id = doc_folders.id 
        WHERE doc_folders.deleted_at IS NULL AND doc_folders.parent_id IS NULL 
            AND (doc_folders.name LIKE :searchQuery OR doc_files.name LIKE :searchQuery) AND doc_folder_permissions.deleted_at IS NULL
        GROUP BY 
            doc_folders.id, 
            doc_folders.name,
            unread_counts
        ${orderBy}
    `;
    return await db.sequelize.query(query, {
        type: db.sequelize.QueryTypes.SELECT,
        replacements: {
            userId,
            searchQuery
        },
    });

    // const searchQuery = data?.search ? `%${data.search}%` : '%';
    // const order: OrderItem[] = [];

    // if (data?.sortBy) {
    //     const columns = ['id', 'name'];
    //     if (columns.includes(data.sortBy)) {
    //         const direction = data.sortDirection === 'DESC' ? 'DESC' : 'ASC';
    //         order.push([data.sortBy, direction]);
    //     }
    // }

    // const include: any = [
    //     {
    //         model: DocFiles,
    //         as: 'folder_files',
    //         attributes: [],
    //         where: {
    //             name: { [Op.like]: searchQuery }
    //         },
    //         required: false
    //     }
    // ];

    // if (userId) {
    //     include.push({
    //         model: DocFolderPermissions,
    //         as: 'doc_folder_permissions',
    //         required: true,
    //         attributes: [],
    //         where: {
    //             userId: userId
    //         }
    //     });
    // }

    // return DocFolders.findAll({
    //     attributes: ['id', 'name'],
    //     where: {
    //         [Op.or]: [
    //             { name: { [Op.like]: searchQuery } },
    //             {
    //                 [Op.and]: [{ '$folder_files.name$': { [Op.like]: searchQuery } }]
    //             }
    //         ]
    //     },
    //     include,
    //     order
    // });
};


export const getFolderHierarchyService = async (parentIds: number[] | null) => {
    // Base case: If no parent IDs are provided, return an empty result
    if (!parentIds || parentIds.length === 0) {
        return [];
    }

    // Recursive function to fetch child folders by parent IDs
    const fetchChildFolders = async (parentIds: number[]): Promise<any[]> => {
        const query = `
            SELECT 
                id, 
                name, 
                parent_id
            FROM doc_folders
            WHERE parent_id IN (:parentIds) 
            AND deleted_at IS NULL
        `;

        const childFolders = await db.sequelize.query(query, {
            type: db.sequelize.QueryTypes.SELECT,
            replacements: { parentIds },
        });

        // For each folder, recursively fetch its children
        for (const folder of childFolders) {
            folder.children = await fetchChildFolders([folder.id]);
        }

        return childFolders;
    };

    // Start the recursive fetch with the provided parent IDs
    const result = await fetchChildFolders(parentIds);
    return result;
};



export const readFolder = async (data: any) => {
    const { folderId, userId } = data;
    const query = `
        SELECT 
            doc_folders.id, 
            doc_folders.name, 
            (SELECT GROUP_CONCAT(DISTINCT doc_files.id) 
            FROM doc_files 
            LEFT JOIN file_read_status ON file_read_status.file_id = doc_files.id AND file_read_status.user_id = :userId
            LEFT JOIN doc_file_permissions ON doc_file_permissions.file_id = doc_files.id 
            LEFT JOIN doc_folder_permissions ON doc_folder_permissions.folder_id = doc_files.folder_id 
            WHERE doc_folders.id = doc_files.folder_id 
            AND doc_files.deleted_at IS NULL 
            AND file_read_status.id IS NULL 
            AND (doc_file_permissions.id IS NOT NULL OR doc_folder_permissions.id IS NOT NULL)
            ) AS unread_file_ids 
        FROM doc_folders 
        LEFT JOIN doc_folder_permissions ON doc_folder_permissions.folder_id = doc_folders.id 
        WHERE doc_folders.deleted_at IS NULL AND doc_folders.id = :folderId AND doc_folder_permissions.user_id = :userId;
    `;
    // readFolder: [ { id: 12, name: 'PO', unread_file_ids: '17,18,27' } ]
    const fileData = await db.sequelize.query(query, {
        type: db.sequelize.QueryTypes.SELECT,
        replacements: {
            userId,
            folderId
        },
    });

    if (fileData.length && fileData[0]?.unread_file_ids) {
        const fileIds = fileData[0].unread_file_ids.split(',').map((id: string) => parseInt(id, 10));
        const entries = fileIds.map((fileId: number) => ({
            fileId,
            userId,
        }));
        await FileReadStatus.bulkCreate(entries, {
            ignoreDuplicates: true,
        });
    }
}

export const filesListingService = (data?: SearchCriteria, userId?: number | null) => {
    // console.log("🚀 ~ filesListingService ~ data, userId: ", data, userId)
    const searchQuery = data?.search ? `%${data.search}%` : undefined;
    const order: OrderItem[] = [];

    if (data?.sortBy) {
        const columns = ['id', 'name', 'type', 'size', 'permission_type'];
        if (columns.includes(data.sortBy)) {
            const direction = data.sortDirection === 'DESC' ? 'DESC' : 'ASC';
            order.push([data.sortBy, direction]);
        }
    }

    const include: any = [];
    if (userId) {
        include.push({
            model: DocFilePermissions,
            as: 'doc_file_permissions',
            required: true,
            attributes: ['permission_type'],
            where: {
                userId
            },
        });
    }

    const attributes: any[] = ['id', 'name', 'type', 'size', 'createdAt'];

    // Conditionally add `isShared` logic if userId is provided
    if (userId) {
        attributes.push([Sequelize.literal(`CASE WHEN DocFiles.created_by = ${userId} THEN 0 ELSE 1 END`), 'isShared']);
    }

    return DocFiles.findAll({
        where: {
            folderId: data?.folderId,
            ...(searchQuery && {
                name: { [Op.like]: searchQuery }
            })
        },
        include,
        attributes,
        order
    });
}

export const addEditFolderService = async (data: any, transaction?: any): Promise<DocFolders> => {
    const options: any = transaction ? { transaction } : {};
    let folder;
    if (data.id) {
        await DocFolders.update(data, {
            where: { id: data.id },
            ...options
        });
        folder = await DocFolders.findByPk(data.id, options);
    } else {
        folder = await DocFolders.create(data, options);
    }
    return folder as DocFolders;
};

export const addEditFilesService = async (data: any, transaction?: any): Promise<DocFiles> => {
    const options: any = transaction ? { transaction } : {};

    let file;

    if (data.id) {
        // Update the existing file
        await DocFiles.update(data, {
            where: { id: data.id },
            ...options
        });
        // Retrieve the updated file
        file = await DocFiles.findByPk(data.id, options);
    } else {
        // Create a new file
        file = await DocFiles.create(data, options);
    }

    // Return the file instance
    return file as DocFiles;
};

export const getFolder = async (id: any, transaction?: any) => {
    return DocFolders.findByPk(id, { ...(transaction && { transaction }) });
}

export const getFile = async (id: number, userId?: number, transaction?: any) => {
    const queryOptions: any = {
        where: { id },
        ...(transaction && { transaction }),
    };

    if (userId) {
        queryOptions.include = [
            {
                model: DocFilePermissions,
                as: 'doc_file_permissions',
                required: true,
                attributes: ['permission_type'],
                where: {
                    userId,
                },
            }
        ];
    }

    return DocFiles.findOne(queryOptions);
};

export const sendFileContentService = async (path: any, res: any, fileInfo: any) => {
    const fileKey = path;
    const getObjectParams = {
        Bucket: process.env.AWS_S3_BUCKET_NAME,
        Key: fileKey,
    };
    const command = new GetObjectCommand(getObjectParams);
    const fileData = await s3.send(command);
    res.setHeader('Content-Disposition', `attachment; filename="${fileInfo.name}"`);
    res.setHeader('Content-Type', fileData.ContentType); // Make sure ContentType is correct
    res.setHeader('Content-Length', fileData.ContentLength!.toString());
    res.setHeader('Access-Control-Expose-Headers', 'Content-Disposition');
    const stream = fileData.Body as ReadableStream | null;
    if (stream instanceof Readable) {
        // Pipe the stream directly to the response
        stream.pipe(res);
    } else {
        return res.status(500).send('Failed to stream file.');
    }
    // return res.send(fileData);
}

export const findMissingFileIds = async (ids: number[]) => {
    // Find the records that match the given IDs
    const existingRecords = await DocFiles.findAll({
        where: {
            id: ids
        },
        attributes: ['id']
    });

    // Extract the IDs that exist in the database
    const existingIds = existingRecords.map(record => record.id);

    // Filter out the IDs that are not in the existingIds array
    const missingIds = ids.filter(id => !existingIds.includes(id));
    return missingIds;
}

export const uploadDocumentFile = async (req: any) => {
    let uploadedFile: any = {};
    // console.log("🚀 ~ uploadDocumentFile ~ uploadedFile:", req.file)
    if (req.file) {
        const file = req.file;
        const fileExtension = path.extname(file.originalname);
        const uniqueFileName = `${uuidv4()}-${MODULE_LOAD_TIMESTAMP}${fileExtension}`;
        const folderName = 'store';
        const getCommand = new GetObjectCommand({
            Bucket: process.env.AWS_S3_BUCKET_NAME,
            Key: file.key,
        });

        const { Body }: any = await s3.send(getCommand);
        const fileContent = await streamToBuffer(Body);
        uploadedFile.uniqueName = uniqueFileName;
        const uploadParams = {
            Bucket: process.env.AWS_S3_BUCKET_NAME,
            Key: `${folderName}/${uniqueFileName}`,
            Body: fileContent,
            ContentType: file.mimetype,
            ACL: "private" as ObjectCannedACL
        };
        await s3.send(new PutObjectCommand(uploadParams));
        uploadedFile.name = req.file.originalname;
        uploadedFile.type = req.file.mimetype.split('/')[1];
        uploadedFile.size = file.size;
        uploadedFile.path = `${folderName}/${uniqueFileName}`;
        await deleteFileFromS3(file.location);
        return uploadedFile;
    }
    return null;
}


export const deleteFolderService = async (id: number, transaction?: any) => {
    await DocFiles.destroy({
        where: { folderId: id },
        ...(transaction && { transaction })
    });
    return DocFolders.destroy({
        where: { id },
        ...(transaction && { transaction })
    });
};

export const deleteFileService = async (id: number, transaction?: any) => {
    return DocFiles.destroy({
        where: { id },
        ...(transaction && { transaction })
    });
};

export const deleteFilesService = async (ids: number[], transaction?: any) => {
    return DocFiles.destroy({
        where: { id: ids },
        ...(transaction && { transaction })
    });
};



export const findMissingUserIds = async (ids: number[], transaction?: any) => {
    // Find the records that match the given IDs
    const existingRecords = await User.findAll({
        where: {
            id: ids
        },
        attributes: ['id'],
        ...(transaction && { transaction }),
    });

    // Extract the IDs that exist in the database
    const existingIds = existingRecords.map(record => record.id);

    // Filter out the IDs that are not in the existingIds array
    return ids.filter(id => !existingIds.includes(id));
}

export const getDocFilePermissions = async (data: any, transaction?: any) => {
    return await DocFilePermissions.findOne({
        where: { id: data.id },
        ...(transaction && { transaction }),
    });
}

export const addEditFileUsersPermissionService = async (data: any, transaction?: any) => {
    const userPermissions = data.users.map((user: { id: number; permissionType: string }) => ({
        fileId: data.fileId,
        userId: user.id,
        permissionType: user.permissionType,
        message: data.message || '',
        createdBy: data.createdBy,
    }));

    // console.log("🚀 ~ userPermissions ~ userPermissions:", userPermissions)
    // Step 1: Fetch existing permissions for the file
    const existingPermissions = await DocFilePermissions.findAll({
        where: {
            fileId: data.fileId,
            deletedAt: null, // Only active records
        },
        attributes: ['userId'],
        ...(transaction && { transaction }),
    });

    const existingUserIds = existingPermissions.map((permission: any) => permission.userId);
    const newUserIds = userPermissions.map((userPermission: any) => userPermission.userId);

    // Step 2: Remove permissions for users not in the new list (soft delete by setting deletedAt)
    const usersToRemove = existingUserIds.filter((userId: number) => !newUserIds.includes(userId));
    if (usersToRemove.length > 0) {
        await DocFilePermissions.update(
            { deletedAt: new Date() }, // Soft delete by setting the current timestamp
            {
                where: {
                    fileId: data.fileId,
                    userId: usersToRemove,
                    deletedAt: null,
                },
                ...(transaction && { transaction }),
            }
        );
    }

    // Step 3: Add or update permissions for the provided users
    await Promise.all(
        userPermissions.map(async (userPermission: any) => {
            const existingPermission = await DocFilePermissions.findOne({
                where: {
                    fileId: userPermission.fileId,
                    userId: userPermission.userId,
                    deletedAt: null, // Check only active records
                },
                ...(transaction && { transaction }),
            });

            if (existingPermission) {
                // Update existing permission
                await existingPermission.update(
                    { permissionType: userPermission.permissionType, message: userPermission.message, createdBy: userPermission.createdBy },
                    { ...(transaction && { transaction }) }
                );
            } else {
                // Create new permission if not found
                await DocFilePermissions.create(userPermission, { ...(transaction && { transaction }) });
            }
        })
    );
};



export const getFilePermissionService = async (data: any, transaction: any) => {
    return await DocFilePermissions.findByPk(data.id, {
        transaction
    });
};

export const getFilePermissionInfo = async (fileId: number, userId: number, transaction?: any) => {
    return await DocFiles.findByPk(fileId, {
        include: [
            {
                model: DocFilePermissions,
                as: 'doc_file_permissions',
                required: true,
                attributes: ['permission_type'],
                where: {
                    userId,
                    deletedAt: null,
                },
            },
        ],
        ...(transaction && { transaction })
    });
};


export const getFolderPermissionInfo = async (folderId: number, userId: number, transaction?: any) => {
    return await DocFolders.findByPk(folderId, {
        include: [
            {
                model: DocFolderPermissions,
                as: 'doc_folder_permissions',
                required: true,
                attributes: ['permission_type'],
                where: {
                    userId,
                    deletedAt: null,
                },
            },
        ],
        ...(transaction && { transaction })
    });
};

export const editFileName = async (data: { id: number; name: string }, transaction?: any) => {
    return await DocFiles.update(
        { name: data.name },
        {
            where: { id: data.id },
            ...(transaction && { transaction })
        }
    );
};

export const getFolderPermission = async (data: any, transaction: any) => {
    return await DocFolderPermissions.findByPk(data.id, {
        transaction,
    });
}

export const removeAllUsersPermission = async (folderId: number) => {
    return await DocFolderPermissions.destroy({ where: { folderId } });

}

export const addEditFolderUsersPermissionService = async (data: any, transaction?: any) => {
    const userPermissions = data.users.map((user: { id: number; permissionType: string }) => ({
        folderId: data.folderId,
        userId: user.id,
        permissionType: user.permissionType,
        message: data.message || '',
        createdBy: data.createdBy,
    }));
    // console.log("🚀 ~ userPermissions ~ userPermissions:", userPermissions)

    // Step 1: Fetch existing permissions for the folder
    const existingPermissions = await DocFolderPermissions.findAll({
        where: { folderId: data.folderId, deletedAt: null },
        ...(transaction && { transaction }),
    });

    const existingUserIds = existingPermissions.map((permission: any) => permission.userId);
    const newUserIds = userPermissions.map((userPermission: any) => userPermission.userId);

    // Step 2: Remove permissions for users not in the new list
    const usersToRemove = existingUserIds.filter((userId: number) => !newUserIds.includes(userId));
    if (usersToRemove.length > 0) {
        await DocFolderPermissions.update(
            { deletedAt: new Date() }, // Soft delete by setting a timestamp
            {
                where: {
                    folderId: data.folderId,
                    userId: usersToRemove,
                    deletedAt: null,
                },
                ...(transaction && { transaction }),
            }
        );
    }

    // Step 3: Add or update permissions for the provided users
    await Promise.all(
        userPermissions.map(async (userPermission: any) => {

            const existingPermission = await DocFolderPermissions.findOne({
                where: {
                    folderId: userPermission.folderId,
                    userId: userPermission.userId,
                    deletedAt: null,
                },
                ...(transaction && { transaction }),
            });

            if (existingPermission) {
                await existingPermission.update(
                    { permissionType: userPermission.permissionType, message: userPermission.message, createdBy: userPermission.createdBy },
                    { ...(transaction && { transaction }) }
                );
                return;
            }
            await DocFolderPermissions.create(userPermission, { ...(transaction && { transaction }) });
        })
    );
};

export const getFolderPermissionService = async (data: any, transaction: any) => {
    return await DocFolderPermissions.findByPk(data.id, {
        transaction
    });
};

export const checkFolderPermission = async (id: number, transaction?: any) => {
    return await DocFolderPermissions.findOne({
        where: { id },
        ...(transaction && { transaction })
    });
}

export const checkFilePermission = async (id: number, transaction?: any) => {
    return await DocFilePermissions.findOne({
        where: { id },
        ...(transaction && { transaction })
    });
}

export const removeFolderPermissionAccess = async (id: number, transaction?: any) => {
    return DocFolderPermissions.destroy({ where: { id }, ...(transaction && { transaction }) })
}

export const removeFilePermissionAccess = async (id: number, transaction?: any) => {
    return DocFilePermissions.destroy({ where: { id }, ...(transaction && { transaction }) })
}

export const viewFolderPermissionService = async (folderId: number) => {
    // return DocFolderPermissions.findAll({
    //     where: { folderId },
    //     include: [
    //         {
    //             as: 'user',
    //             model: User,
    //             attributes: ['id', 'firstName', 'middleName', 'lastName', 'email']
    //         }
    //     ]
    // });
    const query = `
        SELECT u.id, u.first_name AS firstName, u.middle_name AS middleName, 
        u.last_name AS lastName, u.email, dfp.permission_type
        FROM doc_folder_permissions dfp INNER
        JOIN users u ON u.id = dfp.user_id
        WHERE dfp.folder_id = :folderId
    `;

    return await db.sequelize.query(query, {
        type: db.sequelize.QueryTypes.SELECT,
        replacements: {
            folderId,
        },
    });

}

export const viewFilePermissionService = async (fileId: number) => {
    return DocFilePermissions.findAll({
        where: { fileId },
        include: [
            {
                as: 'user',
                model: User,
                attributes: ['id', 'firstName', 'middleName', 'lastName', 'email']
            }

        ]
    });
}

export const getFiles = async (ids: number[], userId?: number, transaction?: any) => {
    const queryOptions: any = {
        where: { id: ids },
        ...(transaction && { transaction }),
    };

    if (userId) {
        queryOptions.include = [
            {
                model: DocFilePermissions,
                as: 'doc_file_permissions',
                required: true,
                attributes: ['permission_type'],
                where: {
                    userId,
                },
            }
        ];
    }

    return DocFiles.findAll(queryOptions);
};

export const getFileContentService = async (path: string): Promise<Buffer> => {
    const fileKey = path;
    const getObjectParams = {
        Bucket: process.env.AWS_S3_BUCKET_NAME,
        Key: fileKey,
    };
    const command = new GetObjectCommand(getObjectParams);
    const fileData = await s3.send(command);

    const chunks: Uint8Array[] = [];

    return new Promise((resolve, reject) => {
        if (fileData.Body instanceof Readable) {
            fileData.Body.on('data', (chunk) => chunks.push(chunk));
            fileData.Body.on('end', () => resolve(Buffer.concat(chunks)));
            fileData.Body.on('error', (err) => reject(err));
        } else {
            reject(new Error('Failed to retrieve file data.'));
        }
    });
};

export const getUsers = async (transaction?: any) => {
    return await User.findAll({
        attributes: ['id', 'email', 'firstName', 'middleName', 'lastName'],
        ...(transaction && { transaction })
    });
}

export const checkAlreadyExistFolder = async (name: string, id?: number, parentId?: number, transaction?: any) => {
    return await DocFolders.findOne({
        attributes: ['id', 'name'],
        where: {
            name,
            parentId: parentId || null, // Check within the same level (same parent)
            ...(id && { id: { [Op.ne]: id } }) // Ensures id is not equal to the provided id
        },
        ...(transaction && { transaction })
    });
};

export const checkAlreadyExistFile = async (name: string, id?: number, folderId?: number, transaction?: any) => {
    return await DocFiles.findOne({
        attributes: ['id', 'name'],
        where: {
            name,
            folderId: folderId || null,
            ...(id && { id: { [Op.ne]: id } }) // Ensures id is not equal to the provided id
        },
        ...(transaction && { transaction })
    });
};
