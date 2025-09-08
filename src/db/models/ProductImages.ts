import {
    CreationOptional,
    DataTypes,
    InferAttributes,
    InferCreationAttributes,
    Model,
    Sequelize,
} from "sequelize";

export class ProductImages extends Model<
    InferAttributes<ProductImages>,
    InferCreationAttributes<ProductImages>
> {
    declare id: CreationOptional<number>;
    declare productCode: string | null;
    declare image: string;
    declare isDefault: boolean;

    declare createdAt: CreationOptional<Date>;
    declare updatedAt: CreationOptional<Date>;
    declare deletedAt: Date | null;

    static initModel(sequelize: Sequelize): typeof ProductImages {
        ProductImages.init(
            {
                id: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    autoIncrement: true,
                    allowNull: false,
                    primaryKey: true,
                },
                productCode: {
                    type: DataTypes.STRING(100),
                    allowNull: true,
                    references: {
                        model: 'product_masters',
                        key: 'product_code',
                    },
                    onUpdate: "CASCADE",
                    onDelete: "SET NULL",
                },
                image: {
                    type: DataTypes.STRING(255),
                    allowNull: false,
                },
                isDefault: {
                    type: DataTypes.BOOLEAN,
                    allowNull: false,
                    defaultValue: false,
                },
                createdAt: {
                    type: DataTypes.DATE,
                    allowNull: false,
                },
                updatedAt: {
                    type: DataTypes.DATE,
                    allowNull: true,
                },
                deletedAt: {
                    type: DataTypes.DATE,
                    allowNull: true,
                },
            },
            {
                sequelize,
                paranoid: true
            }
        );

        return ProductImages;
    }
}
