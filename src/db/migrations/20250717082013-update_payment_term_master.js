'use strict';
const DataTypes = require("sequelize").DataTypes;
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const transaction = await queryInterface.sequelize.transaction();
    try {
      // Step 1: Delete unused table if it exists
      await queryInterface.dropTable('payment_term_code', { transaction }).catch(() => { });

      // Step 1: Truncate the payment_term_master table
      await queryInterface.sequelize.query('TRUNCATE TABLE payment_term_master', { transaction });

      // Step 2: Add unique constraint on the 'code' column
      await queryInterface.addConstraint('payment_term_master', {
        fields: ['code'],
        type: 'unique',
        name: 'unique_code_constraint',
        transaction
      });

      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  },

  async down(queryInterface, Sequelize) {
    const transaction = await queryInterface.sequelize.transaction();
    try {
      // Remove the unique constraint
      await queryInterface.removeConstraint('payment_term_master', 'unique_code_constraint', { transaction });
      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
};