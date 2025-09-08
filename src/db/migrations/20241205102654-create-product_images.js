'use strict';
const DataTypes = require("sequelize").DataTypes;
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('product_images', {
      id: {
        type: Sequelize.INTEGER.UNSIGNED,
        field: 'id',
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },
      productCode: {
        type: Sequelize.STRING(100),
        field: 'product_code',
        allowNull: true,
        reference: {
          model: 'product_masters',
          key: 'product_code'
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },
      image: {
        type: Sequelize.STRING(255),
        field: 'image',
        allowNull: false
      },
      isDefault: {
        type: Sequelize.BOOLEAN,
        field: 'is_default',
        allowNull: false,
        defaultValue: false
      },
      createdAt: {
        type: Sequelize.DATE,
        field: 'created_at',
        allowNull: false
      },
      updatedAt: {
        type: DataTypes.DATE,
        allowNull: true,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP"),
        field: 'updated_at'
      },
      deletedAt: {
        type: Sequelize.DATE,
        field: 'deleted_at',
        allowNull: true
      }
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('product_images');
  }
};
