import {
    CreationOptional,
    DataTypes,
    InferAttributes,
    InferCreationAttributes,
    Model,
    Sequelize,
} from "sequelize";

export class CommonConfig extends Model<
    InferAttributes<CommonConfig>,
    InferCreationAttributes<CommonConfig>
> {
    declare id: CreationOptional<number>;
    declare key: string;
    declare value: string;
    declare createdAt: CreationOptional<Date>;
    declare updatedAt: CreationOptional<Date | null>;


    static initModel(sequelize: Sequelize): typeof CommonConfig {
        CommonConfig.init(
            {
                id: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    autoIncrement: true,
                    primaryKey: true,
                    allowNull: false,
                },
                key: {
                    type: DataTypes.STRING(255),
                    allowNull: false,
                },
                value: {
                    type: DataTypes.STRING(255),
                    allowNull: true,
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
            },
            {
                sequelize,
                tableName: "common_config",
                timestamps: true,
                underscored: true, // Matches snake_case in the database
            }
        );

        return CommonConfig;
    }
}
