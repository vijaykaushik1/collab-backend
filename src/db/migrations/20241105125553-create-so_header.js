'use strict';

const { type } = require("os");

const DataTypes = require("sequelize").DataTypes;
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('so_header', { /** "so" means suggested_order */
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
        field: "id",
      },
      supplierCode: {
        type: DataTypes.STRING(20),
        field: "supplier_code",
        comment: "supplier_masters tables supplier_code/vendor_code"
      },
      storeCode: {
        type: DataTypes.STRING(20),
        field: "store_code",
        comment: "store_masters tables store_code"
      },
      status: {
        type: DataTypes.ENUM(`pending`, `approved`, `rejected`),
        field: "status",
        allowNull: false,
        defaultValue: "pending",
      },
      remarks: {
        type: DataTypes.JSON,
        field: "remarks",
        allowNull: true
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
      deletedAt: {
        type: DataTypes.DATE,
        allowNull: true,
        field: "deleted_at",
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('so_header');
  }
};
