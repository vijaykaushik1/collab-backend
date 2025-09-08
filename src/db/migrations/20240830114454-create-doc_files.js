'use strict';
const DataTypes = require("sequelize").DataTypes;
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("doc_files", {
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
      },
      name: {
        type: DataTypes.TEXT,
        field: "name",
      },
      uniqueName: {
        type: DataTypes.TEXT,
        field: "unique_name",
      },
      type: {
        type: DataTypes.STRING(255),
        field: "type",
      },
      size: {
        type: DataTypes.DOUBLE(10, 2),
        field: "size",
        defaultValue: 0,
      },
      path: {
        type: DataTypes.TEXT,
        field: "path",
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
    await queryInterface.dropTable("doc_files");
  }
};
