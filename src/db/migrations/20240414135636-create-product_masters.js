const DataTypes = require('sequelize').DataTypes

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('product_masters', {
      // productId: {
      //   type: DataTypes.STRING(100),
      //   field: 'product_id',
      //   allowNull: false
      // },
      productCode: {
        type: DataTypes.STRING(100),
        primaryKey: true,
        field: 'product_code',
      },
      productShortDesc: {
        type: DataTypes.STRING(50),
        field: 'product_short_desc',
      },
      // upcCode: {
      //   type: DataTypes.STRING(65),
      //   field: 'upc_code',
      //   comment: "UPC_CODE / EAN_NUMBER"
      // },
      productLevelId: {
        type: DataTypes.INTEGER.UNSIGNED,
        field: 'product_level_id',
        allowNull: true,
        references: {
          model: 'product_level_master',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
      },
      productFullDesc: {
        type: DataTypes.STRING(500),
        field: 'product_full_desc',
      },
      uniqueProductCode: {
        type: DataTypes.STRING(50),
        field: 'unique_product_code',
      },
      departmentCode: {
        type: DataTypes.STRING(50),
        field: 'department_code',
      },
      classCode: {
        type: DataTypes.STRING(50),
        field: 'class_code',
      },
      subClassCode: {
        type: DataTypes.STRING(50),
        field: 'sub_class_code',
      },
      productType: {
        type: DataTypes.STRING(50),
        field: 'product_type',
      },
      brandCode: {
        type: DataTypes.STRING(50),
        field: 'brand_code',
      },
      productListing: {
        type: DataTypes.STRING(50),
        field: 'product_listing',
      },
      productStatus: {
        type: DataTypes.STRING(50),
        field: 'product_status',
      },
      mfrCode: {
        type: DataTypes.STRING(50),
        field: 'mfr_code',
      },
      mfrDesc: {
        type: DataTypes.STRING(256),
        field: 'mfr_desc',
      },
      privateLabelFlag: {
        type: DataTypes.BOOLEAN,
        field: 'private_label_flag',
      },
      merchandiseFlag: {
        type: DataTypes.BOOLEAN,
        field: 'merchandise_flag',
      },
      taxCode: {
        type: DataTypes.STRING(50),
        field: 'tax_code',
      },
      countryOfOrigin: {
        type: DataTypes.STRING(50),
        field: 'country_of_origin',
      },
      shelfLife: {
        type: DataTypes.STRING(50),
        field: 'shelf_life',
      },
      buyerCodeLevel1: {
        type: DataTypes.STRING(50),
        field: 'buyer_code_level1',
      },
      buyerCodeLevel2: {
        type: DataTypes.STRING(50),
        field: 'buyer_code_level2',
      },
      buyerCodeLevel3: {
        type: DataTypes.STRING(50),
        field: 'buyer_code_level3',
      },
      buyerCodeLevel4: {
        type: DataTypes.STRING(50),
        field: 'buyer_code_level4',
      },
      buyerCodeLevel5: {
        type: DataTypes.STRING(50),
        field: 'buyer_code_level5',
      },
      packSize: {
        type: DataTypes.STRING(50),
        field: 'pack_size',
      },
      packSizeUnit: {
        type: DataTypes.STRING(50),
        field: 'pack_size_unit',
      },
      brandGroup: {
        type: DataTypes.STRING(50),
        field: 'brand_group',
      },
      createdBy: {
        type: DataTypes.STRING(50),
        field: 'created_by',
      },
      modifiedBy: {
        type: DataTypes.STRING(50),
        field: 'modified_by',
      },
      active: {
        type: DataTypes.BOOLEAN,
        field: 'active',
      },
      deleted: {
        type: DataTypes.BOOLEAN,
        field: 'deleted',
      },
      returnPolicy: {
        type: DataTypes.BOOLEAN,
        field: 'return_policy',
      },
      productAttr: {
        type: DataTypes.JSON,
        field: 'product_attr',
      },

      // buying_uom,  
      buyingUom: {
        type: DataTypes.STRING(255),
        field: 'buying_uom',
        allowNull: true,
      },

      // selling_uom,	
      sellingUom: {
        type: DataTypes.STRING(255),
        field: 'selling_uom',
        allowNull: true,
      },

      // buy_sell_conv_factor,	
      buySellConvFactor: {
        type: DataTypes.FLOAT,
        field: 'buy_sell_conv_factor',
        allowNull: true,
      },

      // new_product_date, 
      newProductDate: {
        type: DataTypes.DATE,
        field: 'new_product_date',
        allowNull: true,
      },

      // height,	
      height: {
        type: DataTypes.FLOAT,
        field: 'height',
        allowNull: true,
      },

      // width,	
      width: {
        type: DataTypes.FLOAT,
        field: 'width',
        allowNull: true,
      },

      // depth,	
      depth: {
        type: DataTypes.FLOAT,
        field: 'depth',
        allowNull: true,
      },

      // weight,
      weight: {
        type: DataTypes.FLOAT,
        field: 'weight',
        allowNull: true,
      },

      // avg_lead_time,
      avgLeadTime: {
        type: DataTypes.FLOAT,
        field: 'avg_lead_time',
        allowNull: true,
      },

      // brand_type, 
      brandType: {
        type: DataTypes.STRING(255),
        field: 'brand_type',
        allowNull: true,
      },

      // product_status, 
      productStatus: {
        type: DataTypes.STRING(5),
        field: 'product_status',
        allowNull: true,
      },

      // never_out_flg/ nos_flag, 
      nosFlag: {
        type: DataTypes.BOOLEAN,
        field: 'nos_flag',
        allowNull: true,
        defaultValue: false,
      },

      // outright_concess_flg, 
      outrightConcessFlg: {
        type: DataTypes.BOOLEAN,
        field: 'outright_concess_flg',
        allowNull: true,
        defaultValue: false,
      },

      // vendor_code/ supplier_code, 
      supplierCode: {
        type: DataTypes.STRING(20),
        field: 'supplier_code',
        allowNull: true,
      },

      // product_type,
      productType: {
        type: DataTypes.STRING(55),
        field: 'product_type',
        allowNull: true,
      },

      // ordering_type, 
      orderingType: {
        type: DataTypes.STRING(65),
        field: 'ordering_type',
        allowNull: true,
      },

      // vendor_return_policy, 
      vendorReturnPolicy: {
        type: DataTypes.STRING(255),
        field: 'vendor_return_policy',
        allowNull: true,
      },

      // standard_pack,	
      standardPack: {
        type: DataTypes.STRING(65),
        field: 'standard_pack',
        allowNull: true,
      },

      // inner_pack,
      innerPack: {
        type: DataTypes.STRING(65),
        field: 'inner_pack',
        allowNull: true,
      },
      createdOn: {
        type: DataTypes.DATE,
        field: 'created_on'
      },
      updatedOn: {
        type: DataTypes.DATE,
        field: 'updated_on'
      }
    })

    // await queryInterface.addIndex("product_masters", {
    //   fields: ["product_code"],
    //   name: "idx_product_code_master"
    // });
  },
  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('product_masters');
  },
};