'use strict';
const DataTypes = require("sequelize").DataTypes;
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('geo_level_master', {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
        field: "id",
      },
      code1: {
        type: DataTypes.CHAR(5),
        field: "code1",
        allowNull: false,
        comment: "GEO_LEVEL1_CODE"
      },
      description1: {
        type: DataTypes.TEXT,
        field: "description1",
        allowNull: false,
        comment: "GEO_LEVEL1_DESC"
      },
      code2: {
        type: DataTypes.CHAR(5),
        field: "code2",
        allowNull: false,
        comment: "GEO_LEVEL2_CODE"
      },
      description2: {
        type: DataTypes.TEXT,
        field: "description2",
        allowNull: false,
        comment: "GEO_LEVEL2_DESC"
      },
      code3: {
        type: DataTypes.CHAR(5),
        field: "code3",
        allowNull: false,
        comment: "GEO_LEVEL3_DESC"
      },
      description3: {
        type: DataTypes.TEXT,
        field: "description3",
        allowNull: false,
        comment: "GEO_LEVEL3_DESC"
      },
      code4: {
        type: DataTypes.CHAR(5),
        field: "code4",
        allowNull: false,
        comment: "GEO_LEVEL4_CODE"
      },
      description4: {
        type: DataTypes.TEXT,
        field: "description4",
        allowNull: false,
        comment: "GEO_LEVEL4_DESC"
      },
      code5: {
        type: DataTypes.CHAR(5),
        field: "code5",
        allowNull: false,
        comment: "GEO_LEVEL5_CODE"
      },
      description5: {
        type: DataTypes.TEXT,
        field: "description5",
        allowNull: false,
        comment: "GEO_LEVEL5_DESC"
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
      deletedAt: {
        type: DataTypes.DATE,
        allowNull: true,
        field: "deleted_at",
      },
    });    
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('geo_level_master');
  }
};
