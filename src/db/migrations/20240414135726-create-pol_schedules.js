const DataTypes = require("sequelize").DataTypes;

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable("pol_schedules", {
      schId: {
        field: "sch_id",
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
        unique: true,
      },
      poSch: {
        type: DataTypes.BIGINT,
        field: "po_schedule",
      },
      productCode: {
        type: DataTypes.STRING(20),
        field: "product_code",

        // primaryKey: true
      },
      deliveryQuantity: {
        type: DataTypes.BIGINT,
        field: "delivery_quantity",
      },
      createdBy: {
        type: Sequelize.INTEGER.UNSIGNED, // Change to integer type
        allowNull: true,
        references: {
          model: "users",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
        field: "created_by",
      },
      updatedBy: {
        type: Sequelize.INTEGER.UNSIGNED, // Change to integer type
        allowNull: true,
        references: {
          model: "users",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
        field: "updated_by",
      },
      scheduleType: {
        type: Sequelize.ENUM("FULL", "PARTIAL"),
        allowNull: false,
        defaultValue: "FULL",
        field: "schedule_type",
      },
      createdAt: {
        type: DataTypes.DATE,
        field: "created_at",
      },

      updatedAt: {
        type: DataTypes.DATE,
        field: "updated_at",
      },
    });
  },
  down: async (queryInterface, Sequelize) => {
    // await queryInterface.removeIndex("pol_schedules", "composite_index");
    await queryInterface.dropTable("pol_schedules");
  },
};
