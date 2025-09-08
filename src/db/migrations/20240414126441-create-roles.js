const { DataTypes } = require("sequelize");

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const transaction = await queryInterface.sequelize.transaction();
    try {     

      await queryInterface.createTable("roles", {
        id: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
          unique: true,
        },
        active: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: true,
        },
        role: {
          type: DataTypes.STRING(265),
          allowNull: false,
        },
        createdAt: {
          type: DataTypes.DATE,
          allowNull: false,
          field: "created_at",
          defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
        },
        updatedAt: {
          type: DataTypes.DATE,
          allowNull: false,
          field: "updated_at",
          defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
        },
      }, { transaction });

      await queryInterface.addIndex('roles', ['role'], { transaction });

      // Bulk insert roles after table creation and index addition
      const roles = [
        { role: 'admin', active: true },
        { role: 'store_manager', active: true },
        { role: 'vendor', active: true },
        { role: 'department', active: true },
        { role: 'buyer', active: true },
        { role: 'sub_admin', active: true }
      ];
      await queryInterface.bulkInsert('roles', roles, { transaction });
      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable("roles");
  },
};
