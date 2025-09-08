'use strict';
const DataTypes = require("sequelize").DataTypes;
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('vendor_allowances', {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
        field: "id",
      },
      allowanceId: {
        type: Sequelize.INTEGER.UNSIGNED,
        field: "allowance_id",
        references: {
          model: "allowance_master",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },
      supplierCode: {
        type: DataTypes.STRING(20),
        field: "supplier_code",
        comment: "supplier_masters tables supplier_code"
      },
      allowancePer: {
        type: DataTypes.FLOAT,
        field: "allowance_per",
        allowNull: false,
      },
      allowanceAmount: {
        type: DataTypes.FLOAT,
        field: "allowance_amount",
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
        field: "updated_at",
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP"), // Auto-update on update
      },
      deletedAt: {
        type: DataTypes.DATE,
        allowNull: true,
        field: "deleted_at",
      },
    });
    await queryInterface.addConstraint("vendor_allowances", {
      fields: ["allowance_id", "supplier_code"],
      type: "unique",
      name: "unique_vendor_allowances"
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('vendor_allowances');
  }
};