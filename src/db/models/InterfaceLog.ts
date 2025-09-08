import {
    CreationOptional,
    DataTypes,
    InferAttributes,
    InferCreationAttributes,
    Model,
    Sequelize,
} from "sequelize";
import config from '../../config/global.constants';
const { FILE_PROCESSING_TYPE: { DAILY, INTRA_DAY } } = config;

export class InterfaceLog extends Model<
    InferAttributes<InterfaceLog>,
    InferCreationAttributes<InterfaceLog>
> {
    declare id: CreationOptional<number>;
    declare fileName: string;
    declare interfaceFileName: string;
    declare interfaceType: typeof DAILY | typeof INTRA_DAY;
    declare fileProcessingDateTime: Date | null;
    declare fileCompletionDateTime: Date | null;
    declare noOfRowsRead: number | null;
    declare noOfRowsProcessed: number | null;
    declare noOfRowsRejected: number | null;
    declare s3PoPath: string;
    declare comparedFileName: string | null;
    declare isFileIdentical: boolean | null;
    declare description: string | null;
    declare createdAt: CreationOptional<Date>;
    declare updatedAt: CreationOptional<Date | null>;
    declare deletedAt: CreationOptional<Date | null>;

    static initModel(sequelize: Sequelize): typeof InterfaceLog {
        InterfaceLog.init(
            {
                id: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    autoIncrement: true,
                    primaryKey: true,
                    allowNull: false,
                },
                fileName: {
                    type: DataTypes.STRING,
                    allowNull: false,
                },
                interfaceFileName: {
                    type: DataTypes.STRING,
                    allowNull: false,
                },
                interfaceType: {
                    type: DataTypes.ENUM(DAILY, INTRA_DAY),
                    allowNull: false,
                },
                fileProcessingDateTime: {
                    type: DataTypes.DATE,
                    allowNull: true,
                },
                fileCompletionDateTime: {
                    type: DataTypes.DATE,
                    allowNull: true,
                },
                noOfRowsRead: {
                    type: DataTypes.INTEGER,
                    allowNull: true,
                },
                noOfRowsProcessed: {
                    type: DataTypes.INTEGER,
                    allowNull: true,
                },
                noOfRowsRejected: {
                    type: DataTypes.INTEGER,
                    allowNull: true,
                },
                s3PoPath: {
                    type: DataTypes.STRING,
                    allowNull: false,
                },
                comparedFileName: {
                    type: DataTypes.STRING,
                    allowNull: true,
                },
                isFileIdentical: {
                    type: DataTypes.BOOLEAN,
                    defaultValue: false,
                    allowNull: true,
                },
                description: {
                    type: DataTypes.STRING,
                    allowNull: true,
                },
                createdAt: {
                    type: DataTypes.DATE,
                    allowNull: false,
                    defaultValue: DataTypes.NOW,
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
                tableName: "interface_logs",
                paranoid: true, // Enables soft deletes
                timestamps: true,
                underscored: true, // Matches snake_case in the database
            }
        );

        return InterfaceLog;
    }
}
