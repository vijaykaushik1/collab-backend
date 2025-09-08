import config from './../../config/global.constants';
const { SCHEDULE_DELIVERY_TO } = config;
import {
  CreationOptional,
  DataTypes,
  InferCreationAttributes,
  InferAttributes,
  Model,
  Sequelize,
} from "sequelize";

export class PohSchedule extends Model<
  InferAttributes<PohSchedule>,
  InferCreationAttributes<PohSchedule>
> {
  declare id: CreationOptional<number>;
  declare poNumber: string | null;
  // declare supplierId: number | null;
  declare proDelDate: string | null;
  declare newProDelDate: string | null;
  declare deliveryTo: string | null;
  declare remark: JSON | null;
  declare schStatus: string | null;
  declare createdBy: string | null;
  declare deliveryTaskStatus: "pending" | "approved" | "rejected" | "resubmitted";
  declare noOfBoxes: number | null;
  declare cbm: number | null;
  declare truckType: string | null;
  declare numberOfTrucks: number | null;
  declare canReschedule: boolean | true;
  declare updatedBy: string | null;
  declare deliveryTaskUpdatedBy: number | null;
  declare resubmittedCounts: number | 0;
  declare noOfTimesApproved: number;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;

  static initModel(sequelize: Sequelize): typeof PohSchedule {
    PohSchedule.init(
      {
        id: {
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
          type: DataTypes.BIGINT,
        },
        poNumber: {
          type: DataTypes.STRING(20),
        },
        // supplierId: {
        //   type: DataTypes.INTEGER.UNSIGNED,
        //   allowNull:true
        // },
        proDelDate: {
          type: DataTypes.DATEONLY,
        },
        newProDelDate: {
          type: DataTypes.DATEONLY,
          allowNull: true,
        },
        deliveryTo: {
          type: DataTypes.ENUM(...Object.values(SCHEDULE_DELIVERY_TO)),
          allowNull: true,
        },
        remark: {
          type: DataTypes.JSON,
          allowNull: true
        },
        schStatus: {
          type: DataTypes.STRING,
          defaultValue: "1",
        },
        deliveryTaskStatus: {
          type: DataTypes.ENUM("pending", "approved", "rejected", "resubmitted"),
          field: "delivery_task_status",
          defaultValue: "pending",
          allowNull: false
        },
        noOfBoxes: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        cbm: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        truckType: {
          type: DataTypes.STRING(100),
          allowNull: true,
        },
        numberOfTrucks: {
          type: DataTypes.FLOAT,
          allowNull: true,
        },
        deliveryTaskUpdatedBy: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: true,
          references: {
            model: "users",
            key: "id",
          },
          onUpdate: "CASCADE",
          onDelete: "SET NULL",
          field: "delivery_task_updated_by",
        },
        resubmittedCounts: {
          type: DataTypes.INTEGER,
          field: "resubmitted_counts",
          defaultValue: 0,
          allowNull: false,
        },
        canReschedule: {
          type: DataTypes.BOOLEAN,
          defaultValue: true,
          allowNull: false,
        },
        noOfTimesApproved: {
          type: DataTypes.INTEGER,
          defaultValue: 0,
          allowNull: false,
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
          defaultValue: DataTypes.NOW,
        },
        updatedAt: {
          type: DataTypes.DATE,
          defaultValue: DataTypes.NOW,
        },
      },
      {
        sequelize,
        tableName: "poh_schedules",
        underscored: true,
        modelName: "PohSchedule",
      }
    );

    return PohSchedule;
  }
}
