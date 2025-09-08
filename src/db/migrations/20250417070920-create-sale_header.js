'use strict';
const DataTypes = require("sequelize").DataTypes;
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('sale_header', {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
      },
      saleTransDate: {
        type: DataTypes.DATEONLY,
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
      employeeCode: {
        type: DataTypes.STRING(20),
        field: 'employee_code',
        allowNull: false,
      },
      customerCode: {
        type: DataTypes.STRING(20),
        field: 'customer_code',
        allowNull: false,
      },
      saleTransTime: {
        type: DataTypes.TIME,
        field: 'sale_trans_time',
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
      saleRecdVal: {
        type: DataTypes.FLOAT,
        field: 'sale_recd_val',
        allowNull: false,
      },
      itemPackCount: {
        type: DataTypes.FLOAT,
        field: 'item_pack_count',
        allowNull: false,
      },
      createdAt: {
        type: DataTypes.DATE,
        field: 'created_at',
        allowNull: false
      },
      updatedAt: {
        type: DataTypes.DATE,
        field: 'updated_at',
        allowNull: true,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP"),
      }
    });
    await queryInterface.addConstraint("sale_header", {
      fields: ["sale_trans_date", "sale_trans_no", "store_code"],
      type: "unique",
      name: "unique_sale_header"
  });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('sale_header');
  }
};
