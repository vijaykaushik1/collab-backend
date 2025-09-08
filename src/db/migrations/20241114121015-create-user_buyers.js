'use strict';
const DataTypes = require("sequelize").DataTypes;

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable("user_buyers", {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        field: "id",
        allowNull: false,
        autoIncrement: true,
        unique: true,
      },
      userId: {
        type: DataTypes.INTEGER.UNSIGNED,
        field: "userId",
        references: {
          model: "users",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },
      buyerCode: {
        type: DataTypes.CHAR(5),
        field: "buyer_code",
        allowNull: false,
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
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP"),
      },
    });
  },
  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable("user_buyers");
  },
};
