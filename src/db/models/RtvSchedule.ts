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
  declare rtvSchId: CreationOptional<string>;
  declare rtvNumber: CreationOptional<string>;
  declare proPickupDate: CreationOptional<Date>;
  declare proPickupTimeFrom: CreationOptional<Date>;
  declare proPickupTimeTo: CreationOptional<Date>;
  declare remarks: string;
  declare rtvSchStatus: Boolean;
  declare createdBy: string | null;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;

  static initModel(sequelize: Sequelize): typeof RtvLines {
    RtvLines.init(
      {
        rtvSchId: {
          type: DataTypes.INTEGER.UNSIGNED,
          primaryKey: true,
          autoIncrement: true,
          allowNull: false,
        },
        rtvNumber: {
          type: DataTypes.STRING(20),
          primaryKey: true,
        },
        remarks: {
          type: DataTypes.STRING(20),
        },
        rtvSchStatus: {
          type: DataTypes.BOOLEAN,
        },

        proPickupDate: {
          type: DataTypes.DATE,
        },
        proPickupTimeFrom: {
          type: DataTypes.DATE,
        },
        proPickupTimeTo: {
          type: DataTypes.DATE,
        },
        createdBy: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: false,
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

    return RtvLines;
  }
}
