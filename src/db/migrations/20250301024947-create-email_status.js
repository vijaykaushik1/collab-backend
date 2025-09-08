'use strict';
const DataTypes = require("sequelize").DataTypes;
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('email_status', {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        primaryKey: true,
        autoIncrement: true
      },
      poNumber: {
        type: DataTypes.STRING(20),
        allowNull: true,
        field: "po_number",       
      },
      emailType: {
        type: DataTypes.ENUM('pohScheduleCancel'),
        field: 'email_type',
        allowNull: false
      },
      isEmailSent: {
        type: DataTypes.BOOLEAN,
        field: 'is_email_sent',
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
      },
      deletedAt: {
        type: DataTypes.DATE,
        field: 'deleted_at',
        allowNull: true
      }
    });
    
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('email_status');
  }
};
