import {
    CreationOptional,
    DataTypes,
    InferCreationAttributes,
    InferAttributes,
    Model,
    Sequelize,
} from "sequelize";

export class BillCreditNotes extends Model<
    InferAttributes<BillCreditNotes>,
    InferCreationAttributes<BillCreditNotes>
> {
    declare id: CreationOptional<number>;
    declare internalId: number;
    declare lineId: number;
    declare subsidiary: CreationOptional<string>;
    declare date: Date;
    declare supplierCode: string;
    declare subsidiaryAddress: CreationOptional<string>;
    declare reportingClass: CreationOptional<string>;
    declare storeCode: string;
    declare debitMemoNo: string;
    declare taxItem: CreationOptional<string>;
    declare transactionType: CreationOptional<string>;
    declare department: CreationOptional<string>;
    declare subDepartment: CreationOptional<string>;
    declare item: CreationOptional<string>;
    declare description: CreationOptional<string>;
    declare quantity: number;
    declare units: CreationOptional<string>;
    declare rate: number;
    declare vatExAmount: CreationOptional<number>;
    declare account: CreationOptional<number>;
    declare vat: CreationOptional<number>;
    declare wtax: CreationOptional<number>;
    declare netAmount: number;
    declare createdAt: Date;
    declare updatedAt: CreationOptional<Date>;

    static initModel(sequelize: Sequelize): typeof BillCreditNotes {
        BillCreditNotes.init(
            {
                id: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    autoIncrement: true,
                    allowNull: false,
                    primaryKey: true,
                },
                internalId: {
                    type: DataTypes.BIGINT,
                    allowNull: false,
                },
                lineId: {
                    type: DataTypes.BIGINT,
                    allowNull: false,
                },
                subsidiary: {
                    type: DataTypes.TEXT,
                    allowNull: true,
                },
                date: {
                    type: DataTypes.DATEONLY,
                    allowNull: false,
                },
                supplierCode: {
                    type: DataTypes.STRING(20),
                    allowNull: false,
                },
                subsidiaryAddress: {
                    type: DataTypes.TEXT,
                    allowNull: true,
                },
                reportingClass: {
                    type: DataTypes.STRING(265),
                    allowNull: true,
                },
                storeCode: {
                    type: DataTypes.STRING(20),
                    allowNull: false,
                },
                debitMemoNo: {
                    type: DataTypes.TEXT,
                    allowNull: false,
                },
                taxItem: {
                    type: DataTypes.STRING(265),
                    allowNull: true,
                },
                transactionType: {
                    type: DataTypes.STRING(265),
                    allowNull: true,
                },
                department: {
                    type: DataTypes.STRING(265),
                    allowNull: true,
                },
                subDepartment: {
                    type: DataTypes.STRING(265),
                    allowNull: true,
                },
                item: {
                    type: DataTypes.STRING(250),
                    allowNull: true,
                },
                description: {
                    type: DataTypes.TEXT,
                    allowNull: true,
                },
                quantity: {
                    type: DataTypes.FLOAT,
                    allowNull: false,
                },
                units: {
                    type: DataTypes.STRING(100),
                    allowNull: true,
                },
                rate: {
                    type: DataTypes.FLOAT,
                    allowNull: false,
                },
                vatExAmount: {
                    type: DataTypes.FLOAT,
                    allowNull: true,
                },
                account: {
                    type: DataTypes.TEXT,
                    allowNull: true,
                },
                vat: {
                    type: DataTypes.FLOAT,
                    allowNull: true,
                },
                wtax: {
                    type: DataTypes.FLOAT,
                    allowNull: true,
                },
                netAmount: {
                    type: DataTypes.FLOAT,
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
            },
            {
                sequelize,
                modelName: 'BillCreditNotes',
                tableName: 'bill_credit_notes',
                timestamps: true,
            }
        );

        return BillCreditNotes;
    }
}
