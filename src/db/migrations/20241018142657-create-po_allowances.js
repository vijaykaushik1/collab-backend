'use strict';
const DataTypes = require("sequelize").DataTypes;
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('po_allowances', {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
        field: "id",
      },
      poNumber: {
        type: DataTypes.STRING(20),
        field: 'po_number',
      },
      productCode: {
        type: DataTypes.STRING(100),
        field: 'product_code',
      },
      poSequenceNo: {
        type: DataTypes.INTEGER,
        field: "po_sequence_no"
      },
      allowanceId: {
        type: Sequelize.INTEGER.UNSIGNED,
        field: "allowance_id",
        references: {
          model: "allowance_master",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",

      },
      // poAllowanceType: {
      //   type: DataTypes.TEXT,
      //   field: "po_allowance_type"        
      // },
      // poAllowanceDesc: {
      //   type: DataTypes.TEXT,
      //   field: "po_allowance_desc"
      // },
      poAmntOffPerUom: {
        type: DataTypes.FLOAT,
        field: "po_amnt_off_per_uom",
        allowNull: false,
      },
      poAmntOffDiscount: {
        type: DataTypes.TEXT,
        field: "po_amnt_off_discount",
        allowNull: false,
      },
      poPercentOffPerUom: {
        type: DataTypes.BOOLEAN,
        field: "po_percent_off_per_uom",
        allowNull: false,
        defaultValue: false,
      },
      poAffectCogs: {
        type: DataTypes.BOOLEAN,
        field: "po_affect_cogs",
        allowNull: false,
        defaultValue: false,
      },
      poAllowanceNetTptal: {
        type: DataTypes.BOOLEAN,
        field: "po_allowance_net_tptal",
        allowNull: false,
        defaultValue: false,
      },
      poAllowanceStyleNo: {
        type: DataTypes.TEXT,
        field: "po_allowance_style_no"
      },
      poAllowanceTblw: {
        type: DataTypes.INTEGER,
        field: "po_allowance_tblw",
        allowNull: false,
        defaultValue: false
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
        onUpdate: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
      deletedAt: {
        type: DataTypes.DATE,
        allowNull: true,
        field: "deleted_at",
      },
    });
    await queryInterface.addConstraint("po_allowances", {
      fields: ["po_number", "product_code", "allowance_id"],
      type: "unique",
      name: "unique_po_allowances"
    });

  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('po_allowances');
  }
};