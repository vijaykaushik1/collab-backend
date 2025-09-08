'use strict';
const DataTypes = require("sequelize").DataTypes;
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('sale_line', {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
      },
      saleTransDate: {
        type: DataTypes.DATE,
        field: 'sale_trans_date',
        allowNull: false,
      },
      storeCode: {
        type: DataTypes.STRING(20),
        field: 'store_code',
        allowNull: false,
      },
      tillNo: {
        type: DataTypes.STRING(20),
        field: 'till_no',
        allowNull: false,
      },
      saleType: {
        type: DataTypes.INTEGER,
        field: 'sale_type',
        allowNull: false,
      },
      saleTransNo: {
        type: DataTypes.STRING(20),
        field: 'sale_trans_no',
        allowNull: false,
      },
      saleLineNo: {
        type: DataTypes.INTEGER,
        field: 'sale_line_no',
        allowNull: false,
      },
      saleLineType: {
        type: DataTypes.INTEGER,
        field: 'sale_line_type',
        allowNull: false,
      },
      productCode: {
        type: DataTypes.STRING(20),
        field: 'product_code',
        allowNull: false,
      },
      barCode: {
        type: DataTypes.STRING(30),
        field: 'bar_code',
        allowNull: false,
      },
      employeeCode: {
        type: DataTypes.STRING(20),
        field: 'employee_code',
        allowNull: false,
      },
      saleTotQty: {
        type: DataTypes.FLOAT,
        field: 'sale_tot_qty',
        allowNull: false,
      },
      saleNetVal: {
        type: DataTypes.FLOAT,
        field: 'sale_net_val',
        allowNull: false,
      },
      actualProductPrice: {
        type: DataTypes.FLOAT,
        field: 'actual_product_price',
        allowNull: false,
      },
      productPrice: {
        type: DataTypes.FLOAT,
        field: 'product_price',
        allowNull: false,
      },
      productCost: {
        type: DataTypes.FLOAT,
        field: 'product_cost',
        allowNull: false,
      },
      discountTypeCode: {
        type: DataTypes.STRING(20),
        field: 'discount_type_code',
        allowNull: true,
      },
      discountReasonCode: {
        type: DataTypes.STRING(20),
        field: 'discount_reason_code',
        allowNull: true,
      },
      saleDiscVal: {
        type: DataTypes.FLOAT,
        field: 'sale_disc_val',
        allowNull: true,
      },
      retReasonCode: {
        type: DataTypes.STRING(20),
        field: 'ret_reason_code',
        allowNull: true,
      },
      saleOverrideFlg: {
        type: DataTypes.BOOLEAN,
        field: 'sale_override_flg',
        allowNull: false,
        defaultValue: false,
      },
      saleStatusFlg: {
        type: DataTypes.BOOLEAN,
        field: 'sale_status_flg',
        allowNull: false,
        defaultValue: true,
      },
      loadDate: {
        type: DataTypes.DATE,
        field: 'load_date',
        allowNull: false,
      },
      extendedPriceValue: {
        type: DataTypes.FLOAT,
        field: 'extended_price_value',
        allowNull: false,
      },
      vatValue: {
        type: DataTypes.FLOAT,
        field: 'vat_value',
        allowNull: false,
      },
      createdAt: {
        type: DataTypes.DATE,
        field: 'created_at',
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updatedAt: {
        type: DataTypes.DATE,
        field: 'updated_at',
        allowNull: true,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP")
      }
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('sale_line');
  }
};
