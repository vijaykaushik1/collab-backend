const DataTypes = require("sequelize").DataTypes;

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable("pol_asn_cartons", {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        field: "id",
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      poAsnSchId: {
        type: DataTypes.INTEGER.UNSIGNED, // Corrected to UNSIGNED
        references: {
          model: "poh_asns",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
        field: "po_schedule_id",
      },
      cartonNumber: {
        type: DataTypes.STRING(20),
        field: "carton_number",
      },
      length: {
        type: DataTypes.STRING(20),
        field: "length",
      },
      width: {
        type: DataTypes.STRING(20),
        field: "width",
      },
      weight: {
        type: DataTypes.STRING(20),
        field: "weight", // Corrected field name
      },
      qty: {
        type: DataTypes.INTEGER,
        field: "qty",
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
    await queryInterface.dropTable("pol_asn_cartons");
  },
};
