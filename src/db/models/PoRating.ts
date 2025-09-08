import {
    CreationOptional,
    DataTypes,
    InferAttributes,
    InferCreationAttributes,
    Model,
    Sequelize,
} from "sequelize";

export class PoRating extends Model<
    InferAttributes<PoRating>,
    InferCreationAttributes<PoRating>
> {
    declare id: CreationOptional<number>;
    declare poNumber: string | null;
    declare userId: number | null;
    declare ratingId: number | null;
    declare comment: string | null;
    declare createdAt: CreationOptional<Date>;
    declare updatedAt: CreationOptional<Date>;
    declare deletedAt: Date | null;

    static initModel(sequelize: Sequelize): typeof PoRating {
        PoRating.init(
            {
                id: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    primaryKey: true,
                    autoIncrement: true,
                    allowNull: false,
                },
                poNumber: {
                    type: DataTypes.STRING(20),
                    allowNull: true,
                },
                userId: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    allowNull: true,
                },
                ratingId: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    allowNull: true,
                },
                comment: {
                    type: DataTypes.TEXT,
                    allowNull: true,
                    defaultValue: "",
                },
                createdAt: {
                    type: DataTypes.DATE,
                    allowNull: false,
                    defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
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
                tableName: "po_rating",
                timestamps: true, // Handles createdAt and updatedAt automatically
                paranoid: true, // Handles soft deletes with deletedAt
            }
        );

        return PoRating;
    }
}
