import {
    CreationOptional,
    DataTypes,
    InferCreationAttributes,
    InferAttributes,
    Model,
    Sequelize,
} from "sequelize";

export class ModuleFields extends Model<
    InferAttributes<ModuleFields>,
    InferCreationAttributes<ModuleFields>
> {
    declare id: CreationOptional<number>;
    declare moduleId: CreationOptional<number>;
    declare fieldName: CreationOptional<string>;

    declare createdAt: CreationOptional<Date>;
    declare updatedAt: CreationOptional<Date>;

    static initModel(sequelize: Sequelize): typeof ModuleFields {
        ModuleFields.init(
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
                fieldName: {
                    type: DataTypes.STRING(255),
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
                tableName: 'module_fields',
            }
        );

        return ModuleFields;
    }
}
