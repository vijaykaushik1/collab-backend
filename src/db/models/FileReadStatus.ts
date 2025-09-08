import {
    CreationOptional,
    DataTypes,
    InferCreationAttributes,
    InferAttributes,
    Model,
    Sequelize,
} from "sequelize";

export class FileReadStatus extends Model<
    InferAttributes<FileReadStatus>,
    InferCreationAttributes<FileReadStatus>
> {
    declare id: CreationOptional<number>;
    declare fileId: CreationOptional<number>;
    declare userId: CreationOptional<number>;
    declare createdAt: CreationOptional<Date>;
    declare updatedAt: CreationOptional<Date>;
    declare deletedAt: CreationOptional<Date>;

    static initModel(sequelize: Sequelize): typeof FileReadStatus {
        FileReadStatus.init(
            {
                id: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    autoIncrement: true,
                    allowNull: false,
                    primaryKey: true,
                },
                fileId: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    allowNull: false,
                },
                userId: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    allowNull: false,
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
                tableName: 'file_read_status',
                timestamps: true,
                paranoid: true,

            }
        );

        return FileReadStatus;
    }
}
