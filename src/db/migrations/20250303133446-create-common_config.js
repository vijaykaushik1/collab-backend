'use strict';
const DataTypes = require("sequelize").DataTypes;
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('common_config', {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        primaryKey: true,
        autoIncrement: true
      },
      key: {
        type: DataTypes.STRING(255),
        allowNull: true,
        field: "key",       
      },
      value: {
        type: DataTypes.STRING(255),
        allowNull: true,
        field: "value",       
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
    });
    
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('common_config');
  }
};
