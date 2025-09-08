'use strict';
const DataTypes = require("sequelize").DataTypes;
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('product_attr_master', {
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
        comment: "PRODUCT_ATTRIBUTE_CODE"
      },
      description: {
        type: DataTypes.TEXT,
        field: "description",
        allowNull: false,
        comment: "PRODUCT_ATTRIBUTE_DESC"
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
        onUpdate: Sequelize.literal("CURRENT_TIMESTAMP"),
        field: "updated_at",
      },
      deletedAt: {
        type: DataTypes.DATE,
        allowNull: true,
        field: "deleted_at",
      },
    });
    
 
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('product_attr_master');
  }
};
