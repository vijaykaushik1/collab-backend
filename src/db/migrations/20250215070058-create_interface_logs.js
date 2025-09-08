'use strict';
const DataTypes = require("sequelize").DataTypes;
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('interface_logs', {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        primaryKey: true,
        autoIncrement: true
      },
      fileName: {
        type: DataTypes.STRING,
        field: 'file_name',
        allowNull: false,
      },
      interfaceFileName: {
        type: DataTypes.STRING,
        field: 'interface_file_name',
        allowNull: true
      },
      interfaceType: {
        type: DataTypes.ENUM('DAILY', 'INTRA_DAY'),
        field: 'interface_type',
        allowNull: true
      },
      fileProcessingDateTime: {
        type: DataTypes.DATE,
        field: 'file_processing_date_time',
        allowNull: true
      },
      fileCompletionDateTime: {
        type: DataTypes.DATE,
        field: 'file_completion_date_time',
        allowNull: true
      },
      noOfRowsRead: {
        type: DataTypes.INTEGER,
        field: 'no_of_rows_read',
        allowNull: true
      },
      noOfRowsProcessed: {
        type: DataTypes.INTEGER,
        field: 'no_of_rows_processed',
        allowNull: true
      },
      noOfRowsRejected: {
        type: DataTypes.INTEGER,
        field: 'no_of_rows_rejected',
        allowNull: true
      },
      s3PoPath: {
        type: DataTypes.STRING,
        field: 's3_po_path',
        allowNull: false
      },
      comparedFileName: {
        type: DataTypes.STRING,
        field: 'compared_file_name',
        allowNull: true
      },
      isFileIdentical: {
        type: DataTypes.BOOLEAN,
        field: 'is_file_identical',
        defaultValue: false,
        allowNull: true,
      },
      description: {
        type: DataTypes.STRING,
        field: 'description',
        allowNull: true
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
      },
      deletedAt: {
        type: DataTypes.DATE,
        field: 'deleted_at',
        allowNull: true
      }
    });
    await queryInterface.addConstraint('interface_logs', {
      fields: ['file_name'],
      type: 'unique',
      name: 'unique_file_name_constraint'
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('interface_logs');
  }
};
