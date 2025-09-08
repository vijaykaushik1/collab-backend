'use strict';

module.exports = {
    up: async (queryInterface, Sequelize) => {
        const transaction = await queryInterface.sequelize.transaction();
        try {
            // Change data types from DATETIME to DATE for validity columns
            await queryInterface.changeColumn("vendor_product_discount", "product_discount_valid_from", {
                type: Sequelize.DATEONLY,
                allowNull: true
            }, { transaction });

            await queryInterface.changeColumn("vendor_product_discount", "product_discount_valid_to", {
                type: Sequelize.DATEONLY,
                allowNull: true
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
            // Revert data types back to DATETIME
            await queryInterface.changeColumn("vendor_product_discount", "product_discount_valid_from", {
                type: Sequelize.DATE,
                allowNull: true
            }, { transaction });

            await queryInterface.changeColumn("vendor_product_discount", "product_discount_valid_to", {
                type: Sequelize.DATE,
                allowNull: true
            }, { transaction });

            await transaction.commit();
        } catch (error) {
            await transaction.rollback();
            console.error('Migration down error:', error);
            throw error;
        }
    }
};
