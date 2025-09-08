const DataTypes = require('sequelize').DataTypes

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('country_masters', {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        field: 'id',
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },
      countryCode: {
        type: DataTypes.STRING(3),
        field: 'country_code'
      },
      countryName: {
        type: DataTypes.STRING(50),
        field: 'country_name'
      },
      countryCallCode: {
        type: DataTypes.STRING(5),
        field: 'country_call_code'
      },
      createdAt: {
        type: DataTypes.DATE,
        field: 'created_at'
      },
      updatedAt: {
        type: DataTypes.DATE,
        field: 'updated_at'
      }
    })
  },
  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('country_masters');
  },
};