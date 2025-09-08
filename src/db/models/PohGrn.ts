import {
  CreationOptional,
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  Model,
  Sequelize,
} from "sequelize";

export class PohGrn extends Model<
  InferAttributes<PohGrn>,
  InferCreationAttributes<PohGrn>
> {
  declare voTransNo: number;
  declare storeCode: string;
  declare supplierCode: string;
  declare voTransDate: CreationOptional<Date | null>;
  declare poTransNo: string;
  declare poDate: CreationOptional<Date | null>;
  declare sumOfVoTotQty: CreationOptional<number | null>;
  declare sumOfVoNetVal: CreationOptional<number | null>;
  declare sumOfVoDiscVal: CreationOptional<number | null>;
  declare sumOfVoTotValAtPrice: CreationOptional<number | null>;
  declare sumOfOriginalCost: CreationOptional<number | null>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date | null>;

  static initModel(sequelize: Sequelize): typeof PohGrn {
      PohGrn.init(
          {
              voTransNo: {
                  type: DataTypes.BIGINT.UNSIGNED,
                  primaryKey: true,
                  allowNull: false,
              },
              storeCode: {
                  type: DataTypes.STRING(265),
                  allowNull: false,
              },
              supplierCode: {
                  type: DataTypes.STRING(265),
                  allowNull: false,
              },
              voTransDate: {
                  type: DataTypes.DATE,
                  allowNull: true,
              },
              poTransNo:{
                type: DataTypes.STRING(20),
                allowNull: false,
              },
              poDate: {
                  type: DataTypes.DATE,
                  allowNull: true,
              },
              sumOfVoTotQty: {
                  type: DataTypes.DECIMAL(18,2),
                  allowNull: true,
              },
              sumOfVoNetVal: {
                  type: DataTypes.DECIMAL(18,2),
                  allowNull: true,
              },
              sumOfVoDiscVal: {
                  type: DataTypes.DECIMAL(18,2),
                  allowNull: true,
              },
              sumOfVoTotValAtPrice: {
                  type: DataTypes.DECIMAL(18,2),
                  allowNull: true,
              },
              sumOfOriginalCost: {
                  type: DataTypes.DECIMAL(18,2),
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
                  defaultValue: null,
              },
          },
          {
              sequelize,
              tableName: "poh_grn",
              timestamps: true,
              underscored: true,
          }
      );
      return PohGrn;
  }
}
