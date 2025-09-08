'use strict';

module.exports = {
    up: async (queryInterface, Sequelize) => {
        const transaction = await queryInterface.sequelize.transaction();
        try {
            // Truncate all tables before adding unique constraints to avoid duplicate data issues
            await queryInterface.sequelize.query('TRUNCATE TABLE vendor_product_discount', { transaction });
            await queryInterface.sequelize.query('TRUNCATE TABLE product_upc_dim', { transaction });
            await queryInterface.sequelize.query('TRUNCATE TABLE product_set_attr_dim', { transaction });

            // Add unique constraint to vendor_product_discount table
            // Similar pattern to product_vendor_allowance unique constraint
            await queryInterface.addConstraint("vendor_product_discount", {
                fields: [
                    "product_code",
                    "vendor_code",
                    "discount_id",
                    "product_discount_level",
                    "product_discount_seq",
                    "product_discount_value",
                    "product_discount_per",
                    "product_discount_valid_from",
                    "product_discount_valid_to"
                ],
                type: "unique",
                name: "unique_vendor_product_discount"
            }, { transaction });

            // Add unique constraint to product_upc_dim table on all three columns
            await queryInterface.addConstraint("product_upc_dim", {
                fields: [
                    "product_code",
                    "product_upc_code",
                    "product_upc_type"
                ],
                type: "unique",
                name: "unique_product_upc_dim"
            }, { transaction });

            // Add unique constraint to product_set_attr_dim table on both columns
            await queryInterface.addConstraint("product_set_attr_dim", {
                fields: [
                    "pack_code",
                    "component_code"
                ],
                type: "unique",
                name: "unique_product_set_attr_dim"
            }, { transaction });

            await transaction.commit();
        } catch (error) {
            await transaction.rollback();
            console.error('Migration up error:', error);
            throw error;
        }
    },

    down: async (queryInterface, Sequelize) => {
        const transaction = await queryInterface.sequelize.transaction();
        try {
            // Remove all unique constraints in reverse order
            await queryInterface.removeConstraint("product_set_attr_dim", "unique_product_set_attr_dim", { transaction });

            await queryInterface.removeConstraint("product_attr_mapping", "unique_product_attr_mapping", { transaction });

            await queryInterface.removeConstraint("product_upc_dim", "unique_product_upc_dim", { transaction });

            await queryInterface.removeConstraint("vendor_product_discount", "unique_vendor_product_discount", { transaction });

            await transaction.commit();
        } catch (error) {
            await transaction.rollback();
            console.error('Migration down error:', error);
            throw error;
        }
    }
};
