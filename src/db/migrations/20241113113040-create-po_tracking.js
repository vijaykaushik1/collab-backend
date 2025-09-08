'use strict';

const DataTypes = require("sequelize").DataTypes;
/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('po_tracking', {
            // id: {
            //     type: DataTypes.INTEGER.UNSIGNED,
            //     primaryKey: true,
            //     autoIncrement: true,
            //     allowNull: false,
            //     field: "id",
            // },
            poNumber: {
                type: DataTypes.STRING(20),
                field: "po_number",
                allowNull: false,
                primaryKey: true,
            },
            status: {
                type: DataTypes.ENUM(
                    'created',
                    'confirmed',
                    'scheduled_created',
                    'scheduled_approved',
                    'invoiced',
                    'asn',
                    'delivered',
                    'payment'
                ),
                allowNull: false,
                primaryKey: true,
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
                defaultValue: Sequelize.literal("CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP"), // Auto-update on update
            },          
        });
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.dropTable('po_tracking');
    }
};
