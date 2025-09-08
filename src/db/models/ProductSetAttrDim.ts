import {
    CreationOptional,
    DataTypes,
    InferAttributes,
    InferCreationAttributes,
    Model,
    Sequelize,
} from "sequelize";

export class ProductSetAttrDim extends Model<
    InferAttributes<ProductSetAttrDim>,
    InferCreationAttributes<ProductSetAttrDim>
> {
    declare id: CreationOptional<number>;
    declare packCode: string | null;
    declare componentCode: string | null;
    declare createdAt: CreationOptional<Date>;
    declare updatedAt: CreationOptional<Date | null>;
    declare deletedAt: CreationOptional<Date | null>;

    static initModel(sequelize: Sequelize): typeof ProductSetAttrDim {
        ProductSetAttrDim.init(
            {
                id: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    autoIncrement: true,
                    primaryKey: true,
                    allowNull: false,
                },
                packCode: {
                    type: DataTypes.STRING(100),
                    allowNull: true,
                    comment: "product_code",
                },
                componentCode: {
                    type: DataTypes.STRING(100),
                    allowNull: true,
                    comment: "product_code",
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
                tableName: "product_set_attr_dim",
                paranoid: true, // Enables soft deletes
                timestamps: true,
                underscored: true, // Matches snake_case in the database
            }
        );

        return ProductSetAttrDim;
    }
}
