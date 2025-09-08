import {
  CreationOptional,
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  Model,
  Sequelize,
} from "sequelize";

export class User extends Model<
  InferAttributes<User>,
  InferCreationAttributes<User>
> {
  declare id: CreationOptional<number>;
  declare username: string | null;
  declare email: string;
  declare emails: string | null;
  declare password: string | null;
  declare firstName: string | null;
  declare middleName: string | null;
  declare lastName: string | null;
  declare active: boolean | null;
  declare role: string | null;
  declare countryCode: string | null;
  declare mobileNumber: string | null;
  declare forgotTokenValidTill: Date | null;
  declare forgotToken: string | null;
  declare createdAt: CreationOptional<Date | null>;
  declare updatedAt: CreationOptional<Date | null>;

  static initModel(sequelize: Sequelize): typeof User {
    User.init(
      {
        id: {
          type: DataTypes.INTEGER.UNSIGNED,
          autoIncrement: true,
          allowNull: false,
          primaryKey: false, // Primary key here is "email"
        },
        username: {
          type: DataTypes.STRING(265),
          primaryKey: true,
          allowNull: false,
        },
        email: {
          type: DataTypes.STRING(100),
          allowNull: false,
        },
        emails: {
          type: DataTypes.TEXT,
          allowNull: true,
        },
        password: {
          type: DataTypes.TEXT,
          allowNull: false,
        },
        firstName: {
          type: DataTypes.STRING(100),
          allowNull: false,
        },
        middleName: {
          type: DataTypes.STRING(100),
          allowNull: true,
        },
        lastName: {
          type: DataTypes.STRING(100),
          allowNull: false,
        },
        active: {
          type: DataTypes.BOOLEAN,
        },
        role: {
          type: DataTypes.STRING(50),
          allowNull: true,
        },
        countryCode: {
          type: DataTypes.STRING(10),
          allowNull: true,
        },
        mobileNumber: {
          type: DataTypes.STRING(30),
          allowNull: true,
        },
        forgotTokenValidTill: {
          type: DataTypes.DATE,
          allowNull: true,
        },
        forgotToken: {
          type: DataTypes.TEXT,
          allowNull: true,
        },
        createdAt: {
          type: DataTypes.DATE,
          allowNull: true,
          defaultValue: null,
        },
        updatedAt: {
          type: DataTypes.DATE,
          allowNull: true,
          defaultValue: null,
        },
      },
      {
        sequelize,
        // tableName: "users",
      }
    );

    return User;
  }
}

export default User;
