import {
    CreationOptional,
    DataTypes,
    InferAttributes,
    InferCreationAttributes,
    Model,
    Sequelize,
} from "sequelize";

export class ProductVendorAllowance extends Model<
    InferAttributes<ProductVendorAllowance>,
    InferCreationAttributes<ProductVendorAllowance>
> {
    declare id: CreationOptional<number>;
    declare productCode: string;
    declare supplierCode: string;
    declare storeCode: string;
    declare vendorAllowance: boolean;
    declare skuAllowance: boolean;
    declare allowanceId: number;
    declare allowanceAmount: number;
    declare allowancePercentage: number;
    declare allowanceValidFrom: Date | null;
    declare allowanceValidTo: Date | null;
    declare allowanceImpactId: number;
    declare createdAt: CreationOptional<Date>;
    declare updatedAt: CreationOptional<Date | null>;
    declare deletedAt: CreationOptional<Date | null>;

    static initModel(sequelize: Sequelize): typeof ProductVendorAllowance {
        ProductVendorAllowance.init(
            {
                id: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    autoIncrement: true,
                    primaryKey: true,
                    allowNull: false,
                },
                productCode: {
                    type: DataTypes.STRING(100),
                    allowNull: false,
                },
                supplierCode: {
                    type: DataTypes.STRING(20),
                    allowNull: false,
                    comment: "supplier_masters tables supplier_code",
                },
                storeCode: {
                    type: DataTypes.STRING(20),
                    allowNull: false,
                    comment: "LOCATION_CODE",
                },
                vendorAllowance: {
                    type: DataTypes.BOOLEAN,
                    allowNull: false,
                    defaultValue: false,
                },
                skuAllowance: {
                    type: DataTypes.BOOLEAN,
                    allowNull: false,
                    defaultValue: false,
                },
                allowanceId: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    allowNull: false,
                    comment: "ALLOWANCE_TYPE / ALLOWANCE_COMMENTS",
                },
                allowanceAmount: {
                    type: DataTypes.FLOAT,
                    allowNull: true,
                },
                allowancePercentage: {
                    type: DataTypes.FLOAT,
                    allowNull: true,
                },
                allowanceValidFrom: {
                    type: DataTypes.DATE,
                    allowNull: true,
                },
                allowanceValidTo: {
                    type: DataTypes.DATE,
                    allowNull: true,
                },
                allowanceImpactId: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    allowNull: false,
                    comment: "allowance_impact table",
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
                    // onUpdate: Sequelize.literal("CURRENT_TIMESTAMP"),
                },
                deletedAt: {
                    type: DataTypes.DATE,
                    allowNull: true,
                },
            },
            {
                sequelize,
                tableName: "product_vendor_allowance",
                paranoid: true, // Enables soft deletes
                timestamps: true,
                underscored: true, // Matches snake_case in the database
            }
        );

        return ProductVendorAllowance;
    }
}

export default ProductVendorAllowance;