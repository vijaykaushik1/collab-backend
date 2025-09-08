'use strict';
const DataTypes = require("sequelize").DataTypes;
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('vendor_bills_payments', {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
        field: "id",
      },
      supplierCode: {
        type: DataTypes.STRING(20),
        allowNull: false,
        field: "supplier_code",
      },
      poNumber: {
        type: DataTypes.STRING(20),
        allowNull: false,
        field: "po_number",
        reference: {
          model: "po_headers",
          id: "po_number",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },
      deliveryDate: {
        type: DataTypes.DATEONLY,
        allowNull: true,
        field: "delivery_date",
      },
      storeCode: {
        type: DataTypes.STRING(20),
        allowNull: false,
        field: "store_code",
      },
      receivedAmount: {
        type: DataTypes.FLOAT,
        allowNull: true,
        field: "received_amount",
      },
      invoiceNumber: {
        type: DataTypes.STRING(100),
        allowNull: true,
        field: "invoice_number",
      },
      otherInvoiceNumber: {
        type: DataTypes.STRING,
        allowNull: true,
        field: "other_invoice_number",
      },
      paymentStatus: {
        type: DataTypes.STRING,
        allowNull: true,
        field: "payment_status",
      },
      billDate: {
        type: DataTypes.DATEONLY,
        allowNull: true,
        field: "bill_date",
      },
      billTotalAmount: {
        type: DataTypes.FLOAT,
        allowNull: true,
        field: "bill_total_amount",
      },
      vendorBillNumber: {
        type: DataTypes.STRING,
        allowNull: true,
        field: "vendor_bill_number",
      },
      checkNo: {
        type: DataTypes.STRING,
        allowNull: true,
        field: "check_no",
      },
      subsidiaryCompanyId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: true,
        field: "subsidiary_company_id",
      },
      prgCompanyName: {
        type: DataTypes.STRING,
        allowNull: true,
        field: "prg_company_name",
      },
      nameOnPrint: {
        type: DataTypes.STRING,
        allowNull: true,
        field: "name_on_print",
      },
      billPaymentAmount: {
        type: DataTypes.FLOAT,
        allowNull: true,
        field: "bill_payment_amount",
      },
      referenceNumber: {
        type: DataTypes.STRING(100),
        allowNull: true,
        field: "reference_number",
      },
      billCreditType: {
        type: DataTypes.STRING,
        allowNull: true,
        field: "bill_credit_type",
      },
      deduction: {
        type: DataTypes.FLOAT,
        allowNull: true,
        field: "deduction",
        defaultValue: 0,
      },
      withholdingTax: {
        type: DataTypes.FLOAT,
        allowNull: true,
        field: "withholding_tax",
        defaultValue: 0,
      },
      dateTransmitted: {
        type: DataTypes.DATEONLY,
        allowNull: true,
        field: "date_transmitted",
      },
      collectionSite: {
        type: DataTypes.STRING,
        allowNull: true,
        field: "collection_site",
      },
      dateReceivedFromHqReleasing: {
        type: DataTypes.DATE,
        allowNull: true,
        field: "date_received_from_hq_releasing",
      },
      dateReleasedToSupplier: {
        type: DataTypes.DATE,
        allowNull: true,
        field: "date_released_to_supplier",
      },
      receivedBy: {
        type: DataTypes.STRING,
        allowNull: true,
        field: "received_by",
      },
      needOrYN: {
        type: DataTypes.STRING,
        allowNull: true,
        field: "need_or_y_or_n",
      },
      orCrArSiNum: {
        type: DataTypes.STRING,
        allowNull: true,
        field: "or_cr_ar_si_num",
      },
      poStatus: {
        type: DataTypes.STRING,
        allowNull: true,
        field: "po_status",
      },
      billStatus: {
        type: DataTypes.STRING,
        allowNull: true,
        field: "bill_status",
      },
      isOnline: {
        type: DataTypes.BOOLEAN,
        allowNull: true,
        field: "is_online",
      },
      particulars: {
        type: DataTypes.TEXT,
        allowNull: true,
        field: "particulars",
      },
      purchasePriceVarianceVatIn: {
        type: DataTypes.FLOAT,
        allowNull: true,
        field: "purchase_price_variance_vat_in",
        defaultValue: 0,
      },
      remarks: {
        type: DataTypes.TEXT,
        allowNull: true,
        field: "remarks",
      },
      vendbillTotalDeduction: {
        type: DataTypes.FLOAT,
        allowNull: true,
        field: "vendbill_total_deduction",
        defaultValue: 0,
      },
      paidAmount: {
        type: DataTypes.FLOAT,
        allowNull: true,
        field: "paid_amount",
        defaultValue: 0,
      },
      netDeductionAmountVatEx: {
        type: DataTypes.FLOAT,
        allowNull: true,
        field: "net_deduction_amount_vat_ex",
        defaultValue: 0,
      },
      vat12Percent: {
        type: DataTypes.FLOAT,
        allowNull: true,
        field: "vat12_percent",
        defaultValue: 0,
      },
      deductionWithholdingTax: {
        type: DataTypes.FLOAT,
        allowNull: true,
        field: "deduction_withholding_tax",
        defaultValue: 0,
      },
      createdAt: {
        type: DataTypes.DATE,
        allowNull: false,
        field: "created_at",
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
      updatedAt: {
        type: DataTypes.DATE,
        allowNull: true,
        onUpdate: Sequelize.literal("CURRENT_TIMESTAMP"),
        field: "updated_at",
      },
      deletedAt: {
        type: DataTypes.DATE,
        allowNull: true,
        field: "deleted_at",
      },
    });
    await queryInterface.addConstraint('vendor_bills_payments', {
      fields: ['check_no', 'po_number', 'invoice_number', 'reference_number'],
      type: 'unique',
      name: 'unique_vendor_bills_payments'
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('vendor_bills_payments');
  }
};
