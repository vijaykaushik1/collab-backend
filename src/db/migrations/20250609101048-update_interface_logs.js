'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.query(`
      ALTER TABLE interface_logs 
      MODIFY COLUMN interface_type 
      ENUM('DAILY', 'INTRA_DAY', 'EWT') 
      NULL;
    `);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.sequelize.query(`
      ALTER TABLE interface_logs 
      MODIFY COLUMN interface_type 
      ENUM('DAILY', 'INTRA_DAY') 
      NULL;
    `);
  }
};
