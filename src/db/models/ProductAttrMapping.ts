import {
    CreationOptional,
    DataTypes,
    InferAttributes,
    InferCreationAttributes,
    Model,
    Sequelize,
} from "sequelize";

export class ProductAttrMapping extends Model<
    InferAttributes<ProductAttrMapping>,
    InferCreationAttributes<ProductAttrMapping>
> {
    declare id: CreationOptional<number>;
    declare productCode: string;
    declare productAttrId: number | null;
    declare createdAt: CreationOptional<Date>;
    declare updatedAt: CreationOptional<Date | null>;
    declare deletedAt: CreationOptional<Date | null>;

    static initModel(sequelize: Sequelize): typeof ProductAttrMapping {
        ProductAttrMapping.init(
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
                productAttrId: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    allowNull: true,
                    // comment: "product_attr_master table id",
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
                tableName: "product_attr_mapping",
                paranoid: true, // Enables soft deletes
                timestamps: true,
                underscored: true, // Matches snake_case in the database
            }
        );

        return ProductAttrMapping;
    }
}
