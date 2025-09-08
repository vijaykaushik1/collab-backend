import {
    CreationOptional,
    DataTypes,
    InferAttributes,
    InferCreationAttributes,
    Model,
    Sequelize,
} from "sequelize";

export class AllowanceMaster extends Model<
    InferAttributes<AllowanceMaster>,
    InferCreationAttributes<AllowanceMaster>
> {
    declare id: CreationOptional<number>;
    declare code: string;
    declare description: string;
    declare createdAt: CreationOptional<Date>;
    declare updatedAt: CreationOptional<Date>;
    declare deletedAt: CreationOptional<Date | null>;

    static initModel(sequelize: Sequelize): typeof AllowanceMaster {
        AllowanceMaster.init(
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
                    comment: "ALLOWANCE_TYPE",
                },
                description: {
                    type: DataTypes.TEXT,
                    allowNull: false,
                    comment: "ALLOWANCE_DESC",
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
                tableName: "allowance_master",
                timestamps: true,
                paranoid: true, // Enables soft deletes
                underscored: true, // Use snake_case column names
            }
        );

        return AllowanceMaster;
    }
}
