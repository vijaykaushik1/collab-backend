import Redis from 'ioredis';
import { RedisConfig } from './config.interface';
// Define your Redis configuration
export const redisConfig: RedisConfig = {
    host: process.env.REDIS_HOST || '127.0.0.1',
    port: Number(process.env.REDIS_PORT) || 6379,
    password: process.env.REDIS_PASSWORD || '', // Optional, only if your Redis instance requires a password
    db: 0, // Optional, to specify the database index (default is 0)
    retryStrategy: (times: number) => {
        const delay = Math.min(times * 50, 2000);
        console.log(`Attempting to reconnect to Redis... Retry #${times}`);
        return delay;
    },
};

export const redisClient = new Redis({
    host: redisConfig.host,
    port: redisConfig.port,
    password: redisConfig.password,
    db: redisConfig.db,
    retryStrategy: redisConfig.retryStrategy,
});

redisClient.on('error', (err) => {
    console.error('❌ Redis connection error:', err);
});

redisClient.on('connect', () => {
    console.log('✅ Connected to Redis successfully!');
});