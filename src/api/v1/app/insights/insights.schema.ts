import { Joi, Segments } from "celebrate";

export const getDailySalesInsightsSchema = {
    [Segments.QUERY]: Joi.object({
        // Period type for table selection
        periodType: Joi.string().valid('daily', 'weekly', 'monthly', 'quarterly', 'yearly').default('daily').optional(),

        // Date filters
        startDate: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).optional(),
        endDate: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).optional(),

        // Store filter
        storeCode: Joi.string().optional(),

        // Product filters
        productCode: Joi.string().optional(),
        supplierCode: Joi.string().optional(),

        // Product level filters
        prodLevel1Code: Joi.string().optional(),
        prodLevel2Code: Joi.string().optional(),
        prodLevel3Code: Joi.string().optional(),
        prodLevel4Code: Joi.string().optional(),

        // Pagination (for future use)
        page: Joi.number().integer().min(1).default(1).optional(),
        limit: Joi.number().integer().min(1).max(1000).default(100).optional(),

        // Sorting (for future use)
        sortBy: Joi.string().valid(
            'agg_date', 'total_qty', 'total_net_value', 'total_extended_price',
            'total_vat_value', 'total_discount_value', 'total_cost_value',
            'transaction_count', 'line_count', 'store_code', 'product_code'
        ).default('agg_date').optional(),
        sortOrder: Joi.string().valid('asc', 'desc').default('desc').optional(),
    }),
};

export const getWeeklySalesInsightsSchema = {
    [Segments.QUERY]: Joi.object({
        // Date filters mapped to week boundaries
        startDate: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).optional(),
        endDate: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).optional(),

        // Optional year/week filters
        aggYear: Joi.number().integer().min(2000).max(2100).optional(),
        aggWeek: Joi.number().integer().min(1).max(53).optional(),

        // Identifiers / filters
        storeCode: Joi.string().optional(),
        productCode: Joi.string().optional(),
        supplierCode: Joi.string().optional(),

        // Product hierarchy
        prodLevel1Code: Joi.string().optional(),
        prodLevel2Code: Joi.string().optional(),
        prodLevel3Code: Joi.string().optional(),
        prodLevel4Code: Joi.string().optional(),

        // Pagination
        page: Joi.number().integer().min(0).default(0).optional(),
        limit: Joi.number().integer().min(1).max(1000).default(100).optional(),

        // Sorting
        sortBy: Joi.string().valid(
            'agg_year', 'agg_week', 'week_start_date', 'week_end_date',
            'total_qty', 'total_net_value', 'total_extended_price',
            'total_vat_value', 'total_discount_value', 'total_cost_value',
            'transaction_count', 'line_count', 'store_code', 'product_code'
        ).default('agg_year').optional(),
        sortOrder: Joi.string().valid('asc', 'desc').default('desc').optional(),
    }),
};

export const getStoreInsightsSchema = {
    [Segments.QUERY]: Joi.object({
        search: Joi.string().trim().optional(),
        // Period type
        periodType: Joi.string()
            .valid("daily", "weekly", "monthly", "quarterly", "yearly")
            .required(),

        // From / To based on periodType
        from: Joi.when("periodType", {
            switch: [
                { is: "daily", then: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).required() }, // YYYY-MM-DD
                { is: "weekly", then: Joi.string().pattern(/^\d{1,2}-\d{4}$/).required() },    // W-YYYY
                { is: "monthly", then: Joi.string().pattern(/^\d{1,2}-\d{4}$/).required() },   // M-YYYY
                { is: "quarterly", then: Joi.string().pattern(/^[1-4]-\d{4}$/).required() },   // Q-YYYY
                { is: "yearly", then: Joi.string().pattern(/^\d{4}$/).required() }             // YYYY
            ],
            otherwise: Joi.forbidden()
        }),
        to: Joi.when("periodType", {
            switch: [
                { is: "daily", then: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).required() },
                { is: "weekly", then: Joi.string().pattern(/^\d{1,2}-\d{4}$/).required() },
                { is: "monthly", then: Joi.string().pattern(/^\d{1,2}-\d{4}$/).required() },
                { is: "quarterly", then: Joi.string().pattern(/^[1-4]-\d{4}$/).required() },
                { is: "yearly", then: Joi.forbidden() } // only single year allowed
            ],
            otherwise: Joi.forbidden()
        }),

        // Store filter
        storeCodes: Joi.array().items(Joi.string()).optional(),
        supplierCodes: Joi.array().items(Joi.string()).optional(),
        // Pagination
        page: Joi.number().integer().min(0).default(0).optional(),
        size: Joi.number().integer().min(1).max(1000).default(100).optional(),

        // Sorting
        sort: Joi.string().valid(
            "sector_code",
            "sector_description",
            "store_code",
            "store_description",
            "net_sale_value",
            "net_sale_value_ly",
            "net_sale_unit",
            "net_sale_unit_ly",
            "net_sale_value_growth_pct",
            "net_sale_unit_growth_pct"
        ).default("store_code").optional(),
        order: Joi.string().valid("asc", "desc", "ASC", "DESC").default("asc").optional(),
        departments: Joi.array().items(Joi.string()).optional(),
        classes: Joi.array().items(Joi.string()).optional(),
        subClasses: Joi.array().items(Joi.string()).optional(),
    })
};

export const getFilterValidator = {
    [Segments.QUERY]: {
        departments: Joi.array().items(Joi.string()).optional(),
        classes: Joi.array().items(Joi.string()).optional(),
        subClasses: Joi.array().items(Joi.string()).optional(),
    }
}