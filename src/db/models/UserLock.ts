import {
    CreationOptional,
    DataTypes,
    InferAttributes,
    InferCreationAttributes,
    Model,
    Sequelize,
} from "sequelize";

export class UserLock extends Model<
    InferAttributes<UserLock>,
    InferCreationAttributes<UserLock>
> {
    declare id: CreationOptional<number>;
    declare username: string;
    declare totalAttempt: number;
    declare tillLocked: CreationOptional<Date | null>;
    declare createdAt: CreationOptional<Date>;
    declare updatedAt: CreationOptional<Date | null>;

    static initModel(sequelize: Sequelize): typeof UserLock {
        UserLock.init(
            {
                id: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    autoIncrement: true,
                    primaryKey: true,
                    allowNull: false,
                },
                username: {
                    type: DataTypes.STRING(265),
                    allowNull: false,
                },
                totalAttempt: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    allowNull: true,
                },
                tillLocked: {
                    type: DataTypes.DATE,
                    allowNull: true,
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
                tableName: "user_lock",
            }
        );

        return UserLock;
    }
}

export default UserLock;
