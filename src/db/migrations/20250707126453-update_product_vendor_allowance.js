'use strict';
module.exports = {
    up: async (queryInterface, Sequelize) => {
        const transaction = await queryInterface.sequelize.transaction();
        try {
            await queryInterface.changeColumn("product_vendor_allowance", "allowance_valid_from", {
                type: Sequelize.DATEONLY,
                allowNull: true
            }, { transaction });
            await queryInterface.changeColumn("product_vendor_allowance", "allowance_valid_to", {
                type: Sequelize.DATEONLY,
                allowNull: true
            }, { transaction });
            await queryInterface.addConstraint("product_vendor_allowance", {
                fields: [
                    "product_code",
                    "supplier_code",
                    "store_code",
                    "vendor_allowance",
                    "sku_allowance",
                    "allowance_id",
                    "allowance_valid_from",
                    "allowance_valid_to",
                    "allowance_impact_id"
                ],
                type: "unique",
                name: "unique_prod_vendor_allowance"
            }, { transaction });
            await transaction.commit();
        } catch (error) {
            await transaction.rollback();
            console.error('Migration up error:', error);
            throw error;
        }
    },

    down: async (queryInterface) => {
        try {
            await queryInterface.removeConstraint("product_vendor_allowance", "unique_prod_vendor_allowance");
        } catch (error) {
            console.error('Migration down error:', error);
            throw error;
        }
    }
};
