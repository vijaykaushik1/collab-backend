const DataTypes = require("sequelize").DataTypes;

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable("poh_asns", {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        field: "id",
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      pohScheduleId: {
        type: DataTypes.INTEGER.UNSIGNED,
        references: {
          key: "id",
          model: "poh_schedules",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
        field: "poh_schedules_id",
      },
      asnDeliveryId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: true,
        references: {
          key: "id",
          model: "asn_delivery",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
        field: "asn_delivery_id",
      },
      pohInvoiceId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: true,
        references: {
          key: "id",
          model: "poh_invs",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
        field: "poh_invoice_id",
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
    await queryInterface.dropTable("poh_asns");
  },
};
