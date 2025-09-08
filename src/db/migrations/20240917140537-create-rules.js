'use strict';
const { DataTypes } = require('sequelize');
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('rules', {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true, // Set as primary key
        unique: true,
        field: 'id',
      },
      name: {
        type: DataTypes.STRING(565),
        field: 'name',
        required: true,
      },
      value: {
        type: DataTypes.TEXT,
        field: 'value',
        required: false,
        defaultValue: '',
      },
      type: {
        type: DataTypes.TEXT,
        field: 'type',
        required: false,
        defaultValue: '',
      },
      message: {
        type: DataTypes.TEXT,
        field: 'message',
        required: false,
        defaultValue: '',
      },
      createdAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
        field: 'created_at',
      },
      updatedAt: {
        type: DataTypes.DATE,
        allowNull: true,
        onUpdate: Sequelize.literal('CURRENT_TIMESTAMP'),
        field: 'updated_at',
      },
      deletedAt: {
        type: DataTypes.DATE,
        allowNull: true,
        field: 'deleted_at',
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('rules');
  }
};
