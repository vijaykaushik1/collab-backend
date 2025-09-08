import {
    CreationOptional,
    DataTypes,
    InferAttributes,
    InferCreationAttributes,
    Model,
    Sequelize,
} from "sequelize";

export class PoAllowances extends Model<
    InferAttributes<PoAllowances>,
    InferCreationAttributes<PoAllowances>
> {
    declare id: CreationOptional<number>;
    declare poNumber: string | null;
    declare productCode: string | null;
    declare poSequenceNo: number | null;
    declare allowanceId: number | null;
    declare poAmntOffPerUom: number;
    declare poAmntOffDiscount: string;
    declare poPercentOffPerUom: boolean;
    declare poAffectCogs: boolean;
    declare poAllowanceNetTptal: boolean;
    declare poAllowanceStyleNo: string | null;
    declare poAllowanceTblw: number;
    declare createdAt: CreationOptional<Date>;
    declare updatedAt: CreationOptional<Date>;
    declare deletedAt: CreationOptional<Date | null>;

    static initModel(sequelize: Sequelize): typeof PoAllowances {
        PoAllowances.init(
            {
                id: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    autoIncrement: true,
                    primaryKey: true,
                    allowNull: false,
                },
                poNumber: {
                    type: DataTypes.STRING(20),
                    allowNull: true,
                },
                productCode: {
                    type: DataTypes.STRING(100),
                    allowNull: true,
                },
                poSequenceNo: {
                    type: DataTypes.INTEGER,
                    allowNull: true,
                },
                allowanceId: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    allowNull: true,
                },
                poAmntOffPerUom: {
                    type: DataTypes.FLOAT,
                    allowNull: false,
                },
                poAmntOffDiscount: {
                    type: DataTypes.TEXT,
                    allowNull: false,
                },
                poPercentOffPerUom: {
                    type: DataTypes.BOOLEAN,
                    defaultValue: false,
                    allowNull: false,
                },
                poAffectCogs: {
                    type: DataTypes.BOOLEAN,
                    defaultValue: false,
                    allowNull: false,
                },
                poAllowanceNetTptal: {
                    type: DataTypes.BOOLEAN,
                    defaultValue: false,
                    allowNull: false,
                },
                poAllowanceStyleNo: {
                    type: DataTypes.TEXT,
                    allowNull: true,
                },
                poAllowanceTblw: {
                    type: DataTypes.INTEGER,
                    allowNull: false,
                    defaultValue: 0,
                },
                createdAt: {
                    type: DataTypes.DATE,
                    allowNull: false,
                    defaultValue: DataTypes.NOW,
                },
                updatedAt: {
                    type: DataTypes.DATE,
                    allowNull: true,

                },
                deletedAt: {
                    type: DataTypes.DATE,
                    allowNull: true,

                },
            },
            {
                sequelize,
                tableName: "po_allowances",
                paranoid: true, // Enables soft deletes
                timestamps: true,
                underscored: true, // Matches snake_case in the database
            }
        );

        return PoAllowances;
    }
}
