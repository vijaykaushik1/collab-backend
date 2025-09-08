import {
    CreationOptional,
    DataTypes,
    InferAttributes,
    InferCreationAttributes,
    Model,
    Sequelize,
} from "sequelize";

export class DiscountMaster extends Model<
    InferAttributes<DiscountMaster>,
    InferCreationAttributes<DiscountMaster>
> {
    declare id: CreationOptional<number>;
    declare code: string;
    declare description: string;
    declare discountAtGross: boolean;
    declare discountAtNet: boolean;
    declare createdAt: CreationOptional<Date>;
    declare updatedAt: CreationOptional<Date | null>;
    declare deletedAt: CreationOptional<Date | null>;

    static initModel(sequelize: Sequelize): typeof DiscountMaster {
        DiscountMaster.init(
            {
                id: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    autoIncrement: true,
                    primaryKey: true,
                    allowNull: false,
                },
                code: {
                    type: DataTypes.CHAR(5),
                    allowNull: false,
                    comment: "DISCOUNT_TYPE_CODE",
                },
                description: {
                    type: DataTypes.TEXT,
                    allowNull: false,
                    comment: "DISCOUNT_TYPE_DESC",
                },
                discountAtGross: {
                    type: DataTypes.BOOLEAN,
                    allowNull: false,
                    defaultValue: false,
                    comment: "DISCOUNT_AT_GROSS",
                },
                discountAtNet: {
                    type: DataTypes.BOOLEAN,
                    allowNull: false,
                    defaultValue: false,
                    comment: "DISCOUNT_AT_NET",
                },
                createdAt: {
                    type: DataTypes.DATE,
                    allowNull: false,
                    defaultValue: DataTypes.NOW,
                },
                updatedAt: {
                    type: DataTypes.DATE,
                    allowNull: true,
                    defaultValue: null,
                },
                deletedAt: {
                    type: DataTypes.DATE,
                    allowNull: true,
                },
            },
            {
                sequelize,
                tableName: "discount_master",
                paranoid: true, // Enables soft deletes
                timestamps: true,
                underscored: true, // Matches snake_case in the database
            }
        );

        return DiscountMaster;
    }
}
