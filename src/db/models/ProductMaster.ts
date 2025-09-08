import {
  CreationOptional,
  DataTypes,
  InferCreationAttributes,
  InferAttributes,
  Model,
  Sequelize,
} from 'sequelize';
import { Json } from '../types';

export class ProductMaster extends Model<
  InferAttributes<ProductMaster>,
  InferCreationAttributes<ProductMaster>
> {
  // declare productId: CreationOptional<string>;
  declare productCode: string | null;
  declare productShortDesc: string | null;
  declare productLevelId: number | null;
  declare productFullDesc: string | null;
  declare uniqueProductCode: string | null;
  declare departmentCode: string | null;
  declare classCode: string | null;
  declare subClassCode: string | null;
  declare productType: string | null;
  declare brandCode: string | null;
  declare productListing: string | null;
  declare productStatus: string | null;
  declare mfrCode: string | null;
  declare mfrDesc: string | null;
  declare privateLabelFlag: boolean | null;
  declare merchandiseFlag: boolean | null;
  declare taxCode: string | null;
  declare countryOfOrigin: string | null;
  declare shelfLife: string | null;
  declare buyerCodeLevel1: string | null;
  declare buyerCodeLevel2: string | null;
  declare buyerCodeLevel3: string | null;
  declare buyerCodeLevel4: string | null;
  declare buyerCodeLevel5: string | null;
  declare packSize: string | null;
  declare packSizeUnit: string | null;
  declare brandGroup: string | null;
  declare createdBy: string | null;
  declare modifiedBy: string | null;
  declare createdOn: CreationOptional<Date>;
  declare updatedOn: CreationOptional<Date>;
  declare active: boolean | null;
  declare deleted: boolean | null;
  declare returnPolicy: boolean | null;
  declare productAttr: Json | null;
  declare buyingUom: string | null;
  declare sellingUom: string | null;
  declare buySellConvFactor: number | null;
  declare newProductDate: Date | null;
  declare height: number | null;
  declare width: number | null;
  declare depth: number | null;
  declare weight: number | null;
  declare avgLeadTime: number | null;
  declare brandType: string | null;
  declare nosFlag: boolean | null;
  declare outrightConcessFlg: boolean | null;
  declare supplierCode: string | null;
  declare orderingType: string | null;
  declare vendorReturnPolicy: string | null;
  declare standardPack: string | null;
  declare innerPack: string | null;

  static initModel(sequelize: Sequelize): typeof ProductMaster {
    ProductMaster.init(
      {
        // productId: {
        //   type: DataTypes.STRING(50),
        //   primaryKey: true,
        // },
        productCode: {
          type: DataTypes.STRING(100),
          allowNull: true,
          primaryKey: true,
        },
        productLevelId: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: true,
        },
        productShortDesc: {
          type: DataTypes.STRING(50),
          allowNull: true,
        },
        productFullDesc: {
          type: DataTypes.STRING(500),
          allowNull: true,
        },
        uniqueProductCode: {
          type: DataTypes.STRING(50),
          allowNull: true,
        },
        departmentCode: {
          type: DataTypes.STRING(50),
          allowNull: true,
        },
        classCode: {
          type: DataTypes.STRING(50),
          allowNull: true,
        },
        subClassCode: {
          type: DataTypes.STRING(50),
          allowNull: true,
        },
        productType: {
          type: DataTypes.STRING(55),
          allowNull: true,
        },
        brandCode: {
          type: DataTypes.STRING(50),
          allowNull: true,
        },
        productListing: {
          type: DataTypes.STRING(50),
          allowNull: true,
        },
        productStatus: {
          type: DataTypes.STRING(5),
          allowNull: true,
        },
        mfrCode: {
          type: DataTypes.STRING(50),
          allowNull: true,
        },
        mfrDesc: {
          type: DataTypes.STRING(256),
          allowNull: true,
        },
        privateLabelFlag: {
          type: DataTypes.BOOLEAN,
          allowNull: true,
        },
        merchandiseFlag: {
          type: DataTypes.BOOLEAN,
          allowNull: true,
        },
        taxCode: {
          type: DataTypes.STRING(50),
          allowNull: true,
        },
        countryOfOrigin: {
          type: DataTypes.STRING(50),
          allowNull: true,
        },
        shelfLife: {
          type: DataTypes.STRING(50),
          allowNull: true,
        },
        buyerCodeLevel1: {
          type: DataTypes.STRING(50),
          allowNull: true,
        },
        buyerCodeLevel2: {
          type: DataTypes.STRING(50),
          allowNull: true,
        },
        buyerCodeLevel3: {
          type: DataTypes.STRING(50),
          allowNull: true,
        },
        buyerCodeLevel4: {
          type: DataTypes.STRING(50),
          allowNull: true,
        },
        buyerCodeLevel5: {
          type: DataTypes.STRING(50),
          allowNull: true,
        },
        packSize: {
          type: DataTypes.STRING(50),
          allowNull: true,
        },
        packSizeUnit: {
          type: DataTypes.STRING(50),
          allowNull: true,
        },
        brandGroup: {
          type: DataTypes.STRING(50),
          allowNull: true,
        },
        createdBy: {
          type: DataTypes.STRING(50),
          allowNull: true,
        },
        modifiedBy: {
          type: DataTypes.STRING(50),
          allowNull: true,
        },
        active: {
          type: DataTypes.BOOLEAN,
          allowNull: true,
        },
        deleted: {
          type: DataTypes.BOOLEAN,
          allowNull: true,
        },
        returnPolicy: {
          type: DataTypes.BOOLEAN,
          allowNull: true,
        },
        productAttr: {
          type: DataTypes.JSON,
          allowNull: true,
        },
        buyingUom: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        sellingUom: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        buySellConvFactor: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        newProductDate: {
          type: DataTypes.DATE,
          allowNull: true,
        },
        height: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        width: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        depth: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        weight: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        avgLeadTime: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        brandType: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        nosFlag: {
          type: DataTypes.BOOLEAN,
          allowNull: true,
          defaultValue: false,
        },
        outrightConcessFlg: {
          type: DataTypes.BOOLEAN,
          allowNull: true,
          defaultValue: false,
        },
        supplierCode: {
          type: DataTypes.STRING(20),
          allowNull: true,
        },
        orderingType: {
          type: DataTypes.STRING(65),
          allowNull: true,
        },
        vendorReturnPolicy: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        standardPack: {
          type: DataTypes.STRING(65),
          allowNull: true,
        },
        innerPack: {
          type: DataTypes.STRING(65),
          allowNull: true,
        },
        createdOn: {
          type: DataTypes.DATE,
          allowNull: true,
        },
        updatedOn: {
          type: DataTypes.DATE,
          allowNull: true,
        },
      },
      {
        sequelize,
        // tableName: 'product_masters',
        timestamps: false, // As `createdOn` and `updatedOn` are custom fields
      }
    );

    return ProductMaster;
  }
}
