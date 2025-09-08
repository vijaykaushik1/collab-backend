'use strict';
const DataTypes = require("sequelize").DataTypes;
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('discount_master', {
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
        comment: "DISCOUNT_TYPE_CODE"
      },
      description: {
        type: DataTypes.TEXT,
        field: "description",
        allowNull: false,
        comment: "DISCOUNT_TYPE_DESC"
      },
      discount_at_gross: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
        comment: "DISCOUNT_AT_GROSS"
      },
      discount_at_net: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
        comment: "DISCOUNT_AT_NET"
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
      },
      deletedAt: {
        type: DataTypes.DATE,
        allowNull: true,
        field: "deleted_at",
      },
    });
    

  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('discount_master');
  }
};
