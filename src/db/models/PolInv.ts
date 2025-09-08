import {
  CreationOptional,
  DataTypes,
  InferCreationAttributes,
  InferAttributes,
  Model,
  Sequelize,
} from "sequelize";

export class PolInv extends Model<
  InferAttributes<PolInv>,
  InferCreationAttributes<PolInv>
> {
  declare id: CreationOptional<number>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
  declare poNumber: string;
  declare itemId: CreationOptional<number>;
  declare vendorInvoiceNumber: string;
  declare productCode: string;
  declare upcCode: string;
  declare cartonId: string;
  declare poQnty: CreationOptional<number>;
  declare grnQnty: CreationOptional<number>;
  declare invQnty: CreationOptional<number>;
  declare receivedQty: CreationOptional<number>;
  declare shipQty: CreationOptional<number>;
  declare pohInvId: CreationOptional<number>;
  declare productCbm: string;
  declare grossWeight: string;
  declare netWeight: string;
  declare poPrice: string;
  declare invoicePrice: string;
  declare createdBy: string | null;
  declare updatedBy: string | null;

  static initModel(sequelize: Sequelize): typeof PolInv {
    PolInv.init(
      {
        id: {
          type: DataTypes.INTEGER.UNSIGNED,
          primaryKey: true,
          autoIncrement: true,
          allowNull: false,
        },
        pohInvId: {
          type: DataTypes.INTEGER.UNSIGNED,
        },
        poNumber: {
          type: DataTypes.STRING,
        },
        itemId: {
          type: DataTypes.INTEGER.UNSIGNED,
        },
        vendorInvoiceNumber: {
          type: DataTypes.STRING,
        },
        productCode: {
          type: DataTypes.STRING,
        },
        upcCode: {
          type: DataTypes.STRING,
        },
        cartonId: {
          type: DataTypes.STRING,
        },
        poQnty: {
          type: DataTypes.STRING,
        },
        grnQnty: {
          type: DataTypes.STRING,
        },
        invQnty: {
          type: DataTypes.INTEGER.UNSIGNED,
        },
        receivedQty: {
          type: DataTypes.INTEGER.UNSIGNED,
        },
        shipQty: {
          type: DataTypes.INTEGER.UNSIGNED,
        },
        productCbm: {
          type: DataTypes.STRING,
        },
        grossWeight: {
          type: DataTypes.STRING,
        },
        netWeight: {
          type: DataTypes.STRING,
        },
        poPrice: {
          type: DataTypes.STRING,
        },
        invoicePrice: {
          type: DataTypes.STRING,
        },
        createdBy: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: true,
        },
        updatedBy: {
          type: DataTypes.INTEGER.UNSIGNED,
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
      }
    );

    return PolInv;
  }
}
