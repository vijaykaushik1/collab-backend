import {
    CreationOptional,
    DataTypes,
    InferCreationAttributes,
    InferAttributes,
    Model,
    Sequelize,
    HasManyGetAssociationsMixin,
    HasManyAddAssociationMixin,
    HasManyHasAssociationMixin,
    HasManyCountAssociationsMixin,
    HasManyCreateAssociationMixin,
} from "sequelize";
import { DocFolderPermissions } from "./DocFolderPermissions";

export class DocFolders extends Model<
    InferAttributes<DocFolders>,
    InferCreationAttributes<DocFolders>
> {
    declare id: CreationOptional<number>;
    declare name: CreationOptional<string>;
    declare parentId: CreationOptional<number>;
    declare createdBy: CreationOptional<number>;
    declare createdAt: CreationOptional<Date>;
    declare updatedAt: CreationOptional<Date>;
    declare deletedAt: CreationOptional<Date>;
    declare doc_folder_permissions?: DocFolderPermissions[];

    declare getDocFolderPermissions: HasManyGetAssociationsMixin<DocFolderPermissions>;
    declare addDocFolderPermission: HasManyAddAssociationMixin<DocFolderPermissions, number>;
    declare hasDocFolderPermission: HasManyHasAssociationMixin<DocFolderPermissions, number>;
    declare countDocFolderPermissions: HasManyCountAssociationsMixin;
    declare createDocFolderPermission: HasManyCreateAssociationMixin<DocFolderPermissions>;

    static initModel(sequelize: Sequelize): typeof DocFolders {
        DocFolders.init(
            {
                id: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    autoIncrement: true,
                    allowNull: false,
                    primaryKey: true,
                },
                name: {
                    type: DataTypes.STRING(255),
                    allowNull: false,
                },
                parentId: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    allowNull: true,
                },
                createdBy: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    allowNull: true,
                },
                createdAt: {
                    type: DataTypes.DATE,
                    allowNull: true,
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

        return DocFolders;
    }
    static associate() {
        DocFolders.hasMany(DocFolderPermissions, { foreignKey: 'folderId', as: 'doc_folder_permissions' });
    }
}
