import {
    CreationOptional,
    DataTypes,
    InferAttributes,
    InferCreationAttributes,
    Model,
    Sequelize,
} from "sequelize";

export class Buyer extends Model<
    InferAttributes<Buyer>,
    InferCreationAttributes<Buyer>
> {
    declare id: CreationOptional<number>;
    declare name: string;
    declare code: string;
    declare description: string;
    declare address: string;
    declare countryCode: string | null;
    declare phone: string | null;
    declare email: string | null;
    declare createdAt: CreationOptional<Date>;
    declare updatedAt: CreationOptional<Date | null>;
    declare deletedAt: CreationOptional<Date | null>;

    static initModel(sequelize: Sequelize): typeof Buyer {
        Buyer.init(
            {
                id: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    autoIncrement: true,
                    primaryKey: true,
                    allowNull: false,
                },
                name: {
                    type: DataTypes.STRING(255),
                    allowNull: false,
                },
                code: {
                    type: DataTypes.CHAR(5),
                    allowNull: false,
                },
                description: {
                    type: DataTypes.TEXT,
                    allowNull: false,
                },
                address: {
                    type: DataTypes.TEXT,
                    defaultValue: "",
                },
                countryCode: {
                    type: DataTypes.STRING(20),
                    allowNull: true,
                },
                phone: {
                    type: DataTypes.STRING(30),
                    allowNull: true,
                },
                email: {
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
                deletedAt: {
                    type: DataTypes.DATE,
                    allowNull: true,
                },
            },
            {
                sequelize,
                tableName: "buyer",
                paranoid: true, // Enables soft deletes
                timestamps: true,
                underscored: true, // Matches snake_case in the database
            }
        );

        return Buyer;
    }
}
