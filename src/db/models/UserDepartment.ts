import {
    CreationOptional,
    DataTypes,
    InferAttributes,
    InferCreationAttributes,
    Model,
    Sequelize,
} from "sequelize";

export class UserDepartment extends Model<
    InferAttributes<UserDepartment>,
    InferCreationAttributes<UserDepartment>
> {
    declare id: CreationOptional<number>;
    declare userId: number;
    declare departmentCode: string;
    declare createdAt: CreationOptional<Date>;
    declare updatedAt: CreationOptional<Date | null>;

    static initModel(sequelize: Sequelize): typeof UserDepartment {
        UserDepartment.init(
            {
                id: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    autoIncrement: true,
                    primaryKey: true,
                    allowNull: false,
                },
                userId: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    allowNull: false,
                    field: "userId",
                },
                departmentCode: {
                    type: DataTypes.CHAR(5),
                    allowNull: false,
                },
                createdAt: {
                    type: DataTypes.DATE,
                    allowNull: false,
                },
                updatedAt: {
                    type: DataTypes.DATE,
                    allowNull: true,
                    defaultValue: null,
                },
            },
            {
                sequelize,
                // tableName: "user_departments",
                // timestamps: true,
                // underscored: true, // Maps snake_case to camelCase attributes
            }
        );

        return UserDepartment;
    }
}

export default UserDepartment;
