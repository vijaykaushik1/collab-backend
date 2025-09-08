'use strict';
const DataTypes = require("sequelize").DataTypes;
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('supplier_mapping', {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
        field: "id",
      },
      supplierCode: {
        type: DataTypes.STRING(20),
        allowNull: false,
        field: "supplier_code"
      },
      primarySupplierCode: {
        type: DataTypes.STRING(20),
        allowNull: false,
        field: "primary_supplier_code"
      },
      updatedAt: {
        type: DataTypes.DATE,
        allowNull: true,
        field: "updated_at",
      },
      createdAt: {
        type: DataTypes.DATE,
        allowNull: false,
        field: "created_at",
      }
    });

  
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('supplier_mapping');
  }
};
