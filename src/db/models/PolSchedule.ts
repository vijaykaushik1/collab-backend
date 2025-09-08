import {
  CreationOptional,
  DataTypes,
  InferCreationAttributes,
  InferAttributes,
  Model,
  Sequelize,
} from "sequelize";
export class PolSchedule extends Model<
  InferAttributes<PolSchedule>,
  InferCreationAttributes<PolSchedule>
> {
  declare schId: CreationOptional<number>;
  declare productCode: CreationOptional<string>;
  declare deliveryQuantity: number | null;
  declare poSchedule: number | null;
  declare createdBy: string | null;
  declare updatedBy: string | null;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
  declare scheduleType: string;

  static initModel(sequelize: Sequelize): typeof PolSchedule {
    PolSchedule.init(
      {
        schId: {
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
          type: DataTypes.BIGINT,
          unique: true,
        },
        poSchedule: {
          type: DataTypes.BIGINT,
          field: 'po_schedule'
        },
        productCode: {
          type: DataTypes.STRING(20),
        },
        deliveryQuantity: {
          type: DataTypes.BIGINT,
        },
        createdBy: {
          type: DataTypes.INTEGER.UNSIGNED, // Change to integer type
          allowNull: true,
        },
        updatedBy: {
          type: DataTypes.INTEGER.UNSIGNED, // Change to integer type
          allowNull: true,
        },
        scheduleType: {
          type: DataTypes.ENUM("FULL", "PARTIAL"),
          allowNull: false,
          defaultValue: "FULL",
        },

        createdAt: {
          type: DataTypes.DATE,
          defaultValue: Date.now(),
        },
        updatedAt: {
          type: DataTypes.DATE,
          defaultValue: Date.now(),
        },
      },
      {
        sequelize,
        /* indexes: [
          {
            name: "composite_index",
            unique: false,
            fields: ["sch_id", "product_code"],
          },
        ], */
      }
    );

    return PolSchedule;
  }
}
