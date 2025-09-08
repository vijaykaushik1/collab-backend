import {
    CreationOptional,
    DataTypes,
    InferAttributes,
    InferCreationAttributes,
    Model,
    Sequelize,
} from "sequelize";

export class SaleLine extends Model<
    InferAttributes<SaleLine>,
    InferCreationAttributes<SaleLine>
> {
    declare id: CreationOptional<number>;
    declare saleTransDate: Date;
    declare storeCode: string;
    declare tillNo: string;
    declare saleType: number;
    declare saleTransNo: string;
    declare saleLineNo: number;
    declare saleLineType: number;
    declare productCode: string;
    declare barCode: string;
    declare employeeCode: string;
    declare saleTotQty: number;
    declare saleNetVal: number;
    declare actualProductPrice: number;
    declare productPrice: number;
    declare productCost: number;
    declare discountTypeCode: CreationOptional<string>;
    declare discountReasonCode: CreationOptional<string>;
    declare saleDiscVal: CreationOptional<number>;
    declare retReasonCode: CreationOptional<string>;
    declare saleOverrideFlg: boolean;
    declare saleStatusFlg: boolean;
    declare loadDate: Date;
    declare extendedPriceValue: number;
    declare vatValue: number;
    declare createdAt: CreationOptional<Date>;
    declare updatedAt: CreationOptional<Date>;

    static initModel(sequelize: Sequelize): typeof SaleLine {
        SaleLine.init(
            {
                id: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    autoIncrement: true,
                    allowNull: false,
                    primaryKey: true,
                },
                saleTransDate: {
                    type: DataTypes.DATE,
                    allowNull: false,
                },
                storeCode: {
                    type: DataTypes.STRING(20),
                    allowNull: false,
                },
                tillNo: {
                    type: DataTypes.STRING(20),
                    allowNull: false,
                },
                saleType: {
                    type: DataTypes.INTEGER,
                    allowNull: false,
                },
                saleTransNo: {
                    type: DataTypes.STRING(20),
                    allowNull: false,
                },
                saleLineNo: {
                    type: DataTypes.INTEGER,
                    allowNull: false,
                },
                saleLineType: {
                    type: DataTypes.INTEGER,
                    allowNull: false,
                },
                productCode: {
                    type: DataTypes.STRING(20),
                    allowNull: false,
                },
                barCode: {
                    type: DataTypes.STRING(30),
                    allowNull: false,
                },
                employeeCode: {
                    type: DataTypes.STRING(20),
                    allowNull: false,
                },
                saleTotQty: {
                    type: DataTypes.FLOAT,
                    allowNull: false,
                },
                saleNetVal: {
                    type: DataTypes.FLOAT,
                    allowNull: false,
                },
                actualProductPrice: {
                    type: DataTypes.FLOAT,
                    allowNull: false,
                },
                productPrice: {
                    type: DataTypes.FLOAT,
                    allowNull: false,
                },
                productCost: {
                    type: DataTypes.FLOAT,
                    allowNull: false,
                },
                discountTypeCode: {
                    type: DataTypes.STRING(20),
                    allowNull: true,
                },
                discountReasonCode: {
                    type: DataTypes.STRING(20),
                    allowNull: true,
                },
                saleDiscVal: {
                    type: DataTypes.FLOAT,
                    allowNull: true,
                },
                retReasonCode: {
                    type: DataTypes.STRING(20),
                    allowNull: true,
                },
                saleOverrideFlg: {
                    type: DataTypes.BOOLEAN,
                    allowNull: false,
                    defaultValue: false,
                },
                saleStatusFlg: {
                    type: DataTypes.BOOLEAN,
                    allowNull: false,
                    defaultValue: true,
                },
                loadDate: {
                    type: DataTypes.DATE,
                    allowNull: false,
                },
                extendedPriceValue: {
                    type: DataTypes.FLOAT,
                    allowNull: false,
                },
                vatValue: {
                    type: DataTypes.FLOAT,
                    allowNull: false,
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
                modelName: 'SaleLine',
                tableName: 'sale_line',
                timestamps: true,
            }
        );

        return SaleLine;
    }
}
