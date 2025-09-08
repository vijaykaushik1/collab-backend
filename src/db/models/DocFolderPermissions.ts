import {
    CreationOptional,
    DataTypes,
    InferCreationAttributes,
    InferAttributes,
    Model,
    Sequelize,
} from "sequelize";

import config from '../../config/global.constants';
const { PERMISSION_TYPES } = config;
export class DocFolderPermissions extends Model<
    InferAttributes<DocFolderPermissions>,
    InferCreationAttributes<DocFolderPermissions>
> {
    declare id: CreationOptional<number>;
    declare folderId: CreationOptional<number>;
    declare userId: CreationOptional<number>;
    declare permissionType: CreationOptional<string>;
    declare message: CreationOptional<string>;
    declare createdBy: CreationOptional<number>;
    declare createdAt: CreationOptional<Date>;
    declare updatedAt: CreationOptional<Date>;
    declare deletedAt: CreationOptional<Date>;

    static initModel(sequelize: Sequelize): typeof DocFolderPermissions {
        DocFolderPermissions.init(
            {
                id: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    autoIncrement: true,
                    allowNull: false,
                    primaryKey: true,
                },
                folderId: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    allowNull: false,
                },
                userId: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    allowNull: false,
                },
                permissionType: {
                    type: DataTypes.ENUM(...Object.values(PERMISSION_TYPES) as string[]),
                    allowNull: true,
                },
                message: {
                    type: DataTypes.TEXT,
                    defaultValue: '',
                },
                createdBy: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    allowNull: true,
                },
                createdAt: {
                    type: DataTypes.DATE,
                    allowNull: false,
                },
                updatedAt: {
                    type: DataTypes.DATE,
                    allowNull: true,
                },
                deletedAt: {
                    type: DataTypes.DATE,
                    allowNull: true,
                },
            },
            {
                sequelize,
                timestamps: true,
                paranoid: true,
            }
        );

        return DocFolderPermissions;
    }
}
