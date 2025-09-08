const DataTypes = require("sequelize").DataTypes;

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable("pol_invs", {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        field: "id",
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      pohInvcId: {
        field: "poh_inv_id",
        type: DataTypes.INTEGER.UNSIGNED, // Corrected to UNSIGNED
        references: {
          model: "poh_invs",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },
      poNumber: {
        type: DataTypes.STRING,
        field: "po_number",
      },
      itemId: {
        type: DataTypes.INTEGER.UNSIGNED,
        field: "item_id",
      },
      vendorInvoiceNumber: {
        type: DataTypes.STRING,
        field: "vendor_invoice_number",
      },
      productCode: {
        type: DataTypes.STRING,
        field: "product_code",
      },
      upcCode: {
        type: DataTypes.STRING,
        field: "upc_code",
      },
      // cartonId: {
      //   type: DataTypes.STRING,
      //   field: "carton_id",
      // },
      poQnty: {
        type: DataTypes.STRING,
        field: "po_qnty",
      },
      invQnty: {
        type: DataTypes.INTEGER.UNSIGNED,
        field: "inv_qnty",
      },
      grnQnty: {
        type: DataTypes.STRING,
        field: "grn_qnty",
      },
      receivedQty: {
        type: DataTypes.INTEGER.UNSIGNED,
        field: "received_qty",
      },
      shipQty: {
        type: DataTypes.INTEGER.UNSIGNED,
        field: "ship_qty",
      },
      productCbm: {
        type: DataTypes.STRING,
        field: "product_cbm",
      },
      grossWeight: {
        type: DataTypes.STRING,
        field: "gross_weight",
      },
      netWeight: {
        type: DataTypes.STRING,
        field: "net_weight",
      },
      invoicePrice: {
        type: DataTypes.STRING,
        field: "invoice_price",
      },
      poPrice: {
        type: DataTypes.STRING,
        field: "po_price",
      },
      createdBy: {
        type: Sequelize.INTEGER.UNSIGNED, // Change to integer type
        allowNull: true,
        references: {
          model: "users",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
        field: "created_by",
      },
      updatedBy: {
        type: Sequelize.INTEGER.UNSIGNED, // Change to integer type
        allowNull: true,
        references: {
          model: "users",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
        field: "updated_by",
      },
      createdAt: {
        type: DataTypes.DATE,
        field: "created_at",
      },
      updatedAt: {
        type: DataTypes.DATE,
        field: "updated_at",
      },
    });
  },
  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable("pol_invs");
  },
};
