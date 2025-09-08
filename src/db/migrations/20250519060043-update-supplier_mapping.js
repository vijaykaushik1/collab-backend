'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const transaction = await queryInterface.sequelize.transaction();
    try {
      await queryInterface.removeIndex('supplier_mapping', 'idx_supplier_mapping', { transaction });
      await queryInterface.sequelize.query(
        `
        DELETE sm1 FROM supplier_mapping sm1
        INNER JOIN supplier_mapping sm2 
          ON sm1.supplier_code = sm2.supplier_code 
          AND sm1.primary_supplier_code = sm2.primary_supplier_code 
          AND sm1.id > sm2.id
    `,
        { transaction }
      );
      await queryInterface.addIndex('supplier_mapping', ['supplier_code', 'primary_supplier_code'], {
        name: 'idx_supplier_mapping',
        unique: true,
        using: 'BTREE'
      }, { transaction });
      await transaction.commit();
    } catch (error) {
      // If an error occurs, rollback the transaction
      await transaction.rollback();
      // Log the error for debugging purposes
      console.error('Error during migration:', error);
      throw error; // Rethrow the error to ensure the migration fails
    }


  },

  async down(queryInterface, Sequelize) {
    /**
     * Add reverting commands here.
     *
     * Example:
     * await queryInterface.dropTable('users');
     */
  }
};
