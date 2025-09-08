'use strict';
const DataTypes = require("sequelize").DataTypes;
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('product_vendor_allowance', {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
        field: "id",
      },
      productCode: {
        type: DataTypes.STRING(100),
        field: "product_code",
      },
      supplierCode: {
        type: DataTypes.STRING(20),
        field: "supplier_code",
        comment: "supplier_masters tables supplier_code"
      },
      storeCode: {
        type: DataTypes.STRING(20),
        field: "store_code",
        comment: "LOCATION_CODE",
        references: {
          model: "store_masters",
          key: "store_code",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },
      vendorAllowance: {
        type: DataTypes.BOOLEAN,
        field: "vendor_allowance",
        allowNull: false,
        defaultValue: false
      },
      skuAllowance: {
        type: DataTypes.BOOLEAN,
        field: "sku_allowance",
        allowNull: false,
        defaultValue: false
      },
      allowanceId: {
        type: DataTypes.INTEGER.UNSIGNED,
        field: "allowance_id",
        comment: "ALLOWANCE_TYPE / ALLOWANCE_COMMENTS",
        references: {
          model: "allowance_master",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },
      allowanceAmount: {
        type: DataTypes.FLOAT,
        field: "allowance_amount",
      },
      allowancePercentage: {
        type: DataTypes.FLOAT,
        field: "allowance_percentage",
      },
      allowanceValidFrom: {
        type: DataTypes.DATE,
        field: "allowance_valid_from",
        allowNull: true,
      },
      allowanceValidTo: {
        type: DataTypes.DATE,
        field: "allowance_valid_to",
        allowNull: true,
      },
      allowanceImpactId: {
        type: DataTypes.INTEGER.UNSIGNED,
        field: "allowance_impact_id",
        comment: "allowance_impact table",
        references: {
          model: "allowance_impact",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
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
    await queryInterface.dropTable('product_vendor_allowance');
  }
};