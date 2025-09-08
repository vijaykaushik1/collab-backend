'use strict';
const DataTypes = require("sequelize").DataTypes;
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('bill_credit_notes', {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        primaryKey: true,
        autoIncrement: true
      },
      internalId: {
        type: DataTypes.BIGINT,
        field: 'internal_id',
        allowNull: false
      },
      lineId: {
        type: DataTypes.BIGINT,
        field: 'line_id',
        allowNull: false
      },
      subsidiary: {
        type: DataTypes.TEXT,
        field: 'subsidiary',
        allowNull: true
      },
      date: {
        type: DataTypes.DATEONLY,
        field: 'date',
        allowNull: false
      },
      supplierCode: {
        type: DataTypes.STRING(20),
        field: 'supplier_code',
        allowNull: false
      },
      subsidiaryAddress: {
        type: DataTypes.TEXT,
        field: 'subsidiary_address',
        allowNull: true
      },
      reportingClass: {
        type: DataTypes.STRING(265),
        field: 'reporting_class',
        allowNull: true
      },
      storeCode: {
        type: DataTypes.STRING(20),
        field: 'store_code',
        allowNull: false
      },
      debitMemoNo: {
        type: DataTypes.TEXT,
        field: 'debit_memo_no',
        allowNull: true,
        comment: 'Document number'
      },
      taxItem: {
        type: DataTypes.STRING(265),
        field: 'tax_item',
        allowNull: true
      },
      transactionType: {
        type: DataTypes.STRING(265),
        field: 'transaction_type',
        allowNull: true
      },
      department: {
        type: DataTypes.STRING(265),
        field: 'department',
        allowNull: true
      },
      subDepartment: {
        type: DataTypes.STRING(265),
        field: 'sub_department',
        allowNull: true
      },
      item: {
        type: DataTypes.STRING(250),
        field: 'item',
        allowNull: true
      },
      description: {
        type: DataTypes.TEXT,
        field: 'description',
        allowNull: true
      },
      quantity: {
        type: DataTypes.FLOAT,
        field: 'quantity',
        allowNull: false
      },
      units: {
        type: DataTypes.STRING(100),
        field: 'units',
        allowNull: true
      },
      rate: {
        type: DataTypes.FLOAT,
        field: 'rate',
        allowNull: false
      },
      vatExAmount: {
        type: DataTypes.FLOAT,
        field: 'vat_ex_amount',
        allowNull: true
      },
      account: {
        type: DataTypes.TEXT,
        field: 'account',
        allowNull: true
      },
      vat: {
        type: DataTypes.FLOAT,
        field: 'vat',
        allowNull: true
      },
      wtax: {
        type: DataTypes.FLOAT,
        field: 'wtax',
        allowNull: true
      },
      netAmount: {
        type: DataTypes.FLOAT,
        field: 'net_amount',
        allowNull: false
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

    await queryInterface.addConstraint("bill_credit_notes", {
      fields: ["internal_id", "line_id"],
      type: "unique",
      name: "unique_bill_credit_notes"
    });

  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('bill_credit_notes');
  }
};
