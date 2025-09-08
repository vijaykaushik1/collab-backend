// Migration 1: Triggers to update `payment_status` in `vendor_bills_payments`
'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      // BEFORE INSERT trigger
      await queryInterface.sequelize.query(`
        CREATE TRIGGER trg_vendor_bills_payments_payment_status_insert
        BEFORE INSERT ON vendor_bills_payments
        FOR EACH ROW
        BEGIN
          IF NEW.po_status = 'PENDING BILL' AND (NEW.bill_status IS NULL OR NEW.bill_status = '') THEN
            SET NEW.payment_status = 'Invoice Verification';
          ELSEIF NEW.is_online = 0 AND NEW.po_status = 'FULLY BILLED' AND NEW.bill_status = 'PAID IN FULL' AND NEW.collection_site IS NULL THEN
            SET NEW.payment_status = 'PAYMENT PROCESSING IN PROGRESS';
          ELSEIF NEW.is_online = 1 AND NEW.check_no IS NOT NULL AND NEW.date_transmitted IS NOT NULL THEN
            SET NEW.payment_status = 'PAYMENT CREDITED TO BANK';
          ELSEIF NEW.is_online = 1 AND NEW.check_no IS NULL AND NEW.date_transmitted IS NULL THEN
            SET NEW.payment_status = 'PAYMENT PROCESSING IN PROGRESS';
          ELSEIF NEW.is_online = 1 AND NEW.check_no IS NOT NULL AND NEW.date_transmitted IS NULL THEN
            SET NEW.payment_status = 'PAYMENT PROCESSING IN PROGRESS';
          ELSEIF NEW.is_online = 1 AND NEW.check_no IS NULL AND NEW.date_transmitted IS NOT NULL THEN
            SET NEW.payment_status = 'PAYMENT PROCESSING IN PROGRESS';
          ELSEIF NEW.is_online = 0 AND NEW.received_by IS NOT NULL AND NEW.date_released_to_supplier IS NOT NULL THEN
            SET NEW.payment_status = 'RELEASED AND COLLECTED';
          ELSEIF NEW.is_online = 0 AND NEW.collection_site IS NOT NULL AND NEW.collection_site = 'CEBU' AND NEW.date_transmitted IS NOT NULL THEN
            SET NEW.payment_status = 'CHECK READY FOR COLLECTION';
          ELSEIF NEW.is_online = 0 AND NEW.collection_site IS NOT NULL AND NEW.collection_site <> 'CEBU' AND NEW.date_transmitted IS NOT NULL THEN
            SET NEW.payment_status = 'CHECK IN TRANSIT';
          ELSEIF NEW.is_online = 0 AND NEW.collection_site <> 'CEBU' AND NEW.date_received_from_hq_releasing IS NOT NULL THEN
            SET NEW.payment_status = 'CHECK READY FOR COLLECTION';
          END IF;
        END;
      `, { transaction });

      // BEFORE UPDATE trigger
      await queryInterface.sequelize.query(`
        CREATE TRIGGER trg_vendor_bills_payments_payment_status_update
        BEFORE UPDATE ON vendor_bills_payments
        FOR EACH ROW
        BEGIN
          IF OLD.payment_status IS NULL OR OLD.payment_status NOT IN ('RELEASED AND COLLECTED', 'PAYMENT CREDITED TO BANK') THEN
            IF NEW.po_status = 'PENDING BILL' AND (NEW.bill_status IS NULL OR NEW.bill_status = '') THEN
              SET NEW.payment_status = 'Invoice Verification';
            ELSEIF NEW.is_online = 0 AND NEW.po_status = 'FULLY BILLED' AND NEW.bill_status = 'PAID IN FULL' AND NEW.collection_site IS NULL THEN
              SET NEW.payment_status = 'PAYMENT PROCESSING IN PROGRESS';
            ELSEIF NEW.is_online = 1 AND NEW.check_no IS NOT NULL AND NEW.date_transmitted IS NOT NULL THEN
              SET NEW.payment_status = 'PAYMENT CREDITED TO BANK';
            ELSEIF NEW.is_online = 1 AND NEW.check_no IS NULL AND NEW.date_transmitted IS NULL THEN
              SET NEW.payment_status = 'PAYMENT PROCESSING IN PROGRESS';
            ELSEIF NEW.is_online = 1 AND NEW.check_no IS NOT NULL AND NEW.date_transmitted IS NULL THEN
              SET NEW.payment_status = 'PAYMENT PROCESSING IN PROGRESS';
            ELSEIF NEW.is_online = 1 AND NEW.check_no IS NULL AND NEW.date_transmitted IS NOT NULL THEN
              SET NEW.payment_status = 'PAYMENT PROCESSING IN PROGRESS';
            ELSEIF NEW.is_online = 0 AND NEW.received_by IS NOT NULL AND NEW.date_released_to_supplier IS NOT NULL THEN
              SET NEW.payment_status = 'RELEASED AND COLLECTED';
            ELSEIF NEW.is_online = 0 AND NEW.collection_site IS NOT NULL AND NEW.collection_site = 'CEBU' AND NEW.date_transmitted IS NOT NULL THEN
              SET NEW.payment_status = 'CHECK READY FOR COLLECTION';
            ELSEIF NEW.is_online = 0 AND NEW.collection_site IS NOT NULL AND NEW.collection_site <> 'CEBU' AND NEW.date_transmitted IS NOT NULL THEN
              SET NEW.payment_status = 'CHECK IN TRANSIT';
            ELSEIF NEW.is_online = 0 AND NEW.collection_site <> 'CEBU' AND NEW.date_received_from_hq_releasing IS NOT NULL THEN
              SET NEW.payment_status = 'CHECK READY FOR COLLECTION';
            END IF;
          END IF;
        END;
      `, { transaction });
    });
  },

  async down(queryInterface) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.sequelize.query(`
        DROP TRIGGER IF EXISTS trg_vendor_bills_payments_payment_status_insert;
      `, { transaction });
      await queryInterface.sequelize.query(`
        DROP TRIGGER IF EXISTS trg_vendor_bills_payments_payment_status_update;
      `, { transaction });
    });
  }
};
