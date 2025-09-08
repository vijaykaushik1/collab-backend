import {
  CreationOptional,
  DataTypes,
  InferCreationAttributes,
  InferAttributes,
  Model,
  Sequelize,
} from "sequelize";
import { Json } from "../types";

export class PoLine extends Model<
  InferAttributes<PoLine>,
  InferCreationAttributes<PoLine>
> {
  declare id: CreationOptional<number>;
  declare poNumber: CreationOptional<string>;
  // declare poDate: string | null;
  declare productCode: string | null;
  // declare productDesc: string | null;
  declare storeCode: string | null;
  declare poTotalQty: number | null;
  declare poTotalCaseQty: number | null;
  declare purchasePrice: number | null;
  declare poTotValAtCp: number | null;
  declare poTotValAtSp: number | null;
  declare poTotDiscountVal: number | null;
  declare uomBuying: string | null;
  declare uomSelling: string | null;
  declare poTotDiscountPercentage: string | null;
  declare buyingConversionFactor: number | null;
  declare poOrgTotQty: number | null;
  // declare arcDate: CreationOptional<Date | null>;
  declare poAttr: Json | null;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;

  static initModel(sequelize: Sequelize): typeof PoLine {
    PoLine.init(
      {
        id: {
          type: DataTypes.INTEGER.UNSIGNED,
          primaryKey: true,
          autoIncrement: true,
          allowNull: false,
        },
        poNumber: {
          type: DataTypes.STRING(20),
          field: 'po_number',
          allowNull: true,
        },
        // poDate: {
        //   type: DataTypes.DATEONLY,
        //   field: 'po_date',
        //   allowNull: true,
        // },
        productCode: {
          type: DataTypes.STRING(20),
          field: 'product_code',
          allowNull: true,
        },
        // productDesc: {
        //   type: DataTypes.STRING(255),
        //   field: 'product_desc',
        //   allowNull: true,
        // },
        storeCode: {
          type: DataTypes.STRING(20),
          field: 'store_code',
          allowNull: true,
        },
        poTotalQty: {
          type: DataTypes.INTEGER,
          field: 'po_total_qty',
          allowNull: true,
        },
        poTotalCaseQty: {
          type: DataTypes.INTEGER,
          field: 'po_total_case_qty',
          allowNull: true,
        },
        purchasePrice: {
          type: DataTypes.FLOAT,
          field: 'purchase_price',
          allowNull: true,
        },
        poTotValAtCp: {
          type: DataTypes.FLOAT,
          field: 'po_tot_val_at_cp',
          allowNull: true,
        },
        poTotValAtSp: {
          type: DataTypes.FLOAT,
          field: 'po_tot_val_at_sp',
          allowNull: true,
        },
        poTotDiscountVal: {
          type: DataTypes.FLOAT,
          field: 'po_tot_discount_val',
          allowNull: true,
        },
        uomBuying: {
          type: DataTypes.STRING(10),
          field: 'uom_buying',
          allowNull: true,
        },
        uomSelling: {
          type: DataTypes.STRING(10),
          field: 'uom_selling',
          allowNull: true,
        },
        poTotDiscountPercentage: {
          type: DataTypes.STRING(100),
          field: 'po_tot_discount_percentage',
          allowNull: true,
        },
        buyingConversionFactor: {
          type: DataTypes.FLOAT,
          field: 'buying_conversion_factor',
          allowNull: true,
        },
        poOrgTotQty: {
          type: DataTypes.INTEGER.UNSIGNED,
          field: 'po_org_tot_qty',
          allowNull: true,
        },
        // arcDate: {
        //   type: DataTypes.DATE,
        //   field: 'arc_date',
        //   allowNull: true,
        // },
        poAttr: {
          type: DataTypes.JSON,
          field: 'po_attr',
          allowNull: true,
        },
        createdAt: {
          type: DataTypes.DATE,
          field: 'created_at',
          allowNull: false,
          defaultValue: DataTypes.NOW,
        },
        updatedAt: {
          type: DataTypes.DATE,
          field: 'updated_at',
          allowNull: false,
          defaultValue: DataTypes.NOW,
        },
      },
      {
        sequelize,
        tableName: 'po_lines',
        timestamps: true,
      }
    );

    return PoLine;
  }
}
