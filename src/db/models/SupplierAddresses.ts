import {
    CreationOptional,
    DataTypes,
    InferAttributes,
    InferCreationAttributes,
    Model,
    Sequelize,
} from "sequelize";

export class SupplierAddresses extends Model<
    InferAttributes<SupplierAddresses>,
    InferCreationAttributes<SupplierAddresses>
> {
    declare id: CreationOptional<number>;
    declare supplierCode: string | null;
    declare addressName: string;
    declare addressLine1: string;
    declare addressLine2: string;
    declare addressLine3: string;
    declare country: string;
    declare state: string;
    declare city: string;
    declare zip: string;
    declare phoneCountryCode: string;
    declare phoneNumber: string;
    declare mobileCountryCode: string;
    declare mobileNumber: string;
    declare faxCountryCode: string;
    declare faxNumber: string;
    declare createdAt: CreationOptional<Date>;
    declare updatedAt: CreationOptional<Date>;
    declare deletedAt: CreationOptional<Date>;

    static initModel(sequelize: Sequelize): typeof SupplierAddresses {
        SupplierAddresses.init(
            {
                id: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    primaryKey: true,
                    autoIncrement: true,
                    allowNull: false,
                },
                supplierCode: {
                    type: DataTypes.STRING(20),
                    allowNull: true,
                },
                addressName: {
                    type: DataTypes.STRING,
                    allowNull: true,
                    // field: "address_name",
                },
                addressLine1: {
                    type: DataTypes.TEXT,
                    allowNull: true,
                    // field: "address_line_1",
                },
                addressLine2: {
                    type: DataTypes.TEXT,
                    allowNull: true,
                    // field: "address_line_2",
                },
                addressLine3: {
                    type: DataTypes.TEXT,
                    allowNull: true,
                    // field: "address_line_3",
                },
                country: {
                    type: DataTypes.STRING,
                    allowNull: true,
                    // field: "country",
                },
                state: {
                    type: DataTypes.STRING,
                    allowNull: true,
                    // field: "state",
                },
                city: {
                    type: DataTypes.STRING,
                    allowNull: true,
                    // field: "city",
                },
                zip: {
                    type: DataTypes.STRING,
                    allowNull: false,
                    // field: "zip",
                },
                phoneCountryCode: {
                    type: DataTypes.STRING,
                    allowNull: true,
                    // field: "phone_country_code",
                },
                phoneNumber: {
                    type: DataTypes.STRING,
                    allowNull: true,
                    // field: "phone_number",
                },
                mobileCountryCode: {
                    type: DataTypes.STRING,
                    allowNull: true,
                    // field: "mobile_country_code",
                },
                mobileNumber: {
                    type: DataTypes.STRING,
                    allowNull: true,
                    // field: "mobile_number",
                },
                faxCountryCode: {
                    type: DataTypes.STRING,
                    allowNull: true,
                    // field: "fax_country_code",
                },
                faxNumber: {
                    type: DataTypes.STRING,
                    allowNull: true,
                    // field: "fax_number",
                },
                createdAt: {
                    type: DataTypes.DATE,
                    allowNull: false,
                    // field: "created_at",
                    defaultValue: DataTypes.NOW,
                },
                updatedAt: {
                    type: DataTypes.DATE,
                    allowNull: true,
                    // field: "updated_at",
                    defaultValue: DataTypes.NOW,
                },
                deletedAt: {
                    type: DataTypes.DATE,
                    allowNull: true,
                    // field: "deleted_at",
                },
            },
            {
                sequelize,
                // tableName: "supplier_addresses",
                paranoid: true, // Enables soft deletes
            }
        );

        return SupplierAddresses;
    }
}