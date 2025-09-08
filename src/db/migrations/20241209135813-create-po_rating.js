'use strict';
const DataTypes = require("sequelize").DataTypes;
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('po_rating', {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
        field: "id",
      },
      poNumber: {
        type: DataTypes.STRING(20),
        allowNull: true,
        field: 'po_number',
        // references: {
        //   model: 'po_headers',
        //   key: 'po_number'
        // },
        // onUpdate: "CASCADE",
        // onDelete: "CASCADE",
      },
      userId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: true,
        field: 'user_id',
        references: {
          model: 'users',
          key: 'id'
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      ratingId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: true,
        field: 'rating_id',
        references: {
          model: 'star_rating_master',
          key: 'id'
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      comment: {
        type: DataTypes.TEXT(),
        allowNull: true,
        defaultValue: '',
      },
      createdAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
        field: 'created_at'
      },
      updatedAt: {
        type: DataTypes.DATE,
        allowNull: true,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP"),
        field: 'updated_at'
      },
      deletedAt: {
        type: DataTypes.DATE,
        allowNull: true,
        field: 'deleted_at'
      }
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('po_rating');
  }
};
