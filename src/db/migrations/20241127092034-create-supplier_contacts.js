'use strict';

const DataTypes = require("sequelize").DataTypes;
/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('supplier_contacts', {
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
            typeOfContact: {
                type: DataTypes.STRING,
                allowNull: false,
                field: 'type_of_contact'
            },
            contactName: {
                type: DataTypes.STRING,
                allowNull: false,
                field: 'contact_name'
            },
            countryCode: {
                type: DataTypes.STRING,
                allowNull: false,
                field: 'country_code'
            },
            mobileNumber: {
                type: DataTypes.STRING,
                allowNull: false,
                field: 'mobile_number'
            },
            email: {
                type: DataTypes.STRING,
                allowNull: false,
                field: 'email'
            },
            notificationStatus: {
                type: DataTypes.BOOLEAN,
                defaultValue: true,
                allowNull: true,
                field: 'notification_status'
            },
            createdAt: {
                type: DataTypes.DATE,
                allowNull: false,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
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
        await queryInterface.dropTable('supplier_contacts');
    }
};
