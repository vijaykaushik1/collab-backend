'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const transaction = await queryInterface.sequelize.transaction();
    try {

      // Step 2: Add unique constraint on the 'code' column
      await queryInterface.addConstraint('allowance_master', {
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
      await queryInterface.removeConstraint('allowance_master', 'unique_code_constraint', { transaction });
      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
};