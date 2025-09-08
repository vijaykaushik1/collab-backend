const DataTypes = require('sequelize').DataTypes

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('currency_masters', {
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
      currencyCode: {
        type: DataTypes.STRING(50),
        field: 'currency_code'
      },
      currencyDesc: {
        type: DataTypes.STRING(50),
        field: 'currency_desc'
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
    await queryInterface.dropTable('currency_masters');
  },
};