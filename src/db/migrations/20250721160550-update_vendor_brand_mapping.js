'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const transaction = await queryInterface.sequelize.transaction();
    try {

      // Step 1: Truncate the vendor_brand_mapping table
      await queryInterface.sequelize.query('TRUNCATE TABLE vendor_brand_mapping', { transaction });

      // Step 2: Add unique constraint on the 'vendor_code' and 'brand_id' columns
      await queryInterface.addConstraint('vendor_brand_mapping', {
        fields: ['vendor_code', 'brand_id'],
        type: 'unique',
        name: 'unique_vendor_brand_constraint',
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
      await queryInterface.removeConstraint('vendor_brand_mapping', 'unique_vendor_brand_constraint', { transaction });
      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
};