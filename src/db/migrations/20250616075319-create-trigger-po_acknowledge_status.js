'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const transaction = await queryInterface.sequelize.transaction();
    try {
      await queryInterface.sequelize.query(`
        CREATE TRIGGER trg_before_insert_po_acknowledge_status
        BEFORE INSERT ON poh_grn
        FOR EACH ROW
        BEGIN
          UPDATE po_headers
          SET po_acknowledge_status = '2'
          WHERE po_status = 3
            AND po_acknowledge_status = '1'
            AND po_number = NEW.po_trans_no;
        END;
      `, { transaction });

      await queryInterface.sequelize.query(`
        CREATE TRIGGER trg_before_update_po_acknowledge_status
        BEFORE UPDATE ON poh_grn
        FOR EACH ROW
        BEGIN
          UPDATE po_headers
          SET po_acknowledge_status = '2'
          WHERE po_status = 3
            AND po_acknowledge_status = '1'
            AND po_number = NEW.po_trans_no;
        END;
      `, { transaction });

      await transaction.commit();
    } catch (err) {
      console.error("🚀 ~ up create-before-trigger-po_acknowledge_status ~ err:", err);
      await transaction.rollback();
      throw err;
    }
  },

  async down(queryInterface, Sequelize) {
    const transaction = await queryInterface.sequelize.transaction();
    try {
      await queryInterface.sequelize.query(`DROP TRIGGER IF EXISTS trg_before_insert_po_acknowledge_status;`, { transaction });
      await queryInterface.sequelize.query(`DROP TRIGGER IF EXISTS trg_before_update_po_acknowledge_status;`, { transaction });
      await transaction.commit();
    } catch (err) {
      console.error("🚀 ~ down create-before-trigger-po_acknowledge_status ~ err:", err);
      await transaction.rollback();
      throw err;
    }
  }
};
