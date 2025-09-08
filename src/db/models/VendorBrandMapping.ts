import {
    CreationOptional,
    DataTypes,
    InferAttributes,
    InferCreationAttributes,
    Model,
    Sequelize,
} from "sequelize";

export class VendorBrandMapping extends Model<
    InferAttributes<VendorBrandMapping>,
    InferCreationAttributes<VendorBrandMapping>
> {
    declare id: CreationOptional<number>;
    declare vendorCode: string | null;
    declare brandId: string | null;
    declare createdAt: CreationOptional<Date>;
    declare updatedAt: CreationOptional<Date | null>;
    declare deletedAt: CreationOptional<Date | null>;

    static initModel(sequelize: Sequelize): typeof VendorBrandMapping {
        VendorBrandMapping.init(
            {
                id: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    autoIncrement: true,
                    primaryKey: true,
                    allowNull: false,
                },
                vendorCode: {
                    type: DataTypes.STRING(20)
                },
                brandId: {
                    type: DataTypes.STRING(20),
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
                tableName: "vendor_brand_mapping",
                paranoid: true, // Enables soft deletes                
            }
        );
        return VendorBrandMapping;
    }
}
