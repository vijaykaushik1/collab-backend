import { createLogger, format, Logger } from 'winston';
import { ElasticsearchTransport, ElasticsearchTransportOptions } from 'winston-elasticsearch';
import dotenv from 'dotenv';
import DailyRotateFile from 'winston-daily-rotate-file';
import { v1 as uuidv1 } from 'uuid';
import logger from '../logging/log';
const packagejson = require('../../package.json');
dotenv.config();

const LOG_FILENAME = 'output';
const { combine, timestamp, errors, json } = format;
const DIRNAME = __dirname;
const ENV = process.env;

export const levels = {
    error: 0,
    warn: 1,
    http: 2,
    info: 3,
    debug: 4,
};

export const elasticTransport = (spanTracerId: string, indexPrefix: string): ElasticsearchTransportOptions => {
    try {
        const esTransportOpts: ElasticsearchTransportOptions = {
            level: 'debug',
            indexPrefix,
            indexSuffixPattern: 'YYYY-MM-DD',
            transformer: (logData: any) => {
                // console.log("🚀 ~ elasticTransport ~ logData:", logData)
                const spanId = spanTracerId;
                let transformedData: any;
                if (logData.meta && logData.meta.data instanceof Error) {
                    transformedData = {
                        message: logData.meta.data.message,
                        stack: logData.meta.data.stack,
                        name: logData.meta.data.name,
                        code: (logData.meta.data as any).code || null,
                    };
                } else if (logData.meta && typeof logData.meta.data === 'object') {
                    transformedData = logData.meta.data; // Log the object as-is
                } else {
                    transformedData = logData.meta.data || {}; // Default to an empty object
                }
                const finalData = {
                    '@timestamp': new Date(),
                    severity: logData.level,
                    // stack: logData.meta.stack,
                    service_name: packagejson.name,
                    service_version: packagejson.version,
                    message: `${logData.message}`,
                    data: JSON.stringify(transformedData),
                    span_id: spanId,
                    utcTimestamp: logData.timestamp
                };

                // Log the final transformed data for debugging
                // console.log("🚀 ~ Transformed logData:", finalData);

                return finalData;
            },
            clientOpts: {
                node: ENV.ELASTIC_URL,
                maxRetries: 5,
                requestTimeout: 10000,
                sniffOnStart: false,
                auth: {
                    username: ENV.ELASTIC_USER,
                    password: ENV.ELASTIC_PASSWORD,
                },
            },
        };
        return esTransportOpts;
    } catch (error) {
        logger.error(`Error in elastic transport function:`, error)
        throw new Error(error);
    }
};

export const transport = new DailyRotateFile({
    filename: `${DIRNAME}/../../logs/${LOG_FILENAME}-%DATE%.log`,
    datePattern: 'YYYY-MM-DD-HH',
    zippedArchive: true,
    maxFiles: '7d',
    maxSize: '20m',
    frequency: '3h',
});

transport.setMaxListeners(10);

let loggerInstance: Logger | null = null;

export const logTransport = (indexPrefix: string): Logger => {
    if (!loggerInstance) {
        const spanTracerId = uuidv1();
        loggerInstance = createLogger({
            level: 'debug',
            levels,
            format: combine(timestamp(), errors({ stack: true }), json()),
            transports: [
                transport,
                new ElasticsearchTransport({
                    ...elasticTransport(spanTracerId, indexPrefix),
                }),
            ],
            handleExceptions: true,
        });
    }
    return loggerInstance;
};