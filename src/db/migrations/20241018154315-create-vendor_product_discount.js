'use strict';
const DataTypes = require("sequelize").DataTypes;
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('vendor_product_discount', {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
        field: "id",
      },
      productCode: {
        type: DataTypes.STRING(100),
        field: 'product_code',
        allowNull: true,
      },
      vendorCode: {
        type: DataTypes.STRING(20),
        field: 'vendor_code',
        comment: 'Vendor_code/supplier_code',
        allowNull: true,
      },
      discountId: {
        type: DataTypes.INTEGER.UNSIGNED,
        field: 'discount_id',
        comment: 'PRODUCT_DISCOUNT_TYPE/PRODUCT_DISCOUNT_LEVEL',
        references: {
          model: "discount_master",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },
      productDiscountLevel: {
        type: DataTypes.BOOLEAN,
        field: 'product_discount_level',
        allowNull: false,
      },
      productDiscountSeq: {
        type: DataTypes.INTEGER,
        field: "product_discount_seq",
        allowNull: false,
      },
      productDiscountValue: {
        type: DataTypes.FLOAT,
        field: "product_discount_value",
        allowNull: false,
      },
      productDiscountPer: {
        type: DataTypes.FLOAT,
        field: "product_discount_per",
        allowNull: false,
        defaultValue: false,
      },
      productDiscountValidFrom: {
        type: DataTypes.DATE,
        field: "product_discount_valid_from",
        allowNull: true,
        defaultValue: null,
      },
      productDiscountValidTo: {
        type: DataTypes.DATE,
        field: "product_discount_valid_to",
        allowNull: true,
        defaultValue: null,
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
        onUpdate: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
      deletedAt: {
        type: DataTypes.DATE,
        allowNull: true,
        field: "deleted_at",
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('vendor_product_discount');
  }
};