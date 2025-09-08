'use strict';
const DataTypes = require("sequelize").DataTypes;
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('product_vendor_cost_dim', {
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
      vendorCost: {
        type: DataTypes.FLOAT,
        field: "vendor_cost",
      },
      allowancePercentage: {
        type: DataTypes.FLOAT,
        field: "allowance_percentage",
      },
      orderableFlag: {
        type: DataTypes.BOOLEAN,
        field: "orderable_flag",
        allowNull: false,
        defaultValue: false
      },
      vendorCostBuyingOum: {
        type: DataTypes.FLOAT,
        field: "vendor_cost_buying_oum",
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
        onUpdate: Sequelize.literal("CURRENT_TIMESTAMP"),
        field: "updated_at",
      },
      deletedAt: {
        type: DataTypes.DATE,
        allowNull: true,
        field: "deleted_at",
      },
    });
    await queryInterface.addConstraint("product_vendor_cost_dim", {
      fields: ["product_code", "supplier_code", "store_code"],
      type: "unique",
      name: "unique_product_vendor_cost"
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('product_vendor_cost_dim');
  }
};