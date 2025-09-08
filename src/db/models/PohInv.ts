import {
  CreationOptional,
  DataTypes,
  InferCreationAttributes,
  InferAttributes,
  Model,
  Sequelize,
} from "sequelize";

export class PohInv extends Model<
  InferAttributes<PohInv>,
  InferCreationAttributes<PohInv>
> {
  declare id: CreationOptional<number>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
  declare poNumber: string;
  declare vendorInvoiceNumber: string;
  // declare vendorInvoiceTot: CreationOptional<number>;
  declare pohScheduleId: number | null;
  declare vendorInvoiceDate: CreationOptional<Date>;
  declare invoiceDocument: string;
  declare uniqueDocumentName: string | null;
  declare invoiceTaskStatus: string;
  declare remarks: string | null;
  declare createdBy: string | null;
  declare updatedBy: string | null;
  static initModel(sequelize: Sequelize): typeof PohInv {
    PohInv.init(
      {
        id: {
          type: DataTypes.INTEGER.UNSIGNED,
          primaryKey: true,
          autoIncrement: true,
          allowNull: false,
        },
        poNumber: {
          type: DataTypes.STRING,
        },
        pohScheduleId: {
          type: DataTypes.INTEGER.UNSIGNED, // Change to integer type
          allowNull: true,
          field: "poh_schedule_id",
        },
        vendorInvoiceNumber: {
          type: DataTypes.STRING,
        },
        invoiceDocument: {
          type: DataTypes.STRING,
        },
        uniqueDocumentName: {
          type: DataTypes.STRING,
          field: "unique_document_name",
          allowNull: true,
          defaultValue: '',
        },
        invoiceTaskStatus: {
          type: DataTypes.ENUM("pending", "approved", "rejected", "resubmitted"),
          field: "invoice_task_status",
          defaultValue: "pending",
          allowNull: false
        },
        // vendorInvoiceTot: {
        //   type: DataTypes.INTEGER.UNSIGNED,
        // },

        vendorInvoiceDate: {
          type: DataTypes.DATE,
        },
        remarks: {
          type: DataTypes.JSON,
          field: "remarks",
          allowNull: true,
        },
        createdBy: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: true,
        },
        updatedBy: {
          type: DataTypes.INTEGER.UNSIGNED,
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

    return PohInv;
  }
}
