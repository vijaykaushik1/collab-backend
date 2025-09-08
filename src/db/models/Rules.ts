import {
    CreationOptional,
    DataTypes,
    InferCreationAttributes,
    InferAttributes,
    Model,
    Sequelize,
} from "sequelize";

export class Rules extends Model<
    InferAttributes<Rules>,
    InferCreationAttributes<Rules>
> {
    declare id: CreationOptional<number>;
    declare name: CreationOptional<string>;
    declare value: CreationOptional<string>;
    declare type: CreationOptional<string>;
    declare message: CreationOptional<string>;
    declare createdAt: CreationOptional<Date>;
    declare updatedAt: CreationOptional<Date>;

    static initModel(sequelize: Sequelize): typeof Rules {
        Rules.init(
            {
                id: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    autoIncrement: true,
                    allowNull: false,
                    unique: true,
                    primaryKey: true,
                },
                name: {
                    type: DataTypes.STRING(565),
                },
                value: {
                    type: DataTypes.TEXT,
                },
                type: {
                    type: DataTypes.TEXT,
                },
                message: {
                    type: DataTypes.TEXT,
                },
                createdAt: {
                    type: DataTypes.DATE,
                    allowNull: false,
                    defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
                },
                updatedAt: {
                    type: DataTypes.DATE,
                    allowNull: true,
                },
            },
            {
                sequelize,
                tableName: 'rules',
            }
        );

        return Rules;
    }
}
