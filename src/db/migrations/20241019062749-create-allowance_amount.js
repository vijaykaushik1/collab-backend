'use strict';
const DataTypes = require("sequelize").DataTypes;
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('allowance_amount', {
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
      vendorCode: {
        type: DataTypes.STRING(20),
        field: "vendor_code",
        comment: "ALLOWANCE_KEY /	ALLOWANCE_TYPE"
      },
      allowancePer: {
        type: DataTypes.FLOAT,
        field: "allowance_per",
        comment: "Percentage/Amount"
      },
      allowanceAmount: {
        type: DataTypes.FLOAT,
        field: "allowance_amount",
        comment: "Amount"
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
    await queryInterface.dropTable('allowance_amount');
  }
};
