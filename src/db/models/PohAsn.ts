import {
  CreationOptional,
  DataTypes,
  InferCreationAttributes,
  InferAttributes,
  Model,
  Sequelize,
} from "sequelize";
import { PohSchedule } from "./PohSchedule";

export class PohAsn extends Model<
  InferAttributes<PohAsn>,
  InferCreationAttributes<PohAsn>
> {
  declare id: CreationOptional<number>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;

  declare pohScheduleId: number | null;
  declare asnDeliveryId: number | null;
  declare pohInvoiceId: number | null;

  declare createdBy: string | null;
  declare updatedBy: string | null;

  static initModel(sequelize: Sequelize): typeof PohAsn {
    PohAsn.init(
      {
        id: {
          type: DataTypes.INTEGER.UNSIGNED,
          primaryKey: true,
          autoIncrement: true,
          allowNull: false,
        },
        pohScheduleId: {
          type: DataTypes.INTEGER,
          allowNull: true,
          field: "poh_schedules_id",
        },
        asnDeliveryId: {
          type: DataTypes.INTEGER,
          allowNull: true,
          field: "asn_delivery_id",
        },
        pohInvoiceId: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: true,
          field: "poh_invoice_id",
        },
        createdBy: {
          type: DataTypes.INTEGER.UNSIGNED, // Change to integer type
          allowNull: true,
        },
        updatedBy: {
          type: DataTypes.INTEGER.UNSIGNED, // Change to integer type
          allowNull: true,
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
    PohAsn.hasOne(PohSchedule, {
      foreignKey: "id",
      sourceKey: "pohScheduleId",
    });
    return PohAsn;
  }
}
