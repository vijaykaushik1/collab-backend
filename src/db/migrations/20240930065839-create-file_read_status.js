'use strict';
const DataTypes = require("sequelize").DataTypes;
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("file_read_status", {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
        field: "id",
      },
      fileId: {
        type: Sequelize.INTEGER.UNSIGNED,
        field: "file_id",
        references: {
          model: "doc_files",
          key: "id",
        },
      },
      userId: {
        type: Sequelize.INTEGER.UNSIGNED,
        field: "user_id",
        references: {
          model: "users",
          key: "id",
        },
      },
      createdAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
        field: "created_at",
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
    await queryInterface.dropTable("file_read_status");
  }
};
