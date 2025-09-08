import {
    CreationOptional,
    DataTypes,
    InferAttributes,
    InferCreationAttributes,
    Model,
    Sequelize,
} from "sequelize";

export class ProductSecondaryVendorDim extends Model<
    InferAttributes<ProductSecondaryVendorDim>,
    InferCreationAttributes<ProductSecondaryVendorDim>
> {
    declare id: CreationOptional<number>;
    declare primaryVendorCode: string | null;
    declare secondaryVendorCode: string | null;
    declare storeCode: string | null;
    declare productCode: string | null;
    declare dateCreated: Date | null;
    declare createdAt: CreationOptional<Date>;
    declare updatedAt: CreationOptional<Date | null>;
    declare deletedAt: CreationOptional<Date | null>;

    static initModel(sequelize: Sequelize): typeof ProductSecondaryVendorDim {
        ProductSecondaryVendorDim.init(
            {
                id: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    autoIncrement: true,
                    primaryKey: true,
                    allowNull: false,
                },
                primaryVendorCode: {
                    type: DataTypes.STRING(20),
                    allowNull: true,
                },
                secondaryVendorCode: {
                    type: DataTypes.STRING(20),
                    allowNull: true,
                },
                storeCode: {
                    type: DataTypes.STRING(20),
                    allowNull: true,
                    comment: "LOCATION",
                    references: {
                        model: "store_masters",
                        key: "store_code",
                    },
                    onUpdate: "CASCADE",
                    onDelete: "SET NULL",
                },
                productCode: {
                    type: DataTypes.STRING(100),
                    allowNull: true,
                },
                dateCreated: {
                    type: DataTypes.DATE,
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
                tableName: "product_secondary_vendor_dim",
                paranoid: true, // Enables soft deletes
                timestamps: true,
                underscored: true, // Matches snake_case in the database
            }
        );

        return ProductSecondaryVendorDim;
    }
}
