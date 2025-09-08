"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // MySQL doesn't allow modifying both default and ON UPDATE in one query sometimes, so use raw SQL
    await queryInterface.sequelize.query(`
      ALTER TABLE poh_schedules 
      MODIFY COLUMN created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      MODIFY COLUMN updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;
    `);
  },

  down: async (queryInterface, Sequelize) => {
    // Revert to previous behavior (only default value, no auto update)
    await queryInterface.sequelize.query(`
      ALTER TABLE poh_schedules 
      MODIFY COLUMN created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      MODIFY COLUMN updated_at DATETIME DEFAULT CURRENT_TIMESTAMP;
    `);
  }
};
