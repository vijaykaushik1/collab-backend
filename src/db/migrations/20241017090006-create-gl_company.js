'use strict';
const DataTypes = require("sequelize").DataTypes;
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('gl_company', {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
        field: "id",
      },
      code: {
        type: DataTypes.CHAR(5),
        field: "code",
        allowNull: false,
        primaryKey: true,
        comment: "GL_COMPANY_CODE"
      },
      description: {
        type: DataTypes.TEXT,
        field: "description",
        allowNull: false,
        comment: "GL_COMPANY_DESC"
      },
      address1: {
        type: DataTypes.TEXT,
        field: "address1",
        allowNull: false,
      },
      address2: {
        type: DataTypes.TEXT,
        field: "address2",
        allowNull: true
      },
      address3: {
        type: DataTypes.TEXT,
        field: "address3",
        allowNull: true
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
        onUpdate: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
      deletedAt: {
        type: DataTypes.DATE,
        allowNull: true,
        field: "deleted_at",
      },
    }); 
    
    

  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('gl_company');
  }
};
