import {
    CreationOptional,
    DataTypes,
    InferAttributes,
    InferCreationAttributes,
    Model,
    Sequelize,
} from "sequelize";

export class EwtLogs extends Model<
    InferAttributes<EwtLogs>,
    InferCreationAttributes<EwtLogs>
> {
    declare id: CreationOptional<number>;
    declare logid: string;
    declare venbill: string;
    declare parsedStatus: CreationOptional<string>;
    declare dateCreated: CreationOptional<Date>;
    declare postingPeriod: CreationOptional<string>;
    declare supplierCode: string;
    declare filename: string;
    declare fileAvailability: CreationOptional<string>;
    declare statusId: CreationOptional<number>;
    declare status: CreationOptional<string>;
    declare dateUpdated: CreationOptional<string>;
    declare createdBy: CreationOptional<string>;
    declare parsedAddedDate: CreationOptional<Date>;
    declare parsedLogDate: CreationOptional<Date>;
    declare loadDate: CreationOptional<Date>;
    declare createdAt: CreationOptional<Date>;
    declare updatedAt: CreationOptional<Date>;

    static initModel(sequelize: Sequelize): typeof EwtLogs {
        EwtLogs.init(
            {
                id: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    autoIncrement: true,
                    allowNull: false,
                    primaryKey: true,
                },
                logid: {
                    type: DataTypes.STRING(20),
                    allowNull: false,
                },
                venbill: {
                    type: DataTypes.STRING(50),
                    allowNull: false,
                },
                parsedStatus: {
                    type: DataTypes.STRING(20),
                    allowNull: true,
                },
                dateCreated: {
                    type: DataTypes.DATE,
                    allowNull: true,
                },
                postingPeriod: {
                    type: DataTypes.STRING(20),
                    allowNull: true,
                },
                supplierCode: {
                    type: DataTypes.STRING(20),
                    allowNull: false,
                },
                filename: {
                    type: DataTypes.STRING(100),
                    allowNull: false,
                },
                fileAvailability: {
                    type: DataTypes.STRING(5),
                    allowNull: true,
                },
                statusId: {
                    type: DataTypes.INTEGER,
                    allowNull: true,
                },
                status: {
                    type: DataTypes.STRING(20),
                    allowNull: true,
                },
                dateUpdated: {
                    type: DataTypes.STRING(10),
                    allowNull: true,
                },
                createdBy: {
                    type: DataTypes.STRING(20),
                    allowNull: true,
                },
                parsedAddedDate: {
                    type: DataTypes.DATE,
                    allowNull: true,
                },
                parsedLogDate: {
                    type: DataTypes.DATE,
                    allowNull: true,
                },
                loadDate: {
                    type: DataTypes.DATE,
                    allowNull: true,
                },
                createdAt: {
                    type: DataTypes.DATE,
                    allowNull: false,
                    defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
                },
                updatedAt: {
                    type: DataTypes.DATE,
                    allowNull: true,
                },
            },
            {
                sequelize,
                modelName: 'EwtLogs',
                tableName: 'ewt_logs',
                timestamps: true,
            }
        );

        return EwtLogs;
    }
}