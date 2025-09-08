import {
    CreationOptional,
    DataTypes,
    InferAttributes,
    InferCreationAttributes,
    Model,
    Sequelize,
} from "sequelize";

export class VendorAllowance extends Model<
    InferAttributes<VendorAllowance>,
    InferCreationAttributes<VendorAllowance>
> {
    declare id: CreationOptional<number>;
    declare allowanceId: number | null;
    declare supplierCode: string | null;
    declare allowancePer: number;
    declare allowanceAmount: number;
    declare createdAt: CreationOptional<Date>;
    declare updatedAt: CreationOptional<Date | null>;
    declare deletedAt: CreationOptional<Date | null>;

    static initModel(sequelize: Sequelize): typeof VendorAllowance {
        VendorAllowance.init(
            {
                id: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    autoIncrement: true,
                    primaryKey: true,
                    allowNull: false,
                },
                allowanceId: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    allowNull: true,
                },
                supplierCode: {
                    type: DataTypes.STRING(20),
                    allowNull: true,
                    comment: "supplier_masters tables supplier_code",
                },
                allowancePer: {
                    type: DataTypes.FLOAT,
                    allowNull: false,
                },
                allowanceAmount: {
                    type: DataTypes.FLOAT,
                    allowNull: false,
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
                // tableName: "vendor_allowances",
                paranoid: true, // Enables soft deletes
                // timestamps: true,
                underscored: true, // Matches snake_case in the database
            }
        );

        return VendorAllowance;
    }
}
