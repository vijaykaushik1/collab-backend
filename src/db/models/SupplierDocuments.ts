import {
    CreationOptional,
    DataTypes,
    InferAttributes,
    InferCreationAttributes,
    Model,
    Sequelize,
} from "sequelize";

export class SupplierDocuments extends Model<
    InferAttributes<SupplierDocuments>,
    InferCreationAttributes<SupplierDocuments>
> {
    declare id: CreationOptional<number>;
    declare supplierCode: string | null;
    declare documentName: string;
    declare expiryDate: Date;
    declare dateOfUpload: CreationOptional<Date>;
    declare fileName: string;
    declare uniqueDocumentName: string;
    declare createdAt: CreationOptional<Date>;
    declare updatedAt: CreationOptional<Date>;
    declare deletedAt: CreationOptional<Date | null>;

    static initModel(sequelize: Sequelize): typeof SupplierDocuments {
        SupplierDocuments.init(
            {
                id: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    primaryKey: true,
                    autoIncrement: true,
                    allowNull: false,
                },
                // supplierId: {
                //     type: DataTypes.INTEGER.UNSIGNED,
                //     allowNull: true,
                // },
                supplierCode: {
                    type: DataTypes.STRING(20),
                    allowNull: true,
                },
                documentName: {
                    type: DataTypes.STRING,
                    allowNull: false,
                    // field: "document_name",
                },
                fileName: {
                    type: DataTypes.STRING,
                    allowNull: false,
                    // field: "file_name",
                },
                expiryDate: {
                    type: DataTypes.DATE,
                    allowNull: false,
                    // field: "expiry_date",
                },
                dateOfUpload: {
                    type: DataTypes.DATE,
                    allowNull: false,
                    // field: "date_of_upload",
                    defaultValue: DataTypes.NOW,
                },
                uniqueDocumentName: {
                    type: DataTypes.STRING,
                    allowNull: false,
                    unique: true,
                    // field: "unique_document_name",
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
                // tableName: "supplier_documents",
                paranoid: true, // Enables soft deletes
            }
        );

        return SupplierDocuments;
    }
}
