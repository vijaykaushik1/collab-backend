import {
    CreationOptional,
    DataTypes,
    InferAttributes,
    InferCreationAttributes,
    Model,
    Sequelize,
} from "sequelize";

export class VendorProductDiscount extends Model<
    InferAttributes<VendorProductDiscount>,
    InferCreationAttributes<VendorProductDiscount>
> {
    declare id: CreationOptional<number>;
    declare productCode: string | null;
    declare vendorCode: string | null;
    declare discountId: number | null;
    declare productDiscountLevel: boolean;
    declare productDiscountSeq: number;
    declare productDiscountValue: number;
    declare productDiscountPer: number;
    declare productDiscountValidFrom: Date | null;
    declare productDiscountValidTo: Date | null;
    declare createdAt: CreationOptional<Date>;
    declare updatedAt: CreationOptional<Date | null>;
    declare deletedAt: CreationOptional<Date | null>;

    static initModel(sequelize: Sequelize): typeof VendorProductDiscount {
        VendorProductDiscount.init(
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
                vendorCode: {
                    type: DataTypes.STRING(20),
                    allowNull: true,
                    comment: "Vendor_code/supplier_code",
                },
                discountId: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    allowNull: true,
                    comment: "PRODUCT_DISCOUNT_TYPE",
                },
                productDiscountLevel: {
                    type: DataTypes.BOOLEAN,
                    allowNull: false,
                },
                productDiscountSeq: {
                    type: DataTypes.INTEGER,
                    allowNull: false,
                },
                productDiscountValue: {
                    type: DataTypes.FLOAT,
                    allowNull: false,
                },
                productDiscountPer: {
                    type: DataTypes.FLOAT,
                    allowNull: false,
                    defaultValue: false,
                },
                productDiscountValidFrom: {
                    type: DataTypes.DATE,
                    allowNull: true,
                    defaultValue: null,
                },
                productDiscountValidTo: {
                    type: DataTypes.DATE,
                    allowNull: true,
                    defaultValue: null,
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
                tableName: "vendor_product_discount",
                paranoid: true, // Enables soft deletes
                timestamps: true,
                underscored: true, // Matches snake_case in the database
            }
        );

        return VendorProductDiscount;
    }
}
