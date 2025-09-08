import db from "../../../../db";
import logger from '../../../../logging/log';
import config from '../../../../config/global.constants';
const { S3_EVENT_INDEX_PREFIX } = config;
export const updatePaymentStatus: any = async () => {
    try {
        let sql = `UPDATE vendor_bills_payments
            SET payment_status = (
                CASE 
                    WHEN po_status = 'PENDING BILL' AND (bill_status = '' OR bill_status IS NULL) 
                        THEN 'Invoice Verification'
                    WHEN is_online = 0 AND po_status = 'FULLY BILLED' AND bill_status = 'PAID IN FULL' AND collection_site IS NULL 
                        THEN 'PAYMENT PROCESSING IN PROGRESS'
                    WHEN is_online = 1 AND check_no IS NOT NULL AND date_transmitted IS NOT NULL 
                        THEN 'PAYMENT CREDITED TO BANK'
                    WHEN is_online = 1 AND check_no IS NULL AND date_transmitted IS NULL 
                        THEN 'PAYMENT PROCESSING IN PROGRESS'
                    WHEN is_online = 1 AND check_no IS NOT NULL AND date_transmitted IS NULL 
                        THEN 'PAYMENT PROCESSING IN PROGRESS'
                    WHEN is_online = 1 AND check_no IS NULL AND date_transmitted IS NOT NULL 
                        THEN 'PAYMENT PROCESSING IN PROGRESS'
                    WHEN is_online = 0 AND received_by IS NOT NULL AND date_released_to_supplier IS NOT NULL 
                        THEN 'RELEASED AND COLLECTED'
                    WHEN is_online = 0 AND collection_site IS NOT NULL AND collection_site = 'CEBU' AND date_transmitted IS NOT NULL 
                        THEN 'CHECK READY FOR COLLECTION'
                    WHEN is_online = 0 AND collection_site IS NOT NULL AND collection_site <> 'CEBU' AND date_transmitted IS NOT NULL 
                        THEN 'CHECK IN TRANSIT'
                    WHEN is_online = 0 AND collection_site <> 'CEBU' AND date_received_from_hq_releasing IS NOT NULL 
                        THEN 'CHECK READY FOR COLLECTION'
                    
                END
            ) WHERE payment_status IS NULL OR payment_status NOT IN('RELEASED AND COLLECTED', 'PAYMENT CREDITED TO BANK')`;
        const data: any = await db.sequelize.query(sql);
        console.log("Payment status updated successfully");
        logger.info(`Payment status updated successfully.`, data, S3_EVENT_INDEX_PREFIX);
    } catch (error) {
        console.error("Error updating payment status:", error);
        logger.error(`Error updating payment status in cron job.`, error, S3_EVENT_INDEX_PREFIX);
    }
}

export const updateDeliveredPo: any = async () => {
    try {
        let sql = `
                    UPDATE po_headers
                        SET po_acknowledge_status = '2'
                    WHERE po_status = 3
                        AND po_acknowledge_status = '1'
                        AND EXISTS (
                            SELECT 1
                            FROM poh_grn
                            WHERE poh_grn.po_trans_no = po_headers.po_number
                        );
                `;
        const data: any = await db.sequelize.query(sql);
        console.log("Delivered PO updated successfully");
        logger.info(`Delivered PO updated successfully.`, data, S3_EVENT_INDEX_PREFIX);
    } catch (error) {
        console.error("Error updating delivered PO:", error);
        logger.error(`Error updating delivered PO in cron job.`, error, S3_EVENT_INDEX_PREFIX);
    }
}

export const RejectDeliverySchedule: any = async () => {
    try {
        let sql = `
            UPDATE poh_schedules ps
            SET delivery_task_status = 'rejected', can_reschedule = 0
            WHERE EXISTS (
            SELECT 1
            FROM poh_grn pg
            JOIN po_headers ph ON pg.po_trans_no = ph.po_number
            WHERE pg.po_trans_no = ps.po_number
              AND ph.po_status = 3
              AND ph.po_acknowledge_status = 2
            )
            AND delivery_task_status <> 'rejected'
            AND delivery_task_status <> 'approved'
        `;
        const data: any = await db.sequelize.query(sql);
        console.log("Delivery schedules rejected successfully");
        logger.info(`Delivery schedules rejected successfully.`, data, S3_EVENT_INDEX_PREFIX);
    } catch (error) {
        console.error("Error rejecting delivery schedule:", error);
        logger.error(`Error rejecting delivery schedule in cron job.`, error, S3_EVENT_INDEX_PREFIX);
    }
}