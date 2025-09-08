"use strict";

const DataTypes = require("sequelize").DataTypes;

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("rtv_lines", {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      rtvNumber: {
        type: DataTypes.STRING,
        field: "rtv_number", // RTV_NUMBER
        references: {
          model: "rtv_headers",
          key: "rtv_number",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },
      productCode: {
        type: DataTypes.STRING,
        allowNull: false,
        field: "product_code", // PRODUCT_CODE
      },
      rtvQuantity: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        field: "rtv_quantity", // RTV_QTY
      },
      rtvUnitCost: {
        type: DataTypes.FLOAT,
        allowNull: false,
        field: "rtv_unit_cost", // RTV_COST
      },
      shipmentQty: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        field: "shipment_qty", // RTV_SHIP_QTY
      },
      rtvTotalCost: {
        type: DataTypes.FLOAT,
        allowNull: false,
        field: "rtv_total_cost", // RTV_COST_VAL
      },
      createdAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
        field: "created_at",
      },
      updatedAt: {
        type: DataTypes.DATE,
        allowNull: true,
        onUpdate: Sequelize.literal("CURRENT_TIMESTAMP"),
        field: "updated_at",
      },
    });

 
    
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("rtv_lines");
  },
};
