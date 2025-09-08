'use strict';

module.exports = {
    up: async (queryInterface, Sequelize) => {
        // Step 1: Remove the existing constraint
        await queryInterface.removeConstraint("po_allowances", "unique_po_allowances");

        // Step 2: Add new unique constraint including po_sequence_no
        await queryInterface.addConstraint("po_allowances", {
            fields: ["po_number", "product_code", "allowance_id", "po_sequence_no"],
            type: "unique",
            name: "unique_po_allowances"
        });
    },

    down: async (queryInterface, Sequelize) => {
        // Rollback: Remove the new constraint
        await queryInterface.removeConstraint("po_allowances", "unique_po_allowances");

        // Rollback: Add the old constraint back
        await queryInterface.addConstraint("po_allowances", {
            fields: ["po_number", "product_code", "allowance_id"],
            type: "unique",
            name: "unique_po_allowances"
        });
    }
};
