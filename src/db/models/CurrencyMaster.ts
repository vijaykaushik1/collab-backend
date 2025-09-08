import {
  CreationOptional,
  DataTypes,
  InferCreationAttributes,
  InferAttributes,
  Model,
  Sequelize
} from 'sequelize'

export class CurrencyMaster extends Model<
  InferAttributes<CurrencyMaster>,
  InferCreationAttributes<CurrencyMaster>
> {
  declare id: CreationOptional<number>
  declare countryCode: string
  declare currencyCode: string
  declare currencyDesc: string
  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>
  
  static initModel(sequelize: Sequelize): typeof CurrencyMaster {
    CurrencyMaster.init({
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },
      countryCode: {
        type: DataTypes.STRING(3),
      },
      currencyCode: {
        type: DataTypes.STRING(3),
      },
      currencyDesc: {
        type: DataTypes.STRING(50),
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
    
    return CurrencyMaster
  }
}
