'use strict';

const DataTypes = require("sequelize").DataTypes;
/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('supplier_documents', {
            id: {
                type: DataTypes.INTEGER.UNSIGNED,
                primaryKey: true,
                autoIncrement: true,
                allowNull: false,
                field: "id",
            },
            // supplierId: {
            //     type: DataTypes.INTEGER.UNSIGNED,
            //     allowNull: true,
            //     field: "supplier_id",
            //     references: {
            //         model: "supplier_masters",
            //         key: "id",
            //     },
            //     onUpdate: "CASCADE",
            //     onDelete: "SET NULL",
            // },
            supplierCode: {
                type: DataTypes.STRING(20),
                allowNull: true,
                field: "supplier_code"
            },
            documentName: {
                type: DataTypes.STRING,
                allowNull: false,
                field: 'document_name'
            },
            expiryDate: {
                type: DataTypes.DATE,
                allowNull: false,
                field: 'expiry_date'
            },
            dateOfUpload: {
                type: DataTypes.DATE,
                allowNull: false,
                defaultValue: DataTypes.NOW,
                field: 'date_of_upload'
            },
            fileName: {
                type: DataTypes.STRING,
                allowNull: false,
                field: 'file_name'
            },
            uniqueDocumentName: {
                type: DataTypes.STRING,
                allowNull: false,
                field: 'unique_document_name'
            },
            createdAt: {
                allowNull: false,
                type: DataTypes.DATE,
                defaultValue: DataTypes.NOW,
                field: 'created_at'
            },
            updatedAt: {
                type: DataTypes.DATE,
                allowNull: true,
                defaultValue: Sequelize.literal("CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP"),
                field: 'updated_at'
            },
            deletedAt: {
                type: DataTypes.DATE,
                allowNull: true,
                field: 'deleted_at'
            }
        });
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.dropTable('supplier_documents');
    }
};