'use strict';
const DataTypes = require("sequelize").DataTypes;
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('ewt_download_logs', {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        primaryKey: true,
        autoIncrement: true
      },
      supplierCode: {
        type: DataTypes.STRING(20),
        allowNull: false,
        field: 'supplier_code',
      },
      filename: {
        type: DataTypes.STRING(100),
        allowNull: false,
        field: 'filename',
      },
      download_count: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        field: 'download_count',
      },
      createdAt: {
        type: DataTypes.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
        field: 'created_at',
      },
      updatedAt: {
        type: DataTypes.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'),
        field: 'updated_at',
      },
    });

    await queryInterface.addConstraint("ewt_download_logs", {
      fields: ["supplier_code", "filename", "download_count"],
      type: "unique",
      name: "unique_ewt_download_logs"
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('ewt_download_logs');
  },
};