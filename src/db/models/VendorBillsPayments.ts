import {
    CreationOptional,
    DataTypes,
    InferAttributes,
    InferCreationAttributes,
    Model,
    Sequelize,
} from 'sequelize';

export class VendorBillsPayments extends Model<
    InferAttributes<VendorBillsPayments>,
    InferCreationAttributes<VendorBillsPayments>
> {
    declare id: CreationOptional<number>;
    declare supplierCode: string;
    declare poNumber: string;
    declare deliveryDate: CreationOptional<Date>;
    declare storeCode: string;
    declare receivedAmount: CreationOptional<number>;
    declare invoiceNumber: CreationOptional<string>;
    declare otherInvoiceNumber: CreationOptional<string>;
    declare paymentStatus: CreationOptional<string>;
    declare billDate: CreationOptional<Date>;
    declare billTotalAmount: CreationOptional<number>;
    declare vendorBillNumber: CreationOptional<string>;
    declare checkNo: CreationOptional<string>;
    declare subsidiaryCompanyId: CreationOptional<number>;
    declare prgCompanyName: CreationOptional<string>;
    declare nameOnPrint: CreationOptional<string>;
    declare billPaymentAmount: CreationOptional<number>;
    declare referenceNumber: CreationOptional<string>;
    declare billCreditType: CreationOptional<string>;
    declare deduction: CreationOptional<number>;
    declare withholdingTax: CreationOptional<number>;
    declare dateTransmitted: CreationOptional<Date>;
    declare collectionSite: CreationOptional<string>;
    declare dateReceivedFromHqReleasing: CreationOptional<Date>;
    declare dateReleasedToSupplier: CreationOptional<Date>;
    declare receivedBy: CreationOptional<string>;
    declare needOrYN: CreationOptional<string>;
    declare orCrArSiNum: CreationOptional<string>;
    declare poStatus: CreationOptional<string>;
    declare billStatus: CreationOptional<string>;
    declare isOnline: CreationOptional<boolean>;
    declare particulars: CreationOptional<string>;
    declare purchasePriceVarianceVatIn: CreationOptional<number>;
    declare remarks: CreationOptional<string>;
    declare vendbillTotalDeduction: CreationOptional<number>;
    declare paidAmount: CreationOptional<number>;
    declare netDeductionAmountVatEx: CreationOptional<number>;
    declare vat12Percent: CreationOptional<number>;
    declare deductionWithholdingTax: CreationOptional<number>;
    declare createdAt: CreationOptional<Date>;
    declare updatedAt: CreationOptional<Date>;
    declare deletedAt: CreationOptional<Date>;

    static initModel(sequelize: Sequelize): typeof VendorBillsPayments {
        VendorBillsPayments.init(
            {
                id: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    autoIncrement: true,
                    primaryKey: true,
                    allowNull: false,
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
                    type: DataTypes.STRING,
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
                    type: DataTypes.INTEGER,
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
                    type: DataTypes.STRING,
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
                },
                withholdingTax: {
                    type: DataTypes.FLOAT,
                    allowNull: true,
                    field: "withholding_tax",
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
                    type: DataTypes.DECIMAL(10, 2),
                    allowNull: true,
                    field: "purchase_price_variance_vat_in",
                },
                remarks: {
                    type: DataTypes.TEXT,
                    allowNull: true,
                    field: "remarks",
                },
                vendbillTotalDeduction: {
                    type: DataTypes.DECIMAL(10, 2),
                    allowNull: true,
                    field: "vendbill_total_deduction",
                },
                paidAmount: {
                    type: DataTypes.DECIMAL(10, 2),
                    allowNull: true,
                    field: "paid_amount",
                },
                netDeductionAmountVatEx: {
                    type: DataTypes.DECIMAL(10, 2),
                    allowNull: true,
                    field: "net_deduction_amount_vat_ex",
                },
                vat12Percent: {
                    type: DataTypes.DECIMAL(10, 2),
                    allowNull: true,
                    field: "vat12_percent",
                },
                deductionWithholdingTax: {
                    type: DataTypes.DECIMAL(10, 2),
                    allowNull: true,
                    field: "deduction_withholding_tax",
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
                    field: "updated_at",
                },
                deletedAt: {
                    type: DataTypes.DATE,
                    allowNull: true,
                    field: "deleted_at",
                },
            },
            {
                sequelize,
                tableName: 'vendor_bills_payments',
                timestamps: true,
                paranoid: true,
            }
        );

        return VendorBillsPayments;
    }
}
