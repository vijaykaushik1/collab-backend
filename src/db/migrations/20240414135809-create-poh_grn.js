'use strict';
const DataTypes = require("sequelize").DataTypes;
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('poh_grn', {
      voTransNo: {
        type: DataTypes.BIGINT.UNSIGNED,
        field: 'vo_trans_no',
        primaryKey: true,
        allowNull: false,
      },
      storeCode: {
        type: DataTypes.STRING(20),
        field: "store_code",
        allowNull: false,        
      },
      supplierCode: {
        type: DataTypes.STRING(20),
        field: "supplier_code",
        allowNull: false,
      },
      voTransDate: {
        type: DataTypes.DATE,
        field: 'vo_trans_date',
        allowNull: true,
      },
      poTransNo:{
        type: DataTypes.STRING(20),
        field: 'po_trans_no',
        allowNull: false,
      },
      poDate: {
        type: DataTypes.DATE,
        field: 'po_date',
        allowNull: true,
      },
      sumOfVoTotQty: {
        type: DataTypes.FLOAT,
        field: 'sum_of_vo_tot_qty',
        allowNull: true,
      },
      sumOfVoNetVal: {
        type: DataTypes.FLOAT,
        field: 'sum_of_vo_net_val',
        allowNull: true,
      },
      sumOfVoDiscVal: {
        type: DataTypes.FLOAT,
        field: 'sum_of_vo_disc_val',
        allowNull: true,
      },
      sumOfVoTotValAtPrice: {
        type: DataTypes.FLOAT,
        field: 'sum_of_vo_tot_val_at_price',
        allowNull: true,
      },
      sumOfOriginalCost: {
        type: DataTypes.FLOAT,
        field: 'sum_of_original_cost',
        allowNull: true,
      },
      createdAt: {
        type: DataTypes.DATE,
        field: 'created_at',
        allowNull: false,
      },
      updatedAt: {
        type: DataTypes.DATE,
        field: 'updated_at',
        allowNull: true,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP"),
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('poh_grn');
  }
};
