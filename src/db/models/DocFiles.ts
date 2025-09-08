import {
    CreationOptional,
    DataTypes,
    InferCreationAttributes,
    InferAttributes,
    Model,
    Sequelize,
} from "sequelize";

export class DocFiles extends Model<
    InferAttributes<DocFiles>,
    InferCreationAttributes<DocFiles>
> {
    declare id: CreationOptional<number>;
    declare folderId: CreationOptional<number>;
    declare name: CreationOptional<string>;
    declare uniqueName: CreationOptional<string>;
    declare type: CreationOptional<string>;
    declare size: CreationOptional<number>;
    declare path: CreationOptional<string>;
    declare createdBy: CreationOptional<number>;
    declare createdAt: CreationOptional<Date>;
    declare updatedAt: CreationOptional<Date>;
    declare deletedAt: CreationOptional<Date>;

    static initModel(sequelize: Sequelize): typeof DocFiles {
        DocFiles.init(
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
                name: {
                    type: DataTypes.STRING(255),
                    allowNull: false,
                },
                uniqueName: {
                    type: DataTypes.TEXT,
                    allowNull: false,
                },
                type: {
                    type: DataTypes.STRING(255),
                    allowNull: true,
                },
                size: {
                    type: DataTypes.DOUBLE(10, 2),
                    allowNull: true,
                    defaultValue: 0,
                },
                path: {
                    type: DataTypes.TEXT,
                    allowNull: false,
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

        return DocFiles;
    }
}
