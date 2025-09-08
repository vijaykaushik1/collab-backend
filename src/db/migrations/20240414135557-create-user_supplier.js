const DataTypes = require("sequelize").DataTypes;

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable("user_supplier", {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        field: "id",
        allowNull: false,
        autoIncrement: true,
        unique: true,
      },
      userId: {
        type: DataTypes.INTEGER.UNSIGNED,
        field: "userId",
        references: {
          model: "users",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },
      supplierCode: {
        type: DataTypes.STRING(20),
        field: "supplier_code"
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
    await queryInterface.dropTable("user_supplier");
  },
};
