'use strict';
const DataTypes = require("sequelize").DataTypes;
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('ewt_logs', {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        primaryKey: true,
        autoIncrement: true
      },
      logid: {
        type: DataTypes.STRING(20),
        allowNull: false,
        field: 'logid',
      },
      venbill: {
        type: DataTypes.STRING(50),
        allowNull: false,
        field: 'venbill',
      },
      parsedStatus: {
        type: DataTypes.STRING(20),
        allowNull: true,
        field: 'parsed_status',
      },
      dateCreated: {
        type: DataTypes.DATE,
        allowNull: true,
        field: 'date_created',
      },
      postingPeriod: {
        type: DataTypes.STRING(20),
        allowNull: true,
        field: 'posting_period',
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
      fileAvailability: {
        type: DataTypes.STRING(5),
        allowNull: true,
        field: 'file_availability',
      },
      statusId: {
        type: DataTypes.INTEGER,
        allowNull: true,
        field: 'status_id',
      },
      status: {
        type: DataTypes.STRING(20),
        allowNull: true,
        field: 'status',
      },
      dateUpdated: {
        type: DataTypes.STRING(10), // Format: 24:01.3
        allowNull: true,
        field: 'date_updated',
      },
      createdBy: {
        type: DataTypes.STRING(20),
        allowNull: true,
        field: 'created_by',
      },
      parsedAddedDate: {
        type: DataTypes.DATE,
        allowNull: true,
        field: 'parsed_added_date',
      },
      parsedLogDate: {
        type: DataTypes.DATE,
        allowNull: true,
        field: 'parsed_log_date',
      },
      loadDate: {
        type: DataTypes.DATE,
        allowNull: true,
        field: 'load_date',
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

    await queryInterface.addConstraint("ewt_logs", {
      fields: ["venbill", "supplier_code"],
      type: "unique",
      name: "unique_ewt_logs"
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('ewt_logs');
  },
};