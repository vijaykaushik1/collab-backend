import {
    CreationOptional,
    DataTypes,
    InferAttributes,
    InferCreationAttributes,
    Model,
    Sequelize,
} from "sequelize";

export class EwtDownloadLogs extends Model<
    InferAttributes<EwtDownloadLogs>,
    InferCreationAttributes<EwtDownloadLogs>
> {
    declare id: CreationOptional<number>;
    declare supplierCode: string;
    declare filename: string;
    declare downloadCount: CreationOptional<number>;
    declare createdAt: CreationOptional<Date>;
    declare updatedAt: CreationOptional<Date>;

    static initModel(sequelize: Sequelize): typeof EwtDownloadLogs {
        EwtDownloadLogs.init(
            {
                id: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    autoIncrement: true,
                    allowNull: false,
                    primaryKey: true,
                },
                supplierCode: {
                    type: DataTypes.STRING(20),
                    allowNull: false,
                },
                filename: {
                    type: DataTypes.STRING(100),
                    allowNull: false,
                },
                downloadCount: {
                    type: DataTypes.INTEGER,
                    allowNull: false,
                    defaultValue: 0,
                },
                createdAt: {
                    type: DataTypes.DATE,
                    allowNull: false
                },
                updatedAt: {
                    type: DataTypes.DATE,
                    allowNull: false
                },
            },
            {
                sequelize,
                modelName: 'EwtDownloadLogs',
                tableName: 'ewt_download_logs',
                timestamps: true,
            }
        );

        return EwtDownloadLogs;
    }
}
