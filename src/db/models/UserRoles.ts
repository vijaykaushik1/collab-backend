import {
  CreationOptional,
  DataTypes,
  InferCreationAttributes,
  InferAttributes,
  Model,
  Sequelize,
} from "sequelize";

export class UserRoles extends Model<
  InferAttributes<UserRoles>,
  InferCreationAttributes<UserRoles>
> {
  declare id: CreationOptional<number>;
  declare roleId: CreationOptional<number>;
  declare userId: CreationOptional<number>;

  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;

  static initModel(sequelize: Sequelize): typeof UserRoles {
    UserRoles.init(
      {
        id: {
          type: DataTypes.INTEGER.UNSIGNED,
          autoIncrement: true,
          allowNull: false,
          unique: true,
        },
        userId: {
          type: DataTypes.INTEGER.UNSIGNED,
        },
        roleId: {
          type: DataTypes.INTEGER.UNSIGNED,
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

    return UserRoles;
  }
}
