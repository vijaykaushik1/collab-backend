'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const transaction = await queryInterface.sequelize.transaction();
    try {
      // BEFORE INSERT Trigger
      await queryInterface.sequelize.query(`
        CREATE TRIGGER trg_before_insert_reject_delivery_task
        BEFORE INSERT ON poh_grn
        FOR EACH ROW
        BEGIN
          UPDATE poh_schedules ps
          SET ps.delivery_task_status = 'rejected',
              ps.can_reschedule = 0
          WHERE EXISTS (
            SELECT 1
            FROM po_headers ph
            WHERE ph.po_number = NEW.po_trans_no
              AND ph.po_status = 3
              AND ph.po_acknowledge_status = 2
              AND ps.po_number = NEW.po_trans_no
          )
          AND ps.delivery_task_status NOT IN ('rejected', 'approved');
        END;
      `, { transaction });

      // BEFORE UPDATE Trigger
      await queryInterface.sequelize.query(`
        CREATE TRIGGER trg_before_update_reject_delivery_task
        BEFORE UPDATE ON poh_grn
        FOR EACH ROW
        BEGIN
          UPDATE poh_schedules ps
          SET ps.delivery_task_status = 'rejected',
              ps.can_reschedule = 0
          WHERE EXISTS (
            SELECT 1
            FROM po_headers ph
            WHERE ph.po_number = NEW.po_trans_no
              AND ph.po_status = 3
              AND ph.po_acknowledge_status = 2
              AND ps.po_number = NEW.po_trans_no
          )
          AND ps.delivery_task_status NOT IN ('rejected', 'approved');
        END;
      `, { transaction });

      await transaction.commit();
    } catch (err) {
      console.log("🚀 ~ up create-before-trigger-reject_delivery_schedule ~ err:", err);
      await transaction.rollback();
      throw err;
    }
  },

  async down(queryInterface, Sequelize) {
    const transaction = await queryInterface.sequelize.transaction();
    try {
      await queryInterface.sequelize.query(`DROP TRIGGER IF EXISTS trg_before_insert_reject_delivery_task;`, { transaction });
      await queryInterface.sequelize.query(`DROP TRIGGER IF EXISTS trg_before_update_reject_delivery_task;`, { transaction });
      await transaction.commit();
    } catch (err) {
      console.log("🚀 ~ down create-before-trigger-reject_delivery_schedule ~ err:", err);
      await transaction.rollback();
      throw err;
    }
  }
};
