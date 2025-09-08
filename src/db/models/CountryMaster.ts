import {
  CreationOptional,
  DataTypes,
  InferCreationAttributes,
  InferAttributes,
  Model,
  Sequelize
} from 'sequelize'

export class CountryMaster extends Model<
  InferAttributes<CountryMaster>,
  InferCreationAttributes<CountryMaster>
> {
  declare id: CreationOptional<number>
  declare countryCode: string
  declare countryName: string
  declare countryCallCode: string
  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>
  
  static initModel(sequelize: Sequelize): typeof CountryMaster {
    CountryMaster.init({
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },
      countryCode: {
        type: DataTypes.STRING(3),
      },
      countryName: {
        type: DataTypes.STRING(50)
      },
      countryCallCode: {
        type: DataTypes.STRING(5)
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
    
    return CountryMaster
  }
}
