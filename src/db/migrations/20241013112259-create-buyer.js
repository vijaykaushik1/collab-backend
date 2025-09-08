'use strict';
const DataTypes = require("sequelize").DataTypes;
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('buyer', {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
        field: "id",
      },
      name: {
        type: DataTypes.STRING(255),
        field: "name",
        allowNull: false,
      },
      code: {
        type: DataTypes.CHAR(5),
        field: "code",
        allowNull: false,
      },
      description: {
        type: DataTypes.TEXT,
        field: "description",
        allowNull: false,
      },
      address: {
        type: DataTypes.TEXT,
        field: "address",
        defaultValue: "",
      },
      countryCode: {
        type: DataTypes.STRING(20),
        field: "country_code",
        allowNull: true,
      },
      phone: {
        type: DataTypes.STRING(30),
        field: "phone",
        allowNull: true,
      },
      email: {
        type: DataTypes.STRING(255),
        field: "email",
        allowNull: true,
      },
      createdAt: {
        type: DataTypes.DATE,
        allowNull: false,
        field: "created_at",
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
      updatedAt: {
        type: DataTypes.DATE,
        allowNull: true,
        field: "updated_at",
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
      deletedAt: {
        type: DataTypes.DATE,
        allowNull: true,
        field: "deleted_at",
      },
    });
 
 
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('buyer');
  }
};
