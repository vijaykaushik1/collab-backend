'use strict';
const { DataTypes } = require('sequelize');
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('rules_config', {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true, // Set as primary key
        unique: true,
        field: 'id',
      },
      moduleId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: true,
        field: 'module_id',
        references: {
          model: 'modules',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      primaryField: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: true,
        field: 'primary_field',
        references: {
          model: 'module_fields',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      dependentField: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: true,
        field: 'dependent_field',
        references: {
          model: 'module_fields',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      dependentValue: {
        type: DataTypes.TEXT,
        field: 'dependent_value',
        required: false,
        defaultValue: '',
      },
      ruleId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: true,
        field: 'rule_id',
        references: {
          model: 'rules',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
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
