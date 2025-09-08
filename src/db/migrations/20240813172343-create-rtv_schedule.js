"use strict";
const DataTypes = require("sequelize").DataTypes;

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    /**
     * Add altering commands here.
     *
     * Example:
     *
     */
    await queryInterface.createTable("rtv_schedules", {
      rtvSchId: {
        type: DataTypes.INTEGER.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
        field: "rtv_schedule_id",
      },
      rtvNumber: {
        type: DataTypes.STRING,
        field: "rtv_number",
        references: {
          model: "rtv_headers",
          key: "rtv_number",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },
      remarks: {
        type: DataTypes.STRING,
        field: "remarks",
      },
      rtvSchStatus: {
        type: DataTypes.BOOLEAN,
        field: "rtv_sch_status",
      },
      proPickupDate: {
        type: DataTypes.DATE,
        allowNull: false,
        field: "pro_pickup_date",
      },
      proPickupTimeFrom: {
        type: DataTypes.DATE,
        allowNull: false,
        field: "pro_pickup_time_from",
      },
      proPickupTimeTo: {
        type: DataTypes.DATE,
        allowNull: false,
        field: "pro_pickup_time_to",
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
    });
  },

  async down(queryInterface, Sequelize) {
    /**
     * Add reverting commands here.
     *
     * Example:
     * await queryInterface.dropTable('users');
     */
  },
};
