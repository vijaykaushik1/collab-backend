import {
  CreationOptional,
  DataTypes,
  InferCreationAttributes,
  InferAttributes,
  Model,
  Sequelize,
} from "sequelize";

export class RtvLines extends Model<
  InferAttributes<RtvLines>,
  InferCreationAttributes<RtvLines>
> {
  declare rtvNumber: CreationOptional<string>;
  declare productCode: CreationOptional<string>;
  declare rtvQuantity: number | null;
  declare rtvUnitCost: number | null;
  declare shipmentQty: number | null;
  declare rtvTotalCost: number | null;
  // declare rtvTax: number;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
  declare id: CreationOptional<number>;

  static initModel(sequelize: Sequelize): typeof RtvLines {
    RtvLines.init(
      {
        id: {
          type: DataTypes.INTEGER.UNSIGNED,
          primaryKey: true,
          autoIncrement: true,
          allowNull: false,
        },
        rtvNumber: {
          type: DataTypes.STRING(20),
          primaryKey: true,
        },
        productCode: {
          type: DataTypes.STRING(20),
        },
        rtvQuantity: {
          type: DataTypes.INTEGER.UNSIGNED,
        },
        rtvUnitCost: {
          type: DataTypes.INTEGER.UNSIGNED,
        },
        shipmentQty: {
          type: DataTypes.INTEGER.UNSIGNED,
        },
        rtvTotalCost: {
          type: DataTypes.INTEGER.UNSIGNED,
        },
        // rtvTax: {
        //   type: DataTypes.STRING,
        // },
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

    return RtvLines;
  }
}
