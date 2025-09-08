'use strict';
const DataTypes = require("sequelize").DataTypes;
module.exports = {
  async up(queryInterface, Sequelize) {
    // Insert data from poh_invs to poh_invs_files
    await queryInterface.sequelize.query(`
      INSERT INTO poh_invs_files (poh_invs_id, invoice_document, unique_document_name)
      SELECT id, invoice_document, unique_document_name
      FROM poh_invs
      WHERE invoice_document IS NOT NULL
    `);
  },

  async down(queryInterface, Sequelize) {
    // Rollback: remove inserted records
    await queryInterface.sequelize.query(`
      DELETE FROM poh_invs_files
      WHERE (poh_invs_id, invoice_document, unique_document_name) IN (
        SELECT id, invoice_document, unique_document_name
        FROM poh_invs
      )
    `);
  }
};
