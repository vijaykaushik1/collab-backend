const DataTypes = require('sequelize').DataTypes

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('po_headers', {
      poNumber: {
        type: DataTypes.STRING(20),
        field: 'po_number',
        primaryKey: true
      },
      poDate: {
        type: DataTypes.DATEONLY,
        field: 'po_date',
        primaryKey: true
      },
      storeCode: {
        type: DataTypes.STRING(20),
        field: 'store_code'
      },
      supplierCode: {
        type: DataTypes.INTEGER,
        field: 'supplier_code'
      },
      poStatus: {
        type: DataTypes.STRING(10),
        field: 'po_status',
        comment: '3-released, 9-cancelled'
      },
      poAcknowledgeStatus: {
        type: DataTypes.STRING(10),
        field: 'po_acknowledge_status',
        allowNull: true,
        defaultValue: null,
        comment: '1-new, 2-confirmed'
        // When the PO is created, the status will be new. When the supplier confirms the PO, the status will be confirmed. Need to add it new status manually in the postdates.
      },
      poAcknowledgedAt: {
        field: 'po_acknowledge_at',
        type: DataTypes.DATE,
        allowNull: true,
        defaultValue: null,
      },
      isScheduleApproved: {
        type: DataTypes.BOOLEAN,
        field: 'is_schedule_approved',
        allowNull: false,
        defaultValue: false,
        // When all header and line level schedule are approved then we change its status to true.
      },
      // isAsnApproved: {
      //   type: DataTypes.BOOLEAN,
      //   field: 'is_asn_approved',
      //   allowNull: false,
      //   defaultValue: false,
      //   // After delivery schedule approval we change its status to true.
      // },
      // isInvoiceApproved: {
      //   type: DataTypes.BOOLEAN,
      //   field: 'is_invoice_approved',
      //   allowNull: false,
      //   defaultValue: false,
      //   // After delivery schedule approval we change its status to true.
      // },
      buyerCode: {
        type: DataTypes.STRING(65),
        field: 'buyer_code'
      },
      termCode: {
        type: DataTypes.INTEGER,
        field: 'term_code'
      },
      poExpectedDeliveryDate: {
        type: DataTypes.DATEONLY,
        field: 'po_expected_delivery_date'
      },
      poCancelDate: {
        type: DataTypes.DATEONLY,
        field: 'po_cancel_date'
      },
      poNotes1: {
        type: DataTypes.TEXT(),
        field: 'po_notes1',
        allowNull: true,
        defaultValue: "",
      },
      poNotes2: {
        type: DataTypes.TEXT(),
        field: 'po_notes2',
        allowNull: true,
        defaultValue: "",
      },
      poNotes3: {
        type: DataTypes.TEXT(),
        field: 'po_notes3',
        allowNull: true,
        defaultValue: "",
      },
      poFreightAllowed: {
        type: DataTypes.INTEGER,
        field: 'po_freight_allowed'
      },
      poDepartment: {
        type: DataTypes.STRING(50),
        field: 'po_department'
      },
      poSubDepartment: {
        type: DataTypes.STRING(50),
        field: 'po_sub_department'
      },
      poReceiverNo: {
        type: DataTypes.STRING(20),
        field: 'po_receiver_no'
      },
      poReceivedDate: {
        type: DataTypes.DATEONLY,
        field: 'po_received_date'
      },
      poContact: {
        type: DataTypes.STRING(50),
        field: 'po_contact'
      },
      poCurrency: {
        type: DataTypes.STRING(50),
        field: 'po_currency'
      },
      poPoint: {
        type: DataTypes.STRING(50),
        field: 'po_point'
      },
      poLevelDiscount: {
        type: DataTypes.STRING(255),
        field: 'po_level_discount'
      },
      pohAttr: {
        type: DataTypes.JSON,
        field: 'poh_attr'
      },
      releaseDate: {
        type: DataTypes.DATE,
        field: 'release_date',
        allowNull: true,
      },
      poShipComment: {
        type: DataTypes.TEXT,
        field: 'po_ship_comment',
        allowNull: true,
        defaultValue: "",
      },
      poLevelSkuDiscount: {
        type: DataTypes.FLOAT,
        field: 'po_level_sku_discount',
        allowNull: true,
        defaultValue: 0,
      },
      poNetValue: {
        type: DataTypes.FLOAT,
        field: 'po_net_value',
        allowNull: true,
        defaultValue: 0,
      },
      // Need to discuss below mentioned columns
      poTotValAtCp: {
        type: DataTypes.FLOAT,
        field: 'po_tot_val_at_cp',
        allowNull: true,
        defaultValue: 0,
      },
      poTotValAtSp: {
        type: DataTypes.FLOAT,
        field: 'po_tot_val_at_sp',
        allowNull: true,
        defaultValue: 0,
      },
      poTotDiscountVal: {
        type: DataTypes.FLOAT,
        field: 'po_tot_discount_val',
        allowNull: true,
        defaultValue: 0,
      },
      poShipVia1: {
        type: DataTypes.TEXT(),
        field: "po_ship_via1",
        allowNull: false,
      },
      poShipVia2: {
        type: DataTypes.TEXT(),
        field: "po_ship_via2",
        allowNull: false,
      },
      poFob: {
        type: DataTypes.TEXT(),
        field: "po_fob",
        allowNull: false,
      },
      freightAllowanceId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: true,
        defaultValue: null,
        field: 'freight_allowance_id',
        references: {
          model: 'po_header_freight_allowance',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      createdAt: {
        type: DataTypes.DATE,
        field: 'created_at'
      },
      updatedAt: {
        type: DataTypes.DATE,
        field: 'updated_at'
      }
    })
  },
  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('po_headers');
  },
};