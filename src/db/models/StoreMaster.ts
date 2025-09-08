import {
  CreationOptional,
  DataTypes,
  InferCreationAttributes,
  InferAttributes,
  Model,
  Sequelize
} from 'sequelize'
import { Json } from '../types'

export class StoreMaster extends Model<
  InferAttributes<StoreMaster>,
  InferCreationAttributes<StoreMaster>
> {
  declare storeCode: CreationOptional<string>
  declare storeDescription: string | null
  declare storeShortDescription: string | null
  declare geoLevelId: number | null
  declare storeAddress1: string | null
  declare storeAddress2: string | null
  declare storeAddress3: string | null
  declare storeAddress4: string | null
  declare storeCity: string | null
  declare storeZip: string | null
  declare storeState: string | null
  declare storeCountry: string | null
  declare storePhoneNum: string | null
  declare storeFaxNum: string | null
  declare storeLatitude: string | null
  declare storeLongitude: string | null
  declare storeAttribute6: string | null
  declare storeAttribute7: string | null
  declare storeAttribute8: string | null
  declare storeAttr: Json | null
  declare storeType: string | null
  declare storeGroup: string | null
  declare storeOpening: Date | null
  declare storeClosing: Date | null
  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>
  
  static initModel(sequelize: Sequelize): typeof StoreMaster {
    StoreMaster.init({
      storeCode: {
        type: DataTypes.STRING(20),
        primaryKey: true
      },
      storeDescription: {
        type: DataTypes.STRING(100)
      },
      storeShortDescription: {
        type: DataTypes.STRING(20)
      },
      geoLevelId: {
        type: DataTypes.INTEGER.UNSIGNED,
      },
      storeAddress1: {
        type: DataTypes.STRING(100)
      },
      storeAddress2: {
        type: DataTypes.STRING(100)
      },
      storeAddress3: {
        type: DataTypes.STRING(100)
      },
      storeAddress4: {
        type: DataTypes.STRING(100)
      },
      storeCity: {
        type: DataTypes.STRING(50)
      },
      storeZip: {
        type: DataTypes.STRING(50)
      },
      storeState: {
        type: DataTypes.STRING(50)
      },
      storeCountry: {
        type: DataTypes.STRING(50)
      },
      storePhoneNum: {
        type: DataTypes.STRING(50)
      },
      storeFaxNum: {
        type: DataTypes.STRING(50)
      },
      storeLatitude: {
        type: DataTypes.STRING(100)
      },
      storeLongitude: {
        type: DataTypes.STRING(100)
      },
      storeAttribute6: {
        type: DataTypes.STRING(255),
        defaultValue: '',
        comment: 'Store manager'
      },
      storeAttribute7: {
        type: DataTypes.STRING(100),
        defaultValue: '',
        comment: 'Area of the store'
      },
      storeAttribute8: {
        type: DataTypes.CHAR(5),
        defaultValue: '',
        comment: 'GL COMPANY CODE'
      },
      storeAttr: {
        type: DataTypes.JSON
      },
      storeType: {
        type: DataTypes.STRING(10),
        allowNull: true
      },
      storeGroup: {
        type: DataTypes.STRING(10),
        allowNull: true
      },
      storeOpening: {
        type: DataTypes.DATE,
        allowNull: true
      },
      storeClosing: {
        type: DataTypes.DATE,
        allowNull: true
      },
      createdAt: {
        type: DataTypes.DATE
      },
      updatedAt: {
        type: DataTypes.DATE
      }
    }, {
      sequelize,
      // tableName: 'store_masters',
      underscored: true
    })
    
    return StoreMaster
  }
}
