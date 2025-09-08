import { celebrate, Joi, Segments } from "celebrate";

export const getInsightsSchema = celebrate({
    [Segments.PARAMS]: Joi.object({
        period: Joi.string().valid('daily', 'weekly', 'monthly', 'quarterly', 'yearly').required(),
    }),
    [Segments.QUERY]: Joi.object({
        // Time filters
        start_date: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).optional(),
        end_date: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).optional(),
        year: Joi.number().integer().min(2020).max(2030).optional(),
        quarter: Joi.number().integer().min(1).max(4).optional(),
        month: Joi.number().integer().min(1).max(12).optional(),
        week: Joi.number().integer().min(1).max(53).optional(),

        // Geographic filters
        store_code: Joi.alternatives().try(
            Joi.string(),
            Joi.array().items(Joi.string())
        ).optional(),
        geo_level1_code: Joi.alternatives().try(
            Joi.string(),
            Joi.array().items(Joi.string())
        ).optional(),
        geo_level2_code: Joi.alternatives().try(
            Joi.string(),
            Joi.array().items(Joi.string())
        ).optional(),
        geo_level3_code: Joi.alternatives().try(
            Joi.string(),
            Joi.array().items(Joi.string())
        ).optional(),
        geo_level4_code: Joi.alternatives().try(
            Joi.string(),
            Joi.array().items(Joi.string())
        ).optional(),
        geo_level5_code: Joi.alternatives().try(
            Joi.string(),
            Joi.array().items(Joi.string())
        ).optional(),

        // Product filters
        product_code: Joi.alternatives().try(
            Joi.string(),
            Joi.array().items(Joi.string())
        ).optional(),
        prod_level1_code: Joi.alternatives().try(
            Joi.string(),
            Joi.array().items(Joi.string())
        ).optional(),
        prod_level2_code: Joi.alternatives().try(
            Joi.string(),
            Joi.array().items(Joi.string())
        ).optional(),
        prod_level3_code: Joi.alternatives().try(
            Joi.string(),
            Joi.array().items(Joi.string())
        ).optional(),
        prod_level4_code: Joi.alternatives().try(
            Joi.string(),
            Joi.array().items(Joi.string())
        ).optional(),
        supplier_code: Joi.alternatives().try(
            Joi.string(),
            Joi.array().items(Joi.string())
        ).optional(),
        product_brand_value: Joi.alternatives().try(
            Joi.string(),
            Joi.array().items(Joi.string())
        ).optional(),

        // Aggregation and grouping
        group_by: Joi.alternatives().try(
            Joi.string(),
            Joi.array().items(Joi.string())
        ).valid(
            'store_code', 'geo_level1_code', 'geo_level2_code', 'geo_level3_code', 'geo_level4_code', 'geo_level5_code',
            'product_code', 'prod_level1_code', 'prod_level2_code', 'prod_level3_code', 'prod_level4_code',
            'supplier_code', 'product_brand_value'
        ).optional(),

        // Metrics selection
        metrics: Joi.alternatives().try(
            Joi.string(),
            Joi.array().items(Joi.string())
        ).valid(
            'total_qty', 'total_net_value', 'total_extended_price', 'total_vat_value',
            'total_discount_value', 'total_cost_value', 'transaction_count', 'line_count'
        ).optional(),

        // Pagination
        page: Joi.number().integer().min(1).default(1).optional(),
        limit: Joi.number().integer().min(1).max(1000).default(100).optional(),

        // Sorting
        sort_by: Joi.string().valid(
            'total_qty', 'total_net_value', 'total_extended_price', 'total_vat_value',
            'total_discount_value', 'total_cost_value', 'transaction_count', 'line_count',
            'store_code', 'product_code'
        ).default('total_net_value').optional(),
        sort_order: Joi.string().valid('asc', 'desc').default('desc').optional(),
    }),
});

export const getComparisonInsightsSchema = celebrate({
    [Segments.PARAMS]: Joi.object({
        period: Joi.string().valid('daily', 'weekly', 'monthly', 'quarterly', 'yearly').required(),
    }),
    [Segments.QUERY]: Joi.object({
        // Current period
        current_start_date: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).required(),
        current_end_date: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).required(),

        // Previous period for comparison
        previous_start_date: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).required(),
        previous_end_date: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).required(),

        // Filters (same as above but simplified for comparison)
        store_code: Joi.alternatives().try(
            Joi.string(),
            Joi.array().items(Joi.string())
        ).optional(),
        product_code: Joi.alternatives().try(
            Joi.string(),
            Joi.array().items(Joi.string())
        ).optional(),
        geo_level1_code: Joi.string().optional(),
        prod_level1_code: Joi.string().optional(),

        // Metrics for comparison
        metrics: Joi.alternatives().try(
            Joi.string(),
            Joi.array().items(Joi.string())
        ).valid(
            'total_qty', 'total_net_value', 'total_extended_price', 'total_vat_value',
            'total_discount_value', 'total_cost_value', 'transaction_count', 'line_count'
        ).default(['total_net_value', 'total_qty']).optional(),

        // Grouping
        group_by: Joi.string().valid(
            'store_code', 'product_code', 'geo_level1_code', 'prod_level1_code'
        ).optional(),
    }),
});

export const getTrendAnalysisSchema = celebrate({
    [Segments.PARAMS]: Joi.object({
        period: Joi.string().valid('daily', 'weekly', 'monthly', 'quarterly', 'yearly').required(),
    }),
    [Segments.QUERY]: Joi.object({
        start_date: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).required(),
        end_date: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).required(),

        // Filters
        store_code: Joi.string().optional(),
        product_code: Joi.string().optional(),
        geo_level1_code: Joi.string().optional(),
        prod_level1_code: Joi.string().optional(),

        // Trend analysis specific
        metric: Joi.string().valid(
            'total_qty', 'total_net_value', 'total_extended_price', 'total_cost_value'
        ).default('total_net_value').required(),

        // Moving average window
        moving_average_window: Joi.number().integer().min(2).max(12).default(4).optional(),
    }),
});

export const getTopPerformersSchema = celebrate({
    [Segments.PARAMS]: Joi.object({
        period: Joi.string().valid('daily', 'weekly', 'monthly', 'quarterly', 'yearly').required(),
        category: Joi.string().valid('products', 'stores', 'suppliers', 'brands').required(),
    }),
    [Segments.QUERY]: Joi.object({
        start_date: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).required(),
        end_date: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).required(),

        // Filters
        geo_level1_code: Joi.string().optional(),
        prod_level1_code: Joi.string().optional(),

        // Performance metrics
        metric: Joi.string().valid(
            'total_qty', 'total_net_value', 'total_extended_price', 'total_cost_value'
        ).default('total_net_value').required(),

        // Top N performers
        top_n: Joi.number().integer().min(1).max(100).default(10).optional(),

        // Performance type
        performance_type: Joi.string().valid('top', 'bottom').default('top').optional(),
    }),
});
