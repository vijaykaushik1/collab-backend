import { S3Client, ListBucketsCommand } from '@aws-sdk/client-s3';

const s3 = new S3Client({
    region: process.env.AWS_REGION,
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
    },
});

// Test connection
(async () => {
    try {
        await s3.send(new ListBucketsCommand({}));
        console.log('✅ S3 connected.');
    } catch (err) {
        console.error('❌ S3 connection error: ', err);
    }
})();

export default s3;
