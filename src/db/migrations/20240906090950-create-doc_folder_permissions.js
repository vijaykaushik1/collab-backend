'use strict';
const DataTypes = require("sequelize").DataTypes;
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("doc_folder_permissions", {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
        field: "id",
      },
      folderId: {
        type: Sequelize.INTEGER.UNSIGNED,
        field: "folder_id",
        references: {
          model: "doc_folders",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },
      userId: {
        type: Sequelize.INTEGER.UNSIGNED,
        field: "user_id",
        references: {
          model: "users",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },
      permissionType: {
        type: DataTypes.ENUM(`view`, `view_download`, `edit`),
        field: "permission_type",
      },
      message: {
        type: DataTypes.TEXT,
        field: "message",
      },
      createdBy: {
        type: Sequelize.INTEGER.UNSIGNED,
        field: "created_by",
        references: {
          model: "users",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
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
        onUpdate: Sequelize.literal("CURRENT_TIMESTAMP"),
        field: "updated_at",
      },
      deletedAt: {
        type: DataTypes.DATE,
        allowNull: true,
        onUpdate: Sequelize.literal("CURRENT_TIMESTAMP"),
        field: "deleted_at",
      },
    });
   
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("doc_folder_permissions");
  }
};
