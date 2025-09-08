// Fix for NodeJS.AsyncIterator type compatibility
declare namespace NodeJS {
    interface AsyncIterator<T> {
        next(): Promise<IteratorResult<T>>;
        return?(): Promise<IteratorResult<T>>;
        throw?(error?: any): Promise<IteratorResult<T>>;
    }
}

declare module 'db-config/config' {
    interface DbConfig {
        dialect: string;
        database: string;
        username: string;
        password: string;
        host: string;
        port: number;
    }

    interface Config {
        development: DbConfig;
        test: DbConfig;
        production: DbConfig;
    }

    const dbConfig: Config;
    export default dbConfig;
}
