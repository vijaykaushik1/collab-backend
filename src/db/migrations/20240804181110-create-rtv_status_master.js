'use strict';
const DataTypes = require("sequelize").DataTypes;
/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('rtv_status_master', {
            id: {
                type: DataTypes.INTEGER.UNSIGNED,
                primaryKey: true,
                autoIncrement: true,
                allowNull: false,
                field: "id",
            },
            code: {
                type: DataTypes.CHAR(5),
                field: "code",
                allowNull: false,
            },
            description: {
                type: DataTypes.TEXT,
                field: "description",
                allowNull: false,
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
                onUpdate: Sequelize.literal("CURRENT_TIMESTAMP"),
                field: "updated_at",
            },
            deletedAt: {
                type: DataTypes.DATE,
                allowNull: true,
                field: "deleted_at",
            },
        });
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.dropTable('rtv_status_master');
    }
};
