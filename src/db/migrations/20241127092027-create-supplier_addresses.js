'use strict';

const { type } = require("os");

const DataTypes = require("sequelize").DataTypes;
/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('supplier_addresses', {
            id: {
                type: DataTypes.INTEGER.UNSIGNED,
                primaryKey: true,
                autoIncrement: true,
                allowNull: false,
                field: "id",
            },
            supplierCode: {
                type: DataTypes.STRING(20),
                allowNull: true,
                field: "supplier_code"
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
            addressName: {
                type: DataTypes.STRING,
                allowNull: true,
                field: "address_name",
            },
            addressLine1: {
                type: DataTypes.TEXT(),
                allowNull: true,
                field: "address_line1",
            },
            addressLine2: {
                type: DataTypes.TEXT(),
                allowNull: true,
                field: "address_line2",
            },
            addressLine3: {
                type: DataTypes.TEXT(),
                allowNull: true,
                field: "address_line3",
            },
            country: {
                type: DataTypes.STRING,
                allowNull: true,
                field: "country",
            },
            state: {
                type: DataTypes.STRING,
                allowNull: true,
                field: "state",
            },
            city: {
                type: DataTypes.STRING,
                allowNull: true,
                field: "city",
            },
            zip: {
                type: DataTypes.STRING,
                allowNull: false,
                field: "zip",
            },
            phoneCountryCode: {
                type: DataTypes.STRING,
                field: "phone_country_code",
                allowNull: true,
            },
            phoneNumber: {
                type: DataTypes.STRING,
                field: "phone_number",
                allowNull: true,
            },
            mobileCountryCode: {
                type: DataTypes.STRING,
                field: "mobile_country_code",
                allowNull: true,
            },
            mobileNumber: {
                type: DataTypes.STRING,
                field: "mobile_number",
                allowNull: true,
            },
            faxCountryCode: {
                type: DataTypes.STRING,
                field: "fax_country_code",
                allowNull: true,
            },
            faxNumber: {
                type: DataTypes.STRING,
                field: "fax_number",
                allowNull: true,
            },
            createdAt: {
                type: DataTypes.DATE,
                allowNull: false,
                field: "created_at",
                defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
            },
            updatedAt: {
                type: DataTypes.DATE,
                allowNull: true,
                field: "updated_at",
                defaultValue: Sequelize.literal("CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP"),
            },
            deletedAt: {
                type: DataTypes.DATE,
                allowNull: true,
                field: "deleted_at",
            },
        });
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.dropTable('supplier_addresses');
    }
};
