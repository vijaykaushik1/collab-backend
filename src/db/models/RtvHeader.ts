import {
  CreationOptional,
  DataTypes,
  InferCreationAttributes,
  InferAttributes,
  Model,
  Sequelize,
} from "sequelize";

export class RtvHeader extends Model<
  InferAttributes<RtvHeader>,
  InferCreationAttributes<RtvHeader>
> {
  declare rtvNumber: CreationOptional<string>;
  declare rtvDate: CreationOptional<Date | null>;
  declare shippingByDate: CreationOptional<Date | null>;
  declare shipmentDate: CreationOptional<Date | null>;
  declare storeCode: string;
  declare supplierCode: number;
  declare rtvStatus: boolean;
  // declare rtvQuantity: number | null;
  declare rtvCost: number | null;
  declare shipmentQty: number | null;
  declare shipmentCost: number | null;
  declare rtvInstruction: string | null;
  declare rtvSignedCopy: string | null;
  declare rtvReasonMasterId: number | null;
  // declare returnReasonCode: string | null;
  // declare returnReasonDescription: string | null;
  // declare cancelledRemarks: string | null;
  declare orgRtvNumber: string | null;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
  declare deletedAt: CreationOptional<Date> | null;

  static initModel(sequelize: Sequelize): typeof RtvHeader {
    RtvHeader.init(
      {
        rtvNumber: {
          type: DataTypes.STRING(20),
          primaryKey: true,
          allowNull: false,
          unique: true,
        },
        rtvDate: {
          type: DataTypes.DATE,
          allowNull: false,
          primaryKey: true,
        },
        shippingByDate: {
          type: DataTypes.DATE,
          allowNull: false,
          primaryKey: true,
        },
        shipmentDate: {
          type: DataTypes.DATE,
          allowNull: true,
          primaryKey: true,
        },
        storeCode: {
          type: DataTypes.STRING(20),
          allowNull: false,
        },
        supplierCode: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: false,
        },
        rtvStatus: {
          type: DataTypes.BOOLEAN,
          allowNull: true,
        },
        // rtvQuantity: {
        //   type: DataTypes.INTEGER.UNSIGNED,
        //   allowNull: true,
        // },
        rtvCost: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: true,
        },
        shipmentQty: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: true,
        },
        shipmentCost: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: true,
        },
        rtvInstruction: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        rtvSignedCopy: {
          type: DataTypes.STRING,
          allowNull: true,
        },
        rtvReasonMasterId: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: true,
        },
        // returnReasonCode: {
        //   type: DataTypes.STRING,
        //   allowNull: true,
        // },
        // returnReasonDescription: {
        //   type: DataTypes.STRING,
        //   allowNull: true,
        // },
        // cancelledRemarks: {
        //   type: DataTypes.STRING(50),
        //   allowNull: true,
        // },
        orgRtvNumber: {
          type: DataTypes.STRING(255),
          allowNull: true,
        },
        createdAt: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW,
        },
        updatedAt: {
          type: DataTypes.DATE,
          allowNull: true,
        },
        deletedAt: {
          type: DataTypes.DATE,
          allowNull: true,
        },
      },
      {
        sequelize,
        // tableName: 'rtv_headers',
        timestamps: true,
        paranoid: true,
      }
    );

    return RtvHeader;
  }
}

export default RtvHeader;