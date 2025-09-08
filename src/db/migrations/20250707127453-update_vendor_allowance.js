'use strict';
module.exports = {
    up: async (queryInterface, Sequelize) => {
        try {
            // Step 1: Drop the foreign key constraint first
            await queryInterface.removeConstraint("vendor_allowances", "vendor_allowances_ibfk_1");

            // Step 2: Now we can drop the unique constraint
            await queryInterface.removeConstraint("vendor_allowances", "unique_vendor_allowances");

            // Step 3: Add the new unique constraint
            await queryInterface.addConstraint("vendor_allowances", {
                fields: [
                    "allowance_id",
                    "supplier_code",
                    "allowance_per",
                    "allowance_amount"
                ],
                type: "unique",
                name: "unique_vendor_allowances"
            });

            // Step 4: Recreate the foreign key constraint
            await queryInterface.addConstraint("vendor_allowances", {
                fields: ["allowance_id"],
                type: "foreign key",
                name: "vendor_allowances_ibfk_1",
                references: {
                    table: "allowance_master",
                    field: "id"
                },
                onUpdate: "CASCADE",
                onDelete: "RESTRICT"
            });
        } catch (error) {
            console.error('Migration up error:', error);
            throw error;
        }
    },

    down: async (queryInterface) => {
        try {
            // Step 1: Drop the foreign key constraint
            await queryInterface.removeConstraint("vendor_allowances", "vendor_allowances_ibfk_1");

            // Step 2: Drop the current unique constraint
            await queryInterface.removeConstraint("vendor_allowances", "unique_vendor_allowances");

            // Step 3: Recreate the original unique constraint (if you know what it was)
            // You may need to adjust this based on the original constraint fields
            await queryInterface.addConstraint("vendor_allowances", {
                fields: ["allowance_id", "supplier_code"], // Adjust based on original constraint
                type: "unique",
                name: "unique_vendor_allowances"
            });

            // Step 4: Recreate the foreign key constraint
            await queryInterface.addConstraint("vendor_allowances", {
                fields: ["allowance_id"],
                type: "foreign key",
                name: "vendor_allowances_ibfk_1",
                references: {
                    table: "allowance_master",
                    field: "id"
                },
                onUpdate: "CASCADE",
                onDelete: "RESTRICT"
            });
        } catch (error) {
            console.error('Migration down error:', error);
            throw error;
        }
    }
};