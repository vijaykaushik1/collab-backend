import {
  CreationOptional,
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  Model,
  Sequelize,
} from "sequelize";

export class SupplierMaster extends Model<
  InferAttributes<SupplierMaster>,
  InferCreationAttributes<SupplierMaster>
> {
  declare id: CreationOptional<number>;
  declare supplierCode: string;
  declare supplierCompanyName: string;
  declare supplierProductline: string | null;
  declare secondaryVendor: string | null;
  declare primarySupplierCode: string | null;
  declare vendorContactName: string | null;
  declare supplierFirstName: string | null;
  declare supplierLastName: string | null;
  declare supplierMiddleName: string | null;
  declare supplierAddress1: string | null;
  declare supplierAddress2: string | null;
  declare supplierAddress3: string | null;
  declare supplierAddress4: string | null;
  declare supplierCity: string | null;
  declare supplierZip: string | null;
  declare supplierState: string | null;
  declare supplierCountry: string | null;
  declare active: boolean | null;
  declare supplierPhoneNo: string | null;
  declare supplierFaxNo: string | null;
  declare supplierTelefax: string | null;
  declare supplierEmail: string | null;
  declare primaryNotificationStatus: boolean;
  declare supplierLevel1Code: string | null;
  declare supplierLevel1Desc: string | null;
  declare supplierLevel2Code: string | null;
  declare supplierLevel2Desc: string | null;
  declare supplierTermType: string | null;
  declare supplierCategory: string | null;
  declare supplierType: string | null;
  declare buyerCode: string | null;
  declare tinNumber: string | null;
  declare supplierReturnsPolicyCode: string | null;
  declare vatRegisteredFlag: string | null;
  declare chequePayeeName: string | null;
  declare bankName: string | null;
  declare planLeadTime: number | null;
  declare supplierHoldPayment: string | null;
  declare supplierFreightAllowancePer: number | null;
  declare supplierFreightAmount: number | null;
  declare supplierNote: string | null;
  declare supplierTermsAccepted: boolean | null;
  declare supplierAttr: object | null;
  declare supplierDiscountProduct: boolean | null;
  declare vendorDiscountOverall: boolean | null;
  declare vendorDiscountPer: string | null;
  declare vendorDiscountAmount: string | null;
  declare supplierAttribute2: string | null;
  declare supplierAttribute3: string | null;
  declare supplierAttribute5: string | null;
  declare supplierAttribute6: string | null;
  declare supplierAttribute7: string | null;
  declare supplierAttribute9: string | null;
  declare supplierAttribute11: string | null;
  declare supplierAttribute12: string | null;
  declare supplierAttribute13: string | null;
  declare supplierAttribute14: string | null;
  declare supplierAttribute15: string | null;
  declare supplierAttribute16: string | null;
  declare supplierAttribute17: string | null;
  declare supplierAttribute18: string | null;
  declare supplierAttribute19: string | null;
  declare supplierAttribute20: string | null;
  declare supplierAttribute21: string | null;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;

  static initModel(sequelize: Sequelize): typeof SupplierMaster {
    SupplierMaster.init(
      {
        id: {
          type: DataTypes.INTEGER.UNSIGNED,
          primaryKey: true,
          autoIncrement: true,
        },
        supplierCode: {
          type: DataTypes.STRING(20),
          allowNull: false,
        },
        supplierCompanyName: {
          type: DataTypes.STRING(100),
          allowNull: false,
        },
        supplierProductline: {
          type: DataTypes.STRING(100),
          allowNull: true,
        },
        secondaryVendor: {
          type: DataTypes.STRING(100),
          allowNull: true,
        },
        primarySupplierCode: {
          type: DataTypes.STRING(20),
          allowNull: true,
        },
        vendorContactName: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        supplierFirstName: {
          type: DataTypes.STRING(50),
          allowNull: true,
        },
        supplierLastName: {
          type: DataTypes.STRING(50),
          allowNull: true,
        },
        supplierMiddleName: {
          type: DataTypes.STRING(50),
          allowNull: true,
        },
        supplierAddress1: {
          type: DataTypes.STRING(100),
          allowNull: true,
        },
        supplierAddress2: {
          type: DataTypes.STRING(100),
          allowNull: true,
        },
        supplierAddress3: {
          type: DataTypes.STRING(100),
          allowNull: true,
        },
        supplierAddress4: {
          type: DataTypes.STRING(100),
          allowNull: true,
        },
        supplierCity: {
          type: DataTypes.STRING(50),
          allowNull: true,
        },
        supplierZip: {
          type: DataTypes.STRING(50),
          allowNull: true,
        },
        supplierState: {
          type: DataTypes.STRING(50),
          allowNull: true,
        },
        supplierCountry: {
          type: DataTypes.STRING(50),
          allowNull: true,
        },
        active: {
          type: DataTypes.BOOLEAN,
          allowNull: true,
        },
        supplierPhoneNo: {
          type: DataTypes.STRING(50),
          allowNull: true,
        },
        supplierFaxNo: {
          type: DataTypes.STRING(50),
          allowNull: true,
        },
        supplierTelefax: {
          type: DataTypes.STRING(50),
          allowNull: true,
        },
        supplierEmail: {
          type: DataTypes.STRING(50),
          allowNull: true,
        },
        primaryNotificationStatus: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: true,
        },
        supplierLevel1Code: {
          type: DataTypes.STRING(20),
          allowNull: true,
        },
        supplierLevel1Desc: {
          type: DataTypes.STRING(100),
          allowNull: true,
        },
        supplierLevel2Code: {
          type: DataTypes.STRING(20),
          allowNull: true,
        },
        supplierLevel2Desc: {
          type: DataTypes.STRING(100),
          allowNull: true,
        },
        supplierTermType: {
          type: DataTypes.STRING(50),
          allowNull: true,
        },
        supplierCategory: {
          type: DataTypes.STRING(50),
          allowNull: true,
        },
        supplierType: {
          type: DataTypes.STRING(50),
          allowNull: true,
        },
        buyerCode: {
          type: DataTypes.STRING(50),
          allowNull: true,
        },
        tinNumber: {
          type: DataTypes.STRING(50),
          allowNull: true,
        },
        supplierReturnsPolicyCode: {
          type: DataTypes.STRING(50),
          allowNull: true,
        },
        vatRegisteredFlag: {
          type: DataTypes.STRING(50),
          allowNull: true,
        },
        chequePayeeName: {
          type: DataTypes.STRING(100),
          allowNull: true,
        },
        bankName: {
          type: DataTypes.STRING(100),
          allowNull: true,
        },
        planLeadTime: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        supplierHoldPayment: {
          type: DataTypes.STRING(1),
          allowNull: true,
        },
        supplierFreightAllowancePer: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        supplierFreightAmount: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        supplierNote: {
          type: DataTypes.STRING(100),
          allowNull: true,
        },
        supplierTermsAccepted: {
          type: DataTypes.BOOLEAN,
          allowNull: true,
        },
        supplierAttr: {
          type: DataTypes.JSON,
          allowNull: true,
        },
        supplierDiscountProduct: {
          type: DataTypes.BOOLEAN,
          allowNull: true,
        },
        vendorDiscountOverall: {
          type: DataTypes.BOOLEAN,
          allowNull: true,
        },
        vendorDiscountPer: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        vendorDiscountAmount: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        supplierAttribute2: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        supplierAttribute3: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        supplierAttribute5: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        supplierAttribute6: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        supplierAttribute7: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        supplierAttribute9: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        supplierAttribute11: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        supplierAttribute12: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        supplierAttribute13: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        supplierAttribute14: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        supplierAttribute15: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        supplierAttribute16: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        supplierAttribute17: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        supplierAttribute18: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        supplierAttribute19: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        supplierAttribute20: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        supplierAttribute21: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        createdAt: {
          type: DataTypes.DATE,
        },
        updatedAt: {
          type: DataTypes.DATE,
        },
      },
      {
        sequelize,
        tableName: "supplier_masters",
        timestamps: true,
      }
    );
    return SupplierMaster;
  }
}
