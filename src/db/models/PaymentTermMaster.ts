import {
    CreationOptional,
    DataTypes,
    InferAttributes,
    InferCreationAttributes,
    Model,
    Sequelize,
} from "sequelize";

export class PaymentTermMaster extends Model<
    InferAttributes<PaymentTermMaster>,
    InferCreationAttributes<PaymentTermMaster>
> {
    declare id: CreationOptional<number>;
    declare code: string;
    declare description: string;
    declare createdAt: CreationOptional<Date>;
    declare updatedAt: CreationOptional<Date | null>;
    declare deletedAt: CreationOptional<Date | null>;

    static initModel(sequelize: Sequelize): typeof PaymentTermMaster {
        PaymentTermMaster.init(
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
                    comment: "PAYMENT_TYPE_CODE",
                },
                description: {
                    type: DataTypes.TEXT,
                    allowNull: false,
                    comment: "PAYMENT_TYPE_DESC",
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
                tableName: "payment_term_master",
                paranoid: true, // Enables soft deletes
                // timestamps: true,
                underscored: true, // Matches snake_case in the database
            }
        );

        return PaymentTermMaster;
    }
}
