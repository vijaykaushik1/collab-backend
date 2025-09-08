import {
    CreationOptional,
    DataTypes,
    InferAttributes,
    InferCreationAttributes,
    Model,
    Sequelize,
} from "sequelize";

export class SupplierContacts extends Model<
    InferAttributes<SupplierContacts>,
    InferCreationAttributes<SupplierContacts>
> {
    declare id: CreationOptional<number>;
    declare supplierCode: string | null;
    declare typeOfContact: string | null;
    declare contactName: string | null;
    declare countryCode: string | null;
    declare mobileNumber: string | null;
    declare email: string | null;
    declare notificationStatus: boolean | null;
    declare createdAt: CreationOptional<Date | null>;
    declare updatedAt: CreationOptional<Date | null>;
    declare deletedAt: CreationOptional<Date | null>;

    static initModel(sequelize: Sequelize): typeof SupplierContacts {
        SupplierContacts.init(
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
                typeOfContact: {
                    type: DataTypes.STRING,
                    allowNull: false,
                    // field: "type_of_contact",
                },
                contactName: {
                    type: DataTypes.STRING,
                    allowNull: false,
                    // field: "contact_name",
                },
                countryCode: {
                    type: DataTypes.STRING,
                    allowNull: false,
                    // field: "country_code",
                },
                mobileNumber: {
                    type: DataTypes.STRING,
                    allowNull: false,
                    // field: "mobile_number",
                },
                email: {
                    type: DataTypes.STRING,
                    allowNull: false,
                    // field: "email",
                },
                notificationStatus: {
                    type: DataTypes.BOOLEAN,
                    defaultValue: true,
                    allowNull: true,
                    // field: 'notification_status'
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
                // tableName: "supplier_contacts",
                paranoid: true, // Enables soft deletes
            }
        );

        return SupplierContacts;
    }
}