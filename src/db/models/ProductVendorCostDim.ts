import {
    CreationOptional,
    DataTypes,
    InferAttributes,
    InferCreationAttributes,
    Model,
    Sequelize,
} from "sequelize";

export class ProductVendorCostDim extends Model<
    InferAttributes<ProductVendorCostDim>,
    InferCreationAttributes<ProductVendorCostDim>
> {
    declare id: CreationOptional<number>;
    declare productCode: string | null;
    declare supplierCode: string | null;
    declare storeCode: string | null;
    declare vendorCost: number | null;
    declare allowancePercentage: number | null;
    declare orderableFlag: boolean;
    declare vendorCostBuyingOum: number | null;
    declare createdAt: CreationOptional<Date>;
    declare updatedAt: CreationOptional<Date | null>;
    declare deletedAt: CreationOptional<Date | null>;

    static initModel(sequelize: Sequelize): typeof ProductVendorCostDim {
        ProductVendorCostDim.init(
            {
                id: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    autoIncrement: true,
                    primaryKey: true,
                    allowNull: false,
                },
                productCode: {
                    type: DataTypes.STRING(100),
                    allowNull: true,
                },
                supplierCode: {
                    type: DataTypes.STRING(20),
                    allowNull: true,
                    comment: "supplier_masters tables supplier_code",
                },
                storeCode: {
                    type: DataTypes.STRING(20),
                    allowNull: true,
                    comment: "LOCATION_CODE",
                },
                vendorCost: {
                    type: DataTypes.FLOAT,
                    allowNull: true,
                },
                allowancePercentage: {
                    type: DataTypes.FLOAT,
                    allowNull: true,
                },
                orderableFlag: {
                    type: DataTypes.BOOLEAN,
                    allowNull: false,
                    defaultValue: false,
                },
                vendorCostBuyingOum: {
                    type: DataTypes.FLOAT,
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
                    defaultValue: null,
                },
                deletedAt: {
                    type: DataTypes.DATE,
                    allowNull: true,
                },
            },
            {
                sequelize,
                tableName: "product_vendor_cost_dim",
                paranoid: true, // Enables soft deletes
                underscored: true, // Matches snake_case in the database
            }
        );

        return ProductVendorCostDim;
    }
}
