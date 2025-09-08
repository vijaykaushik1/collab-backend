import {
    CreationOptional,
    DataTypes,
    InferCreationAttributes,
    InferAttributes,
    Model,
    Sequelize,
} from "sequelize";

export class RuleConfigs extends Model<
    InferAttributes<RuleConfigs>,
    InferCreationAttributes<RuleConfigs>
> {
    declare id: CreationOptional<number>;
    declare moduleId: CreationOptional<number>;
    declare primaryField: CreationOptional<number>;
    declare dependentField: CreationOptional<number>;
    declare dependentValue: CreationOptional<string>;
    declare ruleId: CreationOptional<number>;
    declare createdAt: CreationOptional<Date>;
    declare updatedAt: CreationOptional<Date>;

    static initModel(sequelize: Sequelize): typeof RuleConfigs {
        RuleConfigs.init(
            {
                id: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    autoIncrement: true,
                    allowNull: false,
                    unique: true,
                    primaryKey: true,
                },
                moduleId: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    onUpdate: 'CASCADE',
                    onDelete: 'SET NULL',
                },
                primaryField: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    onUpdate: 'CASCADE',
                    onDelete: 'SET NULL',
                },
                dependentField: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    onUpdate: 'CASCADE',
                    onDelete: 'SET NULL',
                },
                dependentValue: {
                    type: DataTypes.TEXT,
                },
                ruleId: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    onUpdate: 'CASCADE',
                    onDelete: 'SET NULL',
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
                tableName: 'rules_config',
            }
        );

        return RuleConfigs;
    }
}
