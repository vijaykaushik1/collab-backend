'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Add 'emails' column to 'users' table (type: TEXT, allowNull: true)
    await queryInterface.addColumn('users', 'emails', {
      type: Sequelize.TEXT,
      allowNull: true,
      after: 'email' // place after the existing 'email' column if supported
    });
  },

  async down(queryInterface, Sequelize) {
    // Remove 'emails' column from 'users' table
    await queryInterface.removeColumn('users', 'emails');
  }
};
