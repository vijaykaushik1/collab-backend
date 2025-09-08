import { ClickHouse } from 'clickhouse';
const env = process.env.NODE_ENV;
export const clickhouse = new ClickHouse({
    url: `http://${process.env.CLICKHOUSE_HOST || 'localhost'}`,
    port: parseInt(process.env.CLICKHOUSE_PORT || '8123'),
    // debug: ["development", "uat"].includes(env) ? console.log : false,
    basicAuth: {
        username: process.env.CLICKHOUSE_USERNAME || 'default',
        password: process.env.CLICKHOUSE_PASSWORD || '',
    },
    isUseQueryEvents: false,
    config: {
        session_id: 'node-session',
        session_timeout: 60,
        output_format_json_quote_64bit_integers: 0,
        enable_http_compression: 0,
        database: process.env.CLICKHOUSE_DATABASE || 'default',
    },
    format: "json"
});
