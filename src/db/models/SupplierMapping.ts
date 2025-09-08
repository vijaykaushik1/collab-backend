import {
    CreationOptional,
    DataTypes,
    InferAttributes,
    InferCreationAttributes,
    Model,
    Sequelize,
} from "sequelize";

export class SupplierMapping extends Model<
    InferAttributes<SupplierMapping>,
    InferCreationAttributes<SupplierMapping>
> {
    declare id: CreationOptional<number>;
    declare supplierCode: string;
    declare primarySupplierCode: string;
    declare createdAt: CreationOptional<Date>;
    declare updatedAt: CreationOptional<Date>;
    declare deletedAt: CreationOptional<Date | null>;

    static initModel(sequelize: Sequelize): typeof SupplierMapping {
        SupplierMapping.init(
            {
                id: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    primaryKey: true,
                    autoIncrement: true,
                    allowNull: false,
                },
                supplierCode: {
                    type: DataTypes.STRING(20),
                },
                primarySupplierCode: {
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
                },
                deletedAt: {
                    type: DataTypes.DATE,
                    allowNull: true,
                },
            },
            {
                sequelize,
                tableName: "supplier_mapping",
                paranoid: true,
            }
        );

        return SupplierMapping;
    }
}
