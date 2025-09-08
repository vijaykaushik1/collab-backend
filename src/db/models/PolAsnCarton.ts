import {
  CreationOptional,
  DataTypes,
  InferCreationAttributes,
  InferAttributes,
  Model,
  Sequelize,
  DoubleDataType,
} from "sequelize";
// import { PohAsn } from "./PohAsn";

export class PolAsnCarton extends Model<
  InferAttributes<PolAsnCarton>,
  InferCreationAttributes<PolAsnCarton>
> {
  declare id: CreationOptional<number>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
  declare cartonNumber: string;
  declare length: DoubleDataType;
  declare width: DoubleDataType;
  declare weight: DoubleDataType;
  declare qty: number;
  declare poScheduleId: number;

  static initModel(sequelize: Sequelize): typeof PolAsnCarton {
    PolAsnCarton.init(
      {
        id: {
          type: DataTypes.INTEGER.UNSIGNED,
          primaryKey: true,
          autoIncrement: true,
          allowNull: false,
        },
        poScheduleId: {
          type: DataTypes.INTEGER,
        },
        cartonNumber: {
          type: DataTypes.STRING(20),
        },
        length: {
          type: DataTypes.DOUBLE,
        },
        width: {
          type: DataTypes.DOUBLE,
        },
        weight: {
          type: DataTypes.DOUBLE,
        },
        qty: {
          type: DataTypes.INTEGER,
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
        tableName: 'pol_asn_cartons',
        timestamps: true,
      }
    );
    return PolAsnCarton;
  }
}
