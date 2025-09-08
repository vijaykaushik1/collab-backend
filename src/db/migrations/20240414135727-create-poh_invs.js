const DataTypes = require("sequelize").DataTypes;

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable("poh_invs", {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        field: "id",
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      poNumber: {
        type: DataTypes.STRING,
        field: "po_number",
      },
      pohScheduleId: {
        type: Sequelize.INTEGER.UNSIGNED, // Change to integer type
        allowNull: true,
        references: {
          key: "id",
          model: "poh_schedules",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
        field: "poh_schedule_id",
      },
      vendorInvoiceNumber: {
        type: DataTypes.STRING,
        field: "vendor_invoice_number",
      },
      invoiceDocument: {
        type: DataTypes.STRING,
        field: "invoice_document",
      },
      uniqueDocumentName: {
        type: DataTypes.STRING,
        field: "unique_document_name",
        allowNull: true,
        defaultValue: '',
      },
      invoiceTaskStatus: {
        type: DataTypes.ENUM("pending", "approved", "rejected", "resubmitted"),
        field: "invoice_task_status",
        defaultValue: "pending",
        allowNull: false
      },
      vendorInvoiceTot: {
        type: DataTypes.INTEGER.UNSIGNED,
        field: "vendor_invoice_id",
      },
      remarks: {
        type: DataTypes.JSON,
        field: "remarks",
        allowNull: true,
      },
      vendorInvoiceDate: {
        type: DataTypes.DATE,
        field: "vendor_invoice_date",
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
    await queryInterface.dropTable("poh_invs");
  },
};
