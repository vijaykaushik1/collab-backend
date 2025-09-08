'use strict';

const DataTypes = require("sequelize").DataTypes;
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('cost_revision_request', {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
        field: "id",
      },
      supplierCode: {
        type: DataTypes.STRING(20),
        allowNull: false,
        field: 'supplier_code'
      },
      remarks: {
        type: DataTypes.JSON,
        allowNull: true,
        field: 'remarks'
      },
      initiateDate: {
        type: DataTypes.DATE,
        allowNull: false,
        field: 'initiate_date'
      },
      fileName: {
        type: DataTypes.STRING,
        allowNull: false,
        field: 'file_name'
      },
      uniqueFileName: {
        type: DataTypes.STRING,
        allowNull: false,
        field: 'unique_file_name'
      },
      status: {
        type: DataTypes.ENUM('pending', 'approved', 'rejected'),
        allowNull: false,
        defaultValue: 'pending',
        field: 'status'
      },
      approvalFileName: {
        type: DataTypes.STRING,
        allowNull: true,
        field: 'approval_file_name',
      },
      approvalUniqueFileName: {
        type: DataTypes.STRING,
        allowNull: true,
        field: 'approval_unique_file_name'
      },
      createdAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
        field: 'created_at'
      },
      updatedAt: {
        type: DataTypes.DATE,
        allowNull: true,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP"),
        field: 'updated_at'
      },
      deletedAt: {
        type: DataTypes.DATE,
        allowNull: true,
        field: 'deleted_at'
      }
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('cost_revision_request');
  }
};
