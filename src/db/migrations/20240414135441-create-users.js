const DataTypes = require("sequelize").DataTypes;

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable("users", {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        field: "id",
        allowNull: false,
        autoIncrement: true,
        unique: true,
      },
      username: {
        type: DataTypes.STRING(265),
        field: "username",
        allowNull: false,
        primaryKey: true,
      },
      email: {
        type: DataTypes.STRING(265),
        field: "email",
        // primaryKey: true,
        allowNull: false,
      },
      password: {
        type: DataTypes.STRING(100),
        field: "password",
        allowNull: false,
      },
      firstName: {
        type: DataTypes.STRING(100),
        field: "first_name",
        allowNull: false,
      },
      middleName: {
        type: DataTypes.STRING(100),
        field: "middle_name",
        allowNull: true,
      },
      lastName: {
        type: DataTypes.STRING(100),
        field: "last_name",
        allowNull: false,
      },
      active: {
        type: DataTypes.BOOLEAN,
        field: "active",
        allowNull: false,
      },
      role: {
        type: DataTypes.INTEGER.UNSIGNED,
        field: "role",
        references: {
          model: "roles",
          key: "id",
        },
        allowNull: true,
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },
      countryCode: {
        type: DataTypes.STRING(10),
        field: "country_code",
        allowNull: true,
      },
      mobileNumber: {
        type: DataTypes.STRING(30),
        field: "mobile_number",
        allowNull: true,
      },
      forgotTokenValidTill: {
        type: DataTypes.DATE,
        field: "forgot_token_valid_till",
        allowNull: true,
      },
      forgotToken: {
        type: DataTypes.TEXT,
        field: "forgot_token",
        allowNull: true,
      },
      createdAt: {
        type: DataTypes.DATE,
        field: "created_at",
        allowNull: true,
      },
      updatedAt: {
        type: DataTypes.DATE,
        field: "updated_at",
        allowNull: true,
      },
    });
  },
  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable("users");
  },
};
