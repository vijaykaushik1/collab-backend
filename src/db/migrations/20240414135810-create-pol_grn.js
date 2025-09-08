'use strict';
const DataTypes = require("sequelize").DataTypes;

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('pol_grn', {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
        field: "id",
      },
      voTransDate: {
        type: DataTypes.DATE,
        allowNull: false,
        field: "vo_trans_date",
        comment: "VO Transaction Date",
      },
      storeCode: {
        type: DataTypes.STRING(20),
        allowNull: false,
        field: "store_code",
        comment: "Store Code",
      },
      supplierCode: {
        type: DataTypes.STRING(20),
        allowNull: false,
        field: "supplier_code",
        comment: "Supplier Code",
      },
      voType: {
        type: DataTypes.CHAR(5),
        allowNull: false,
        field: "vo_type",
        comment: "VO Type",
      },
      voTransNo: {
        type: DataTypes.BIGINT,
        allowNull: false,
        field: "vo_trans_no",
        comment: "VO Transaction Number",
      },
      productCode: {
        type: DataTypes.STRING(100),
        allowNull: false,
        field: "product_code",
        comment: "Product Code",
      },
      poDate: {
        type: DataTypes.DATE,
        allowNull: true,
        field: "po_date",
        comment: "Purchase Order Date",
      },
      poTransNo: {
        type: DataTypes.BIGINT,
        allowNull: true,
        field: "po_trans_no",
        comment: "PO Transaction Number",
      },
      voTotQty: {
        type: DataTypes.INTEGER,
        allowNull: false,
        field: "vo_tot_qty",
        comment: "VO Total Quantity",
      },
      voNetVal: {
        type: DataTypes.FLOAT,
        allowNull: false,
        field: "vo_net_val",
        comment: "VO Net Value",
      },
      voDiscVal: {
        type: DataTypes.FLOAT,
        allowNull: true,
        field: "vo_disc_val",
        comment: "VO Discount Value",
      },
      voTaxVal: {
        type: DataTypes.FLOAT,
        allowNull: true,
        field: "vo_tax_val",
        comment: "VO Tax Value",
      },
      voTotValAtPrice: {
        type: DataTypes.FLOAT,
        allowNull: true,
        field: "vo_tot_val_at_price",
        comment: "VO Total Value At Price",
      },
      retReasonCode: {
        type: DataTypes.STRING(20),
        allowNull: true,
        field: "ret_reason_code",
        comment: "Return Reason Code",
      },
      shippedDate: {
        type: DataTypes.DATE,
        allowNull: true,
        field: "shipped_date",
        comment: "Shipped Date",
      },
      originalCost: {
        type: DataTypes.FLOAT,
        allowNull: true,
        field: "original_cost",
        comment: "Original Cost",
      },
      loadDate: {
        type: DataTypes.DATE,
        allowNull: true,
        field: "load_date",
        comment: "Load Date",
      },
      voDate: {
        type: DataTypes.DATE,
        allowNull: true,
        field: "vo_date",
        comment: "VO Date",
      },
      // Derived Columns (1-16)
      derivedColumn1: {
        type: DataTypes.STRING,
        allowNull: true,
        field: "derived_column1",
      },
      derivedColumn2: {
        type: DataTypes.STRING,
        allowNull: true,
        field: "derived_column2",
      },
      derivedColumn3: {
        type: DataTypes.STRING,
        allowNull: true,
        field: "derived_column3",
      },
      derivedColumn4: {
        type: DataTypes.STRING,
        allowNull: true,
        field: "derived_column4",
      },
      derivedColumn5: {
        type: DataTypes.STRING,
        allowNull: true,
        field: "derived_column5",
      },
      derivedColumn6: {
        type: DataTypes.STRING,
        allowNull: true,
        field: "derived_column6",
      },
      derivedColumn7: {
        type: DataTypes.STRING,
        allowNull: true,
        field: "derived_column7",
      },
      derivedColumn8: {
        type: DataTypes.STRING,
        allowNull: true,
        field: "derived_column8",
      },
      derivedColumn9: {
        type: DataTypes.STRING,
        allowNull: true,
        field: "derived_column9",
      },
      derivedColumn10: {
        type: DataTypes.STRING,
        allowNull: true,
        field: "derived_column10",
      },
      derivedColumn11: {
        type: DataTypes.STRING,
        allowNull: true,
        field: "derived_column11",
      },
      derivedColumn12: {
        type: DataTypes.STRING,
        allowNull: true,
        field: "derived_column12",
      },
      derivedColumn13: {
        type: DataTypes.STRING,
        allowNull: true,
        field: "derived_column13",
      },
      derivedColumn14: {
        type: DataTypes.STRING,
        allowNull: true,
        field: "derived_column14",
      },
      derivedColumn15: {
        type: DataTypes.STRING,
        allowNull: true,
        field: "derived_column15",
      },
      derivedColumn16: {
        type: DataTypes.STRING,
        allowNull: true,
        field: "derived_column16",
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
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP"),
      },
      deletedAt: {
        type: DataTypes.DATE,
        allowNull: true,
        field: "deleted_at",
      },
    });
    
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('pol_grn');
  }
};
