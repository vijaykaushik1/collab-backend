'use strict';
const DataTypes = require("sequelize").DataTypes;
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('product_secondary_vendor_dim', {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
        field: "id",
      },
      primaryVendorCode: {
        type: DataTypes.STRING(20),
        field: "primary_vendor_code",
      },
      secondaryVendorCode: {
        type: DataTypes.STRING(20),
        field: "secondary_vendor_code",
      },
      storeCode: {
        type: DataTypes.STRING(20),
        field: "store_code",
        comment: "LOCATION",
        references: {
          model: "store_masters",
          key: "store_code",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },
      productCode: {
        type: DataTypes.STRING(100),
        field: "product_code",
      },
      dateCreated: {
        type: DataTypes.DATE,
        field: "date_created",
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
    await queryInterface.dropTable('product_secondary_vendor_dim');
  }
};