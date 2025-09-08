import IORedis from 'ioredis';
import { redisConfig } from './redis.con'
// Create a Redis client with the configuration options
const redisClient = new IORedis(redisConfig);

// Handle Redis connection events
redisClient.on('error', (err) => {
    console.log("❌ ~ Redis connection error:", err)
    // Handle error, e.g., alerting or shutdown
});

redisClient.on('connect', () => {
    console.log('✅ Connected to Redis successfully');
});

redisClient.on('end', () => {
    console.error('🚀 ~ Redis connection closed');
});

// Export the Redis client
export default redisClient;
