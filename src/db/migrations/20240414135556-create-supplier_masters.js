const DataTypes = require('sequelize').DataTypes

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('supplier_masters', {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        field: 'id',
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },
      supplierCode: {
        type: DataTypes.STRING(20),
        field: 'supplier_code'
      },
      supplierCompanyName: {
        type: DataTypes.STRING(100),
        field: 'supplier_company_name'
      },
      supplierProductline: {
        type: DataTypes.STRING(100),
        field: 'supplier_productline'
      },
      secondaryVendor: {
        type: DataTypes.STRING(100),
        field: 'secondary_vendor'
      },
      primarySupplierCode: {
        type: DataTypes.STRING(20),
        field: 'primary_supplier_code'
      },
      vendorContactName: {
        type: DataTypes.STRING(255),
        field: 'vendor_contact_name'
      },
      supplierFirstName: {
        type: DataTypes.STRING(50),
        field: 'supplier_first_name'
      },
      supplierLastName: {
        type: DataTypes.STRING(50),
        field: 'supplier_last_name'
      },
      supplierMiddleName: {
        type: DataTypes.STRING(50),
        field: 'supplier_middle_name'
      },
      supplierAddress1: {
        type: DataTypes.STRING(100),
        field: 'supplier_address1'
      },
      supplierAddress2: {
        type: DataTypes.STRING(100),
        field: 'supplier_address2'
      },
      supplierAddress3: {
        type: DataTypes.STRING(100),
        field: 'supplier_address3'
      },
      supplierAddress4: {
        type: DataTypes.STRING(100),
        field: 'supplier_address4'
      },
      supplierCity: {
        type: DataTypes.STRING(50),
        field: 'supplier_city'
      },
      supplierZip: {
        type: DataTypes.STRING(50),
        field: 'supplier_zip'
      },
      supplierState: {
        type: DataTypes.STRING(50),
        field: 'supplier_state'
      },
      supplierCountry: {
        type: DataTypes.STRING(50),
        field: 'supplier_country'
      },
      active: {
        type: DataTypes.BOOLEAN,
        field: 'active'
      },
      supplierPhoneNo: {
        type: DataTypes.STRING(50),
        field: 'supplier_phone_no'
      },
      supplierFaxNo: {
        type: DataTypes.STRING(50),
        field: 'supplier_fax_no'
      },
      supplierTelefax: {
        type: DataTypes.STRING(50),
        field: 'supplier_telefax'
      },
      supplierEmail: {
        type: DataTypes.STRING(50),
        field: 'supplier_email'
      },
      primaryNotificationStatus: {
        type: DataTypes.BOOLEAN,
        field: 'primary_notification_status',
        defaultValue: true
      },
      supplierLevel1Code: {
        type: DataTypes.STRING(20),
        field: 'supplier_level1_code'
      },
      supplierLevel1Desc: {
        type: DataTypes.STRING(100),
        field: 'supplier_level1_desc'
      },
      supplierLevel2Code: {
        type: DataTypes.STRING(20),
        field: 'supplier_level2_code'
      },
      supplierLevel2Desc: {
        type: DataTypes.STRING(100),
        field: 'supplier_level2_desc'
      },
      supplierTermType: {
        type: DataTypes.STRING(50),
        field: 'supplier_term_type'
      },
      supplierCategory: {
        type: DataTypes.STRING(50),
        field: 'supplier_category'
      },
      supplierType: {
        type: DataTypes.STRING(50),
        field: 'supplier_type'
      },
      buyerCode: {
        type: DataTypes.STRING(50),
        field: 'buyer_code'
      },
      tinNumber: {
        type: DataTypes.STRING(50),
        field: 'tin_number'
      },
      supplierReturnsPolicyCode: {
        type: DataTypes.STRING(50),
        field: 'supplier_returns_policy_code'
      },
      vatRegisteredFlag: {
        type: DataTypes.STRING(50),
        field: 'vat_registered_flag'
      },
      chequePayeeName: {
        type: DataTypes.STRING(100),
        field: 'cheque_payee_name'
      },
      bankName: {
        type: DataTypes.STRING(100),
        field: 'bank_name'
      },
      planLeadTime: {
        type: DataTypes.INTEGER,
        field: 'plan_lead_time'
      },
      supplierHoldPayment: {
        type: DataTypes.STRING(1),
        field: 'supplier_hold_payment'
      },
      supplierFreightAllowancePer: {
        type: DataTypes.INTEGER,
        field: 'supplier_freight_allowance_per'
      },
      supplierFreightAmount: {
        type: DataTypes.INTEGER,
        field: 'supplier_freight_amount'
      },
      supplierNote: {
        type: DataTypes.STRING(100),
        field: 'supplier_note'
      },
      supplierTermsAccepted: {
        type: DataTypes.BOOLEAN,
        field: 'supplier_terms_accepted'
      },
      supplierAttr: {
        type: DataTypes.JSON,
        field: 'supplier_attr'
      },
      // Supplier_discount_product
      supplierDiscountProduct: {
        type: DataTypes.BOOLEAN,
        field: 'supplier_discount_product',
        allowNull: true,
      },
      // Vendor_discount_overall
      vendorDiscountOverall: {
        type: DataTypes.BOOLEAN,
        field: 'vendor_discount_overall',
        allowNull: true,
      },
      // vendor_discount_per
      vendorDiscountPer: {
        type: DataTypes.STRING(255),
        field: 'vendor_discount_per',
        allowNull: true,
      },
      vendorDiscountAmount: {
        type: DataTypes.STRING(255),
        field: 'vendor_discount_amount',
        allowNull: true,
      },
      supplierAttribute2: {
        type: DataTypes.STRING(255),
        field: 'supplier_attribute2',
        allowNull: true,
      },
      supplierAttribute3: {
        type: DataTypes.STRING(255),
        field: 'supplier_attribute3',
        allowNull: true,
      },
      supplierAttribute5: {
        type: DataTypes.STRING(255),
        field: 'supplier_attribute5',
        allowNull: true,
      },
      supplierAttribute6: {
        type: DataTypes.STRING(255),
        field: 'supplier_attribute6',
        allowNull: true,
      },
      supplierAttribute7: {
        type: DataTypes.STRING(255),
        field: 'supplier_attribute7',
        allowNull: true,
      },
      supplierAttribute9: {
        type: DataTypes.STRING(255),
        field: 'supplier_attribute9',
        allowNull: true,
      },
      supplierAttribute11: {
        type: DataTypes.STRING(255),
        field: 'supplier_attribute11',
        allowNull: true,
      },
      supplierAttribute12: {
        type: DataTypes.STRING(255),
        field: 'supplier_attribute12',
        allowNull: true,
      },
      supplierAttribute13: {
        type: DataTypes.STRING(255),
        field: 'supplier_attribute13',
        allowNull: true,
      },
      supplierAttribute14: {
        type: DataTypes.STRING(255),
        field: 'supplier_attribute14',
        allowNull: true,
      },
      supplierAttribute15: {
        type: DataTypes.STRING(255),
        field: 'supplier_attribute15',
        allowNull: true,
      },
      supplierAttribute16: {
        type: DataTypes.STRING(255),
        field: 'supplier_attribute16',
        allowNull: true,
      },
      supplierAttribute17: {
        type: DataTypes.STRING(255),
        field: 'supplier_attribute17',
        allowNull: true,
      },
      supplierAttribute18: {
        type: DataTypes.STRING(255),
        field: 'supplier_attribute18',
        allowNull: true,
      },
      supplierAttribute19: {
        type: DataTypes.STRING(255),
        field: 'supplier_attribute19',
        allowNull: true,
      },
      supplierAttribute20: {
        type: DataTypes.STRING(255),
        field: 'supplier_attribute20',
        allowNull: true,
      },
      supplierAttribute21: {
        type: DataTypes.STRING(255),
        field: 'supplier_attribute21',
        allowNull: true,
      },
      createdAt: {
        type: DataTypes.DATE,
        field: 'created_at'
      },
      updatedAt: {
        type: DataTypes.DATE,
        field: 'updated_at'
      }
    });
    
  },
  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('supplier_masters');
  },
};