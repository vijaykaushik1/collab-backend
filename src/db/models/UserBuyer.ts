import {
    CreationOptional,
    DataTypes,
    InferAttributes,
    InferCreationAttributes,
    Model,
    Sequelize,
} from "sequelize";

export class UserBuyer extends Model<
    InferAttributes<UserBuyer>,
    InferCreationAttributes<UserBuyer>
> {
    declare id: CreationOptional<number>;
    declare userId: number;
    declare buyerCode: string;
    declare createdAt: CreationOptional<Date>;
    declare updatedAt: CreationOptional<Date | null>;

    static initModel(sequelize: Sequelize): typeof UserBuyer {
        UserBuyer.init(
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
                buyerCode: {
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
            }
        );

        return UserBuyer;
    }
}

export default UserBuyer;
