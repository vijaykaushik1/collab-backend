"use strict";

const DataTypes = require("sequelize").DataTypes;

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("rtv_headers", {
      rtvNumber: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        field: "rtv_number", // RTV_NUMBER
      },
      rtvDate: {
        type: DataTypes.DATE,
        allowNull: true,
        field: "rtv_date", // RTV_CREATE_DATE
      },
      shippingByDate: {
        type: DataTypes.DATE,
        allowNull: true,
        field: "shipping_by_date", // RTV_SHIP_BY_DATE
      },
      shipmentDate: {
        type: DataTypes.DATE,
        allowNull: true,
        field: "shipment_date", // RTV_SHIPPED_DATE
      },
      storeCode: {
        type: DataTypes.STRING,
        allowNull: false,
        field: "store_code", // RTV_LOCATION
      },
      supplierCode: {
        type: DataTypes.STRING,
        allowNull: false,
        field: "supplier_code", // RTV_VENDOR_CODE
      },
      rtvStatus: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: true,
        field: "rtv_status", // RTV_STATUS
        references: {
          model: 'rtv_status_master',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      rtvInstruction: {
        type: DataTypes.TEXT(),
        allowNull: true,
        field: "rtv_instruction", // RTV_INSTRUCTION
      },
      rtvReasonMasterId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: true, // Allow null values for foreign key
        field: 'rtv_reason_master_id',
        references: {
          model: 'rtv_return_reason_master',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      orgRtvNumber: {
        type: DataTypes.STRING(255),
        allowNull: true,
        field: "org_rtv_number", // ORIG_RTV_NUMBER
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
      deletedAt: {
        type: DataTypes.DATE,
        allowNull: true,
        field: "deleted_at",
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("rtv_headers");
  },
};
