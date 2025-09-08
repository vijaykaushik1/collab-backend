import {
  CreationOptional,
  DataTypes,
  InferCreationAttributes,
  InferAttributes,
  Model,
  Sequelize
} from 'sequelize'
import { Json } from '../types'

export class PoHeader extends Model<
  InferAttributes<PoHeader>,
  InferCreationAttributes<PoHeader>
> {
  declare poNumber: CreationOptional<string>
  declare poDate: CreationOptional<string>
  declare storeCode: string | null
  declare supplierCode: number | null
  declare poStatus: string | null
  declare poAcknowledgeStatus: string | null;
  declare poAcknowledgeAt: CreationOptional<Date | null>
  declare isScheduleApproved: Boolean;
  // declare isAsnApproved: Boolean;  
  // declare isInvoiceApproved: Boolean;
  declare buyerCode: number | null
  declare termCode: number | null
  declare poExpectedDeliveryDate: string | null
  declare poCancelDate: string | null
  declare poNotes1: string | null | ""
  declare poNotes2: string | null | ""
  declare poNotes3: string | null | ""
  declare poFreightAllowed: number | null
  declare poDepartment: string | null
  declare poSubDepartment: string | null
  declare poReceiverNo: string | null
  declare poReceivedDate: string | null
  declare poContact: string | null
  declare poCurrency: string | null
  declare poPoint: string | null
  declare poLevelDiscount: string | null
  declare poShipVia1: string | null
  declare poShipVia2: string | null
  declare poFob: string | null
  declare pohAttr: Json | null
  declare releaseDate: CreationOptional<Date | null>
  declare poShipComment: CreationOptional<string | null>
  declare poLevelSkuDiscount: CreationOptional<number | null>
  declare poNetValue: CreationOptional<number | null>
  declare poTotValAtCp: CreationOptional<number | null>
  declare poTotValAtSp: CreationOptional<number | null>
  declare poTotDiscountVal: CreationOptional<number | null>
  declare freightAllowanceId: CreationOptional<number | null>

  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>

  static initModel(sequelize: Sequelize): typeof PoHeader {
    PoHeader.init({
      poNumber: {
        type: DataTypes.STRING(20),
        primaryKey: true
      },
      poDate: {
        type: DataTypes.DATE,
        primaryKey: true
      },
      storeCode: {
        type: DataTypes.STRING(20)
      },
      supplierCode: {
        type: DataTypes.INTEGER
      },
      poStatus: {
        type: DataTypes.STRING(10)
      },
      poAcknowledgeStatus: {
        type: DataTypes.STRING(10),
        allowNull: true,
        defaultValue: null,
      },
      poAcknowledgeAt: {
        type: DataTypes.DATE,
        allowNull: true,
        defaultValue: null
      },
      isScheduleApproved: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      // isAsnApproved: {
      //   type: DataTypes.BOOLEAN,
      //   allowNull: false,
      //   defaultValue: false,
      // },
      // isInvoiceApproved: {
      //   type: DataTypes.BOOLEAN,
      //   allowNull: false,
      //   defaultValue: false,
      // },
      buyerCode: {
        type: DataTypes.INTEGER
      },
      termCode: {
        type: DataTypes.INTEGER
      },
      poExpectedDeliveryDate: {
        type: DataTypes.DATEONLY
      },
      poCancelDate: {
        type: DataTypes.DATEONLY
      },
      poNotes1: {
        type: DataTypes.TEXT(),
        allowNull: true,
      },
      poNotes2: {
        type: DataTypes.TEXT(),
        allowNull: true,
      },
      poNotes3: {
        type: DataTypes.TEXT(),
        allowNull: true,
      },
      poFreightAllowed: {
        type: DataTypes.INTEGER
      },
      poDepartment: {
        type: DataTypes.STRING(50)
      },
      poSubDepartment: {
        type: DataTypes.STRING(50)
      },
      poReceiverNo: {
        type: DataTypes.STRING(20)
      },
      poReceivedDate: {
        type: DataTypes.DATEONLY
      },
      poContact: {
        type: DataTypes.STRING(50)
      },
      poCurrency: {
        type: DataTypes.STRING(50)
      },
      poPoint: {
        type: DataTypes.STRING(50)
      },
      poLevelDiscount: {
        type: DataTypes.STRING(255)
      },
      pohAttr: {
        type: DataTypes.JSON
      },
      poShipVia1: {
        type: DataTypes.STRING(50),
        defaultValue: ''
      },
      poShipVia2: {
        type: DataTypes.STRING(50),
        defaultValue: ''
      },
      poFob: {
        type: DataTypes.TEXT,
        defaultValue: ''
      },
      releaseDate: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      poShipComment: {
        type: DataTypes.TEXT,
        allowNull: true,
        defaultValue: '',
      },
      poLevelSkuDiscount: {
        type: DataTypes.FLOAT,
        allowNull: true,
        defaultValue: 0,
      },
      poNetValue: {
        type: DataTypes.FLOAT,
        allowNull: true,
        defaultValue: 0,
      },
      poTotValAtCp: {
        type: DataTypes.FLOAT,
        allowNull: true,
        defaultValue: 0,
      },
      poTotValAtSp: {
        type: DataTypes.FLOAT,
        allowNull: true,
        defaultValue: 0,
      },
      poTotDiscountVal: {
        type: DataTypes.FLOAT,
        allowNull: true,
        defaultValue: 0,
      },
      freightAllowanceId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: true,
        defaultValue: null
      },
      createdAt: {
        type: DataTypes.DATE
      },
      updatedAt: {
        type: DataTypes.DATE
      }
    }, {
      sequelize
    })

    return PoHeader
  }
}