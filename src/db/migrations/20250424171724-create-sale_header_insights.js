'use strict';
const DataTypes = require("sequelize").DataTypes;
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('sales_header_insights', {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      store_code: {
        type: DataTypes.STRING(20),
        allowNull: false,
      },
      interval_type: {
        type: DataTypes.ENUM('daily', 'weekly', 'monthly'),
        allowNull: false,
      },
      period_start: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },
      period_end: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },
      count_of_bills: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      sale_tot_qty: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      sale_net_val: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      sale_recd_val: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      item_pack_count: {
        type: DataTypes.FLOAT,
        allowNull: false,
      },
      created_at: {
        type: DataTypes.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updated_at: {
        type: DataTypes.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'),
      },
    });

    await queryInterface.addConstraint('sales_header_insights', {
      fields: ['store_code', 'interval_type', 'period_start', 'period_end'],
      type: 'unique',
      name: 'unique_period_store',
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('sales_header_insights');
  },
};
