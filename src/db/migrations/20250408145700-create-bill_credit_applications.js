'use strict';
const DataTypes = require("sequelize").DataTypes;
/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.createTable('bill_credit_applications', {
            id: {
                type: DataTypes.INTEGER.UNSIGNED,
                allowNull: false,
                autoIncrement: true,
                primaryKey: true,
            },
            poNumber: {
                type: DataTypes.STRING(20),
                allowNull: false,
                field: 'po_number'
            },
            billNumber: {
                type: DataTypes.STRING(100),
                allowNull: false,
                field: 'bill_number'
            },
            date: {
                type: DataTypes.DATEONLY,
                allowNull: false,
                field: 'date'
            },
            supplier_code: {
                type: DataTypes.STRING(20),
                allowNull: false,
                field: 'supplier_code'
            },
            department: {
                type: DataTypes.STRING,
                allowNull: false,
                field: 'department'
            },
            debitMemoNo: {
                type: DataTypes.STRING(100),
                field: 'debit_memo_no'
            },
            deductionType: {
                type: DataTypes.STRING,
                field: 'deduction_type'
            },
            storeCode: {
                type: DataTypes.STRING(20),
                field: 'store_code'
            },
            billDueDate: {
                type: DataTypes.DATEONLY,
                field: 'bill_due_date'
            },
            billReferenceNo: {
                type: DataTypes.STRING,
                field: 'bill_reference_no'
            },
            amountDeducted: {
                type: DataTypes.FLOAT,
                field: 'amount_deducted'
            },
            amountRemaining: {
                type: DataTypes.FLOAT,
                field: 'amount_remaining'
            },
            billDate: {
                type: DataTypes.DATEONLY,
                field: 'bill_date'
            },
            billAmount: {
                type: DataTypes.FLOAT,
                field: 'bill_amount'
            },
            internalId: {
                type: DataTypes.BIGINT,
                field: 'internal_id'
            },
            dateApplied: {
                type: DataTypes.DATE,
                field: 'date_applied'
            },
            remarks: {
                type: DataTypes.TEXT,
                field: 'remarks'
            },
            otherReference: {
                type: DataTypes.TEXT,
                field: 'other_reference'
            },
            createdAt: {
                type: DataTypes.DATE,
                field: 'created_at',
                allowNull: false
            },
            updatedAt: {
                type: DataTypes.DATE,
                field: 'updated_at',
                allowNull: true,
                defaultValue: Sequelize.literal("CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP"),
            },
        });

        await queryInterface.addConstraint("bill_credit_applications", {
            fields: ["internal_id", "bill_number", "debit_memo_no"],
            type: "unique",
            name: "unique_bill_credit_applications"
        });

    },

    async down(queryInterface, Sequelize) {
        await queryInterface.dropTable('bill_credit_applications');
    }
};