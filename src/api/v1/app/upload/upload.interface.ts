export interface RetrieveConfigParams {
    limit: number;
    offset: number;
}

export interface ConfigParams {
    id?: number;
    moduleName: string;
    configChildren: { id?: number; fieldName: string }[];
}