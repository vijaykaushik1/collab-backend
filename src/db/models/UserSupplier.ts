import {
  CreationOptional,
  DataTypes,
  InferCreationAttributes,
  InferAttributes,
  Model,
  Sequelize,
} from "sequelize";

export class UserSupplier extends Model<
  InferAttributes<UserSupplier>,
  InferCreationAttributes<UserSupplier>
> {
  declare id: CreationOptional<number>;
  declare supplierCode: CreationOptional<string>;
  declare userId: CreationOptional<number>;

  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;

  static initModel(sequelize: Sequelize): typeof UserSupplier {
    UserSupplier.init(
      {
        id: {
          type: DataTypes.INTEGER.UNSIGNED,
          autoIncrement: true,
          allowNull: false,
          primaryKey: true,
        },
        userId: {
          type: DataTypes.INTEGER.UNSIGNED,
          field: "userId",
        },
        supplierCode: {
          type: DataTypes.STRING(20),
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
        tableName: "user_supplier",
      }
    );

    return UserSupplier;
  }
}
