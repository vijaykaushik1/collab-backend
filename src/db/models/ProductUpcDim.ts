import {
    CreationOptional,
    DataTypes,
    InferAttributes,
    InferCreationAttributes,
    Model,
    Sequelize,
} from "sequelize";

export class ProductUpcDim extends Model<
    InferAttributes<ProductUpcDim>,
    InferCreationAttributes<ProductUpcDim>
> {
    declare id: CreationOptional<number>;
    declare productCode: string | null;
    declare productUpcCode: string | null;
    declare productUpcType: string | null;
    declare createdAt: CreationOptional<Date>;
    declare updatedAt: CreationOptional<Date | null>;
    declare deletedAt: CreationOptional<Date | null>;

    static initModel(sequelize: Sequelize): typeof ProductUpcDim {
        ProductUpcDim.init(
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
                    field: "product_code",
                },
                productUpcCode: {
                    type: DataTypes.STRING(100),
                    allowNull: true,
                    field: "product_upc_code",
                    comment: "PRODUCT_UPC_CODE",
                },
                productUpcType: {
                    type: DataTypes.STRING(100),
                    allowNull: true,
                    field: "product_upc_type",
                    comment: "PRODUCT_UPC_TYPE",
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
                tableName: "product_upc_dim",
                paranoid: true, // Enables soft deletes
                // timestamps: true,
                underscored: true, // Matches snake_case in the database
            }
        );

        return ProductUpcDim;
    }
}
