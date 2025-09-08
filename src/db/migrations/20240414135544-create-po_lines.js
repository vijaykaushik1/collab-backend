const DataTypes = require('sequelize').DataTypes

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('po_lines', {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        field: 'id',
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },
      poNumber: {
        type: DataTypes.STRING(20),
        field: 'po_number'
      },
      // Note: We have removed it from po line table.
      poDate: {
        type: DataTypes.DATEONLY,
        field: 'po_date'
      },
      productCode: {
        type: DataTypes.STRING(20),
        field: 'product_code'
      },
      // Note: We have removed it from po line table.
      productDesc: {
        type: DataTypes.STRING(255),
        field: 'product_desc'
      },
      storeCode: {
        type: DataTypes.STRING(20),
        field: 'store_code'
      },
      poTotalQty: {
        type: DataTypes.INTEGER,
        field: 'po_total_qty'
      },
      poTotalCaseQty: {
        type: DataTypes.INTEGER,
        field: 'po_total_case_qty'
      },
      purchasePrice: {
        type: DataTypes.FLOAT,
        field: 'purchase_price'
      },
      poTotValAtCp: {
        type: DataTypes.FLOAT,
        field: 'po_tot_val_at_cp'
      },
      poTotValAtSp: {
        type: DataTypes.FLOAT,
        field: 'po_tot_val_at_sp'
      },
      poTotDiscountVal: {
        type: DataTypes.FLOAT,
        field: 'po_tot_discount_val'
      },
      uomBuying: {
        type: DataTypes.STRING(10),
        field: 'uom_buying'
      },
      uomSelling: {
        type: DataTypes.STRING(10),
        field: 'uom_selling'
      },
      poTotDiscountPercentage: {
        type: DataTypes.STRING(100),
        field: 'po_tot_discount_percentage'
      },
      poAttr: {
        type: DataTypes.JSON,
        field: 'po_attr'
      },
      buyingConversionFactor: {
        type: DataTypes.FLOAT,
        field: 'buying_conversion_factor'
      },
      poOrgTotQty: {
        type: DataTypes.INTEGER.UNSIGNED,
        field: 'po_org_tot_qty'
      },
      // This is removed.
      // arcDate: {
      //   type: DataTypes.DATE,
      //   field: 'arc_date',
      //   allowNull: true
      // },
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
    await queryInterface.dropTable('po_lines');
  },
};