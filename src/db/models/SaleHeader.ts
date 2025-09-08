import {
    CreationOptional,
    DataTypes,
    InferAttributes,
    InferCreationAttributes,
    Model,
    Sequelize,
} from "sequelize";

export class SaleHeader extends Model<
    InferAttributes<SaleHeader>,
    InferCreationAttributes<SaleHeader>
> {
    declare id: CreationOptional<number>;
    declare saleTransDate: Date;
    declare storeCode: string;
    declare tillNo: string;
    declare saleType: number;
    declare saleTransNo: string;
    declare employeeCode: string;
    declare customerCode: string;
    declare saleTransTime: string;
    declare saleTotQty: number;
    declare saleNetVal: number;
    declare saleRecdVal: number;
    declare itemPackCount: number;
    declare createdAt: Date;
    declare updatedAt: CreationOptional<Date>;

    static initModel(sequelize: Sequelize): typeof SaleHeader {
        SaleHeader.init(
            {
                id: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    autoIncrement: true,
                    allowNull: false,
                    primaryKey: true,
                },
                saleTransDate: {
                    type: DataTypes.DATEONLY,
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
                employeeCode: {
                    type: DataTypes.STRING(20),
                    allowNull: false,
                },
                customerCode: {
                    type: DataTypes.STRING(20),
                    allowNull: false,
                },
                saleTransTime: {
                    type: DataTypes.TIME,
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
                saleRecdVal: {
                    type: DataTypes.FLOAT,
                    allowNull: false,
                },
                itemPackCount: {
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
                modelName: 'SaleHeader',
                tableName: 'sale_header',
                timestamps: true,
            }
        );

        return SaleHeader;
    }
}
