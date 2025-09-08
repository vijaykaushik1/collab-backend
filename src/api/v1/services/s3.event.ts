import Queue from 'bull';
import { redisConfig } from '../../../config/redis.con';
import { processPoHeaders, processPoLines, processPoAllowance, processRtvHeader, processRtvLines, processSuppliers, processProducts, processStores, processPolGrnVouchers, processPoPayments, processPaymentTerms, processProductUpcDims, processProductVendorCostDim, processVendorAllowances, processProductVendorAllowances, processVendorProductDiscounts, processProductAttrDims, processProductSetAttrDims, processGLCompanies, processAllowanceImpacts, processAllowanceMasters, processBrandMasters, processBuyers, processDiscountMasters, processVendorBrandMapping, processBillCreditNotes, processBillCreditApplications, processSaleHeader, processSaleLine, processEwtLogs } from '../app/upload/upload.service';
import logger from '../../../logging/log';
import config from '../../../config/global.constants';
const { S3_EVENT_INDEX_PREFIX } = config;
import { InterfaceLog } from '../../../db/models/index';
// Create a new Queue
const s3EventQueue = new Queue('s3-event-queue', { redis: redisConfig });

// Log successful Redis connection
s3EventQueue.on('ready', () => {
    logger.info('Redis connection established successfully', null, S3_EVENT_INDEX_PREFIX);
    console.log('Redis connection established successfully');
});

// Error handling for Redis connection
s3EventQueue.on('error', (err) => {
    logger.error('Redis error occurred:', err);
    console.error('Redis error occurred:', err.message);
});

// Handling stalled jobs
s3EventQueue.on('stalled', (job) => {
    logger.warning(`Job ${job.id} stalled and is being retried`, job);
    console.warn(`Job ${job.id} stalled`);
});


const checkQueueCompletion = async () => {
    const counts = await s3EventQueue.getJobCounts();
    const totalJobs = counts.waiting + counts.active + counts.delayed + counts.failed;

    if (totalJobs === 0) {
        logger.info('✅ a S3 event jobs have been processed.', null, S3_EVENT_INDEX_PREFIX);
        console.log('✅ a S3 event jobs have been processed.');
    }
};

// Process jobs in the queue based on event type
s3EventQueue.process(1, async (job) => {
    const { type, record } = job?.data;
    console.log("🚀 ~ s3EventQueue.process ~ type, record:", type, record)

    const jobTypes: any = {
        'processAllowanceMastersS3Event': processAllowanceMasters,
        'processAllowanceImpactsS3Event': processAllowanceImpacts,
        'processBrandMastersS3Event': processBrandMasters,
        'processGLCompaniesS3Event': processGLCompanies,
        'processSuppliersS3Event': processSuppliers,
        'processProductsS3Event': processProducts,
        'processStoresS3Event': processStores,
        'processBuyersS3Event': processBuyers,
        'processProductUpcDimsS3Event': processProductUpcDims,
        'processVendorAllowancesS3Event': processVendorAllowances,
        'processDiscountMastersS3Event': processDiscountMasters,
        'processPoAllowancesS3Event': processPoAllowance,
        'processPoHeaderS3Event': processPoHeaders,
        'processPoLinesS3Event': processPoLines,
        'processRtvHeaderS3Event': processRtvHeader,
        'processRtvLinesS3Event': processRtvLines,
        'processPolGrnVouchersS3Event': processPolGrnVouchers,
        'processPoPaymentsS3Event': processPoPayments,
        'processPaymentTermsS3Event': processPaymentTerms,
        'processProductVendorCostDimS3Event': processProductVendorCostDim,
        'processProductVendorAllowancesS3Event': processProductVendorAllowances,
        // 'processProductSecondaryVendorDimsS3Event': processProductSecondaryVendorDims,
        'processVendorProductDiscountsS3Event': processVendorProductDiscounts,
        'processProductAttrDimsS3Event': processProductAttrDims,
        'processProductSetAttrDimsS3Event': processProductSetAttrDims,
        'processVendorBrandMappingS3Event': processVendorBrandMapping,
        'processBillCreditNotesS3Event': processBillCreditNotes,
        'processBillCreditApplicationsS3Event': processBillCreditApplications,
        'processSaleHeaderS3Event': processSaleHeader,
        'processSaleLineS3Event': processSaleLine,
        'processEwtPaymentLinkS3Event': processEwtLogs,
        // Add more job types as needed
    };

    const processFunction = jobTypes[type];

    if (processFunction) {
        logger.info(`🔃 Job ${job.id} (${job?.data?.type}) (${type}) process started`, job?.data, S3_EVENT_INDEX_PREFIX);
        await InterfaceLog.update({
            fileProcessingDateTime: new Date(),
        }, {
            where: { s3PoPath: record?.objectKey }
        });
        try {
            await processFunction(record);
        } catch (error) {
            logger.error(`❌ Error Job ${job.id} (${job?.data?.type}) (${type}) error found`, job?.data, S3_EVENT_INDEX_PREFIX);
        }
        await InterfaceLog.update({
            fileCompletionDateTime: new Date(),
        }, {
            where: { s3PoPath: record?.objectKey }
        });
        logger.info(`Job ${job.id} (${job?.data?.type}) processed successfully`, job?.data, S3_EVENT_INDEX_PREFIX);
        logger.info(`✅ Job ${job.id} (${job?.data?.type}) (${type}) completed successfully`, job?.data, S3_EVENT_INDEX_PREFIX);
    } else {
        logger.warning(`⚠️ Unknown job type: ${type}`, job?.data?.type, S3_EVENT_INDEX_PREFIX);
    }
    // Check if all jobs are processed
    checkQueueCompletion();
});

// Handling failed jobs
s3EventQueue.on('failed', (job, err) => {
    logger.error(`Job ${job.id} (${job?.data?.type}) failed:`, err, S3_EVENT_INDEX_PREFIX);
    console.error(`❌ Job ${job.id} (${job?.data?.type}) failed:`, err.message);
    checkQueueCompletion();
});

// Handling completed jobs
s3EventQueue.on('completed', (job) => {
    logger.info(`Job ${job.id} (${job?.data?.type}) completed successfully`, job, S3_EVENT_INDEX_PREFIX);
    console.log(`✅ Job ${job.id} (${job?.data?.type}) completed successfully`);
});

export { s3EventQueue };
