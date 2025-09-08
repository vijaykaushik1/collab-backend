export interface OrderSuggestionItem {
    vendor_code: number;
    store_code: number;
    product_code: number;
    qty: number;
    upc: string;
    remarks: string;
}

export interface OrderSuggestionRequestBody {
    data: OrderSuggestionItem[];
}