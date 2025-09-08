const DataTypes = require('sequelize').DataTypes

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('store_masters', {
      storeCode: {
        type: DataTypes.STRING(20),
        field: 'store_code',
        primaryKey: true
      },
      storeDescription: {
        type: DataTypes.STRING(100),
        field: 'store_description'
      },
      storeShortDescription: {
        type: DataTypes.STRING(20),
        field: 'store_short_description'
      },
      geoLevelId: {
        type: Sequelize.INTEGER.UNSIGNED,
        field: "geo_level_id",
        references: {
          model: "geo_level_master",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },
      storeAddress1: {
        type: DataTypes.STRING(100),
        field: 'store_address1'
      },
      storeAddress2: {
        type: DataTypes.STRING(100),
        field: 'store_address2'
      },
      storeAddress3: {
        type: DataTypes.STRING(100),
        field: 'store_address3'
      },
      storeAddress4: {
        type: DataTypes.STRING(100),
        field: 'store_address4'
      },
      storeCity: {
        type: DataTypes.STRING(50),
        field: 'store_city'
      },
      storeZip: {
        type: DataTypes.STRING(50),
        field: 'store_zip'
      },
      storeState: {
        type: DataTypes.STRING(50),
        field: 'store_state'
      },
      storeCountry: {
        type: DataTypes.STRING(50),
        field: 'store_country'
      },
      storePhoneNum: {
        type: DataTypes.STRING(50),
        field: 'store_phone_num'
      },
      storeFaxNum: {
        type: DataTypes.STRING(50),
        field: 'store_fax_num'
      },
      storeLatitude: {
        type: DataTypes.STRING(100),
        field: 'store_latitude'
      },
      storeLongitude: {
        type: DataTypes.STRING(100),
        field: 'store_longitude'
      },
      storeAttribute6: {
        type: DataTypes.STRING(255),
        field: 'store_attribute6',
        defaultValue: '',
        comment: 'Store manager'
      },
      storeAttribute7: {
        type: DataTypes.STRING(100),
        field: 'store_attribute7',
        defaultValue: '',
        comment: 'Area of the store'
      },
      storeAttribute8: {
        type: DataTypes.CHAR(5),
        field: 'store_attribute8',
        comment: 'GL COMPANY CODE',
        defaultValue: ''
      },
      storeAttr: {
        type: DataTypes.JSON,
        field: 'store_attr'
      },
      storeType: {
        type: DataTypes.STRING(10),
        field: 'store_type',
        allowNull: true
      },
      storeGroup: {
        type: DataTypes.STRING(10),
        field: 'store_group',
        allowNull: true
      },
      storeOpening: {
        type: DataTypes.DATE,
        field: 'store_opening',
        allowNull: true
      },
      storeClosing: {
        type: DataTypes.DATE,
        field: 'store_closing',
        allowNull: true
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
    await queryInterface.dropTable('store_masters');
  },
};