import {
    CreationOptional,
    DataTypes,
    InferCreationAttributes,
    InferAttributes,
    Model,
    Sequelize,
} from "sequelize";

export class BillCreditApplications extends Model<
    InferAttributes<BillCreditApplications>,
    InferCreationAttributes<BillCreditApplications>
> {
    declare id: CreationOptional<number>;
    declare poNumber: string;
    declare billNumber: string;
    declare date: Date;
    declare supplierCode: string;
    declare department: string;
    declare debitMemoNo: CreationOptional<string>;
    declare deductionType: CreationOptional<string>;
    declare storeCode: CreationOptional<string>;
    declare billDueDate: CreationOptional<Date>;
    declare billReferenceNo: CreationOptional<string>;
    declare amountDeducted: CreationOptional<number>;
    declare amountRemaining: CreationOptional<number>;
    declare billDate: CreationOptional<Date>;
    declare billAmount: CreationOptional<number>;
    declare internalId: CreationOptional<number>;
    declare dateApplied: CreationOptional<Date>;
    declare remarks: CreationOptional<string>;
    declare otherReference: CreationOptional<string>;
    declare createdAt: Date;
    declare updatedAt: CreationOptional<Date>;

    static initModel(sequelize: Sequelize): typeof BillCreditApplications {
        BillCreditApplications.init(
            {
                id: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    autoIncrement: true,
                    allowNull: false,
                    primaryKey: true,
                },
                poNumber: {
                    type: DataTypes.STRING(20),
                    allowNull: false,
                },
                billNumber: {
                    type: DataTypes.STRING(100),
                    allowNull: false,
                },
                date: {
                    type: DataTypes.DATEONLY,
                    allowNull: false,
                },
                supplierCode: {
                    type: DataTypes.STRING(20),
                    allowNull: false,
                },
                department: {
                    type: DataTypes.STRING,
                    allowNull: false,
                },
                debitMemoNo: {
                    type: DataTypes.STRING(100),
                    allowNull: true,
                },
                deductionType: {
                    type: DataTypes.STRING,
                    allowNull: true,
                },
                storeCode: {
                    type: DataTypes.STRING(20),
                    allowNull: true,
                },
                billDueDate: {
                    type: DataTypes.DATEONLY,
                    allowNull: true,
                },
                billReferenceNo: {
                    type: DataTypes.STRING,
                    allowNull: true,
                },
                amountDeducted: {
                    type: DataTypes.FLOAT,
                    allowNull: true,
                },
                amountRemaining: {
                    type: DataTypes.FLOAT,
                    allowNull: true,
                },
                billDate: {
                    type: DataTypes.DATEONLY,
                    allowNull: true,
                },
                billAmount: {
                    type: DataTypes.FLOAT,
                    allowNull: true,
                },
                internalId: {
                    type: DataTypes.BIGINT,
                    allowNull: true,
                },
                dateApplied: {
                    type: DataTypes.DATE,
                    allowNull: true,
                },
                remarks: {
                    type: DataTypes.TEXT,
                    allowNull: true,
                },
                otherReference: {
                    type: DataTypes.TEXT,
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
            },
            {
                sequelize,
                modelName: 'BillCreditApplications',
                tableName: 'bill_credit_applications',
                timestamps: true,
            }
        );

        return BillCreditApplications;
    }
}