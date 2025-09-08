import { logTransport } from './elastic';
import config from '../config/global.constants'
const {
    DEFAULT_INDEX_PREFIX,
    LOCALHOST_CONDITION_INDEX_PREFIX,
    DEVELOPMENT_CONDITION_INDEX_PREFIX,
    QA_CONDITION_INDEX_PREFIX,
    PRODUCTION_CONDITION_INDEX_PREFIX,
    LOCALHOST_CONCAT_INDEX_PREFIX,
    DEVELOPMENT_CONCAT_INDEX_PREFIX,
    QA_CONCAT_INDEX_PREFIX,
    PRODUCTION_CONCAT_INDEX_PREFIX,
} = config;
const ENV = process.env;

const getIndex = (indexPrefix: string = DEFAULT_INDEX_PREFIX) => {
    if (ENV.NODE_ENV.toUpperCase() === LOCALHOST_CONDITION_INDEX_PREFIX) {
        indexPrefix = indexPrefix.concat(LOCALHOST_CONCAT_INDEX_PREFIX);
    } else if (ENV.NODE_ENV.toUpperCase() === DEVELOPMENT_CONDITION_INDEX_PREFIX) {
        indexPrefix = indexPrefix.concat(DEVELOPMENT_CONCAT_INDEX_PREFIX);
    } else if (ENV.NODE_ENV.toUpperCase() === QA_CONDITION_INDEX_PREFIX) {
        indexPrefix = indexPrefix.concat(QA_CONCAT_INDEX_PREFIX);
    } else if (ENV.NODE_ENV.toUpperCase() === PRODUCTION_CONDITION_INDEX_PREFIX) {
        indexPrefix = indexPrefix.concat(PRODUCTION_CONCAT_INDEX_PREFIX);
    }
    return indexPrefix;
};

class LoggerClass {
    info(msg: string, data: any, indexPrefix?: string) {
        const logger = logTransport(getIndex(indexPrefix));
        const metaData = { data };
        logger.info(msg, metaData);
    }

    warning(msg: string, data: any, indexPrefix?: string) {
        const logger = logTransport(getIndex(indexPrefix));
        const metaData = { data };
        logger.warn(msg, metaData);
    }

    http(msg: string, data: any, indexPrefix?: string) {
        const logger = logTransport(getIndex(indexPrefix));
        const metaData = { data };
        logger.http(msg, metaData);
    }

    child(data: any, indexPrefix?: string) {
        const logger = logTransport(getIndex(indexPrefix));
        const child = logger.child(data);
        child.http("HTTP log message");
    }

    error(msg: string, data: any, indexPrefix?: string) {
        const logger = logTransport(getIndex(indexPrefix));
        const metaData = { data };
        logger.error(msg, metaData);
    }

    debug(msg: string, data: any, indexPrefix?: string) {
        const logger = logTransport(getIndex(indexPrefix));
        const metaData = { data };
        logger.debug(msg, metaData);
    }
}
export default new LoggerClass();