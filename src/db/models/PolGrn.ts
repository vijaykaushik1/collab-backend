import {
    CreationOptional,
    DataTypes,
    InferAttributes,
    InferCreationAttributes,
    Model,
    Sequelize,
} from 'sequelize';

export class PolGrn extends Model<
    InferAttributes<PolGrn>,
    InferCreationAttributes<PolGrn>
> {
    [x: string]: any;

    declare id: CreationOptional<number>;
    declare voTransDate: Date;
    declare storeCode: string;
    declare supplierCode: string;
    declare voType: string;
    declare voTransNo: number;
    declare productCode: string;
    declare poDate: CreationOptional<Date>;
    declare poTransNo: CreationOptional<number>;
    declare voTotQty: number;
    declare voNetVal: number;
    declare voDiscVal: CreationOptional<number>;
    declare voTaxVal: CreationOptional<number>;
    declare voTotValAtPrice: CreationOptional<number>;
    declare retReasonCode: CreationOptional<string>;
    declare shippedDate: CreationOptional<Date>;
    declare originalCost: CreationOptional<number>;
    declare loadDate: CreationOptional<Date>;
    declare voDate: Date | null;

    // Derived columns (1-16)
    declare derivedColumn1: CreationOptional<string>;
    declare derivedColumn2: CreationOptional<string>;
    declare derivedColumn3: CreationOptional<string>;
    declare derivedColumn4: CreationOptional<string>;
    declare derivedColumn5: CreationOptional<string>;
    declare derivedColumn6: CreationOptional<string>;
    declare derivedColumn7: CreationOptional<string>;
    declare derivedColumn8: CreationOptional<string>;
    declare derivedColumn9: CreationOptional<string>;
    declare derivedColumn10: CreationOptional<string>;
    declare derivedColumn11: CreationOptional<string>;
    declare derivedColumn12: CreationOptional<string>;
    declare derivedColumn13: CreationOptional<string>;
    declare derivedColumn14: CreationOptional<string>;
    declare derivedColumn15: CreationOptional<string>;
    declare derivedColumn16: CreationOptional<string>;

    declare createdAt: CreationOptional<Date>;
    declare updatedAt: CreationOptional<Date>;
    declare deletedAt: CreationOptional<Date>;

    static initModel(sequelize: Sequelize): typeof PolGrn {
        PolGrn.init(
            {
                id: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    autoIncrement: true,
                    allowNull: false,
                    primaryKey: true,
                },
                voTransDate: {
                    type: DataTypes.DATE,
                    allowNull: false,
                    comment: "VO Transaction Date",
                },
                storeCode: {
                    type: DataTypes.STRING(20),
                    allowNull: false,
                    comment: "Store Code",
                },
                supplierCode: {
                    type: DataTypes.STRING(20),
                    allowNull: false,
                    comment: "supplier Code",
                },
                voType: {
                    type: DataTypes.CHAR(5),
                    allowNull: false,
                    comment: "VO Type",
                },
                voTransNo: {
                    type: DataTypes.BIGINT,
                    allowNull: false,
                    comment: "VO Transaction Number",
                },
                productCode: {
                    type: DataTypes.STRING(100),
                    allowNull: false,
                    comment: "Product Code",
                },
                poDate: {
                    type: DataTypes.DATE,
                    allowNull: true,
                    comment: "Purchase Order Date",
                },
                poTransNo: {
                    type: DataTypes.BIGINT,
                    allowNull: true,
                    comment: "PO Transaction Number",
                },
                voTotQty: {
                    type: DataTypes.INTEGER,
                    allowNull: false,
                    comment: "VO Total Quantity",
                },
                voNetVal: {
                    type: DataTypes.FLOAT,
                    allowNull: false,
                    comment: "VO Net Value",
                },
                voDiscVal: {
                    type: DataTypes.FLOAT,
                    allowNull: true,
                    comment: "VO Discount Value",
                },
                voTaxVal: {
                    type: DataTypes.FLOAT,
                    allowNull: true,
                    comment: "VO Tax Value",
                },
                voTotValAtPrice: {
                    type: DataTypes.FLOAT,
                    allowNull: true,
                    comment: "VO Total Value At Price",
                },
                retReasonCode: {
                    type: DataTypes.STRING(20),
                    allowNull: true,
                    comment: "Return Reason Code",
                },
                shippedDate: {
                    type: DataTypes.DATE,
                    allowNull: true,
                    comment: "Shipped Date",
                },
                originalCost: {
                    type: DataTypes.FLOAT,
                    allowNull: true,
                    comment: "Original Cost",
                },
                loadDate: {
                    type: DataTypes.DATE,
                    allowNull: true,
                    comment: "Load Date",
                },
                voDate: {
                    type: DataTypes.DATE,
                    allowNull: true,
                    comment: "VO Date",
                },
                // Derived columns
                derivedColumn1: {
                    type: DataTypes.STRING,
                    allowNull: true,
                },
                derivedColumn2: {
                    type: DataTypes.STRING,
                    allowNull: true,
                },
                derivedColumn3: {
                    type: DataTypes.STRING,
                    allowNull: true,
                },
                derivedColumn4: {
                    type: DataTypes.STRING,
                    allowNull: true,
                },
                derivedColumn5: {
                    type: DataTypes.STRING,
                    allowNull: true,
                },
                derivedColumn6: {
                    type: DataTypes.STRING,
                    allowNull: true,
                },
                derivedColumn7: {
                    type: DataTypes.STRING,
                    allowNull: true,
                },
                derivedColumn8: {
                    type: DataTypes.STRING,
                    allowNull: true,
                },
                derivedColumn9: {
                    type: DataTypes.STRING,
                    allowNull: true,
                },
                derivedColumn10: {
                    type: DataTypes.STRING,
                    allowNull: true,
                },
                derivedColumn11: {
                    type: DataTypes.STRING,
                    allowNull: true,
                },
                derivedColumn12: {
                    type: DataTypes.STRING,
                    allowNull: true,
                },
                derivedColumn13: {
                    type: DataTypes.STRING,
                    allowNull: true,
                },
                derivedColumn14: {
                    type: DataTypes.STRING,
                    allowNull: true,
                },
                derivedColumn15: {
                    type: DataTypes.STRING,
                    allowNull: true,
                },
                derivedColumn16: {
                    type: DataTypes.STRING,
                    allowNull: true,
                },
                createdAt: {
                    type: DataTypes.DATE,
                    allowNull: false,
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
                tableName: 'pol_grn',
                // timestamps: true,
                paranoid: true, // Enables soft deletes (using `deletedAt`)
            }
        );

        return PolGrn;
    }
}
