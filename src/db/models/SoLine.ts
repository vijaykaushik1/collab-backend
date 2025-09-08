import {
    CreationOptional,
    DataTypes,
    InferAttributes,
    InferCreationAttributes,
    Model,
    Sequelize,
    ForeignKey,
} from 'sequelize';
import { SoHeader } from './SoHeader'; // Assuming you have an SoHeader model

export class SoLine extends Model<
    InferAttributes<SoLine>,
    InferCreationAttributes<SoLine>
> {
    declare id: CreationOptional<number>;
    declare soId: ForeignKey<SoHeader['id']>;
    declare productCode: string;
    declare upcCode: string | null;
    declare qty: number;
    declare createdAt: CreationOptional<Date>;
    declare updatedAt: CreationOptional<Date>;
    declare deletedAt: Date | null;

    static initModel(sequelize: Sequelize): typeof SoLine {
        SoLine.init(
            {
                id: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    primaryKey: true,
                    autoIncrement: true,
                    allowNull: false,
                },
                soId: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    allowNull: true,
                    field: "so_id",
                    references: {
                        model: SoHeader,
                        key: "id",
                    },
                    onUpdate: "CASCADE",
                    onDelete: "SET NULL",
                },
                productCode: {
                    type: DataTypes.STRING(100),
                    allowNull: false,
                    field: "product_code",
                },
                upcCode: {
                    type: DataTypes.STRING(100),
                    field: "upc_code",
                    allowNull: true,
                },
                qty: {
                    type: DataTypes.INTEGER,
                    allowNull: false,
                    field: "qty",
                },
                createdAt: {
                    type: DataTypes.DATE,
                    allowNull: false,
                    defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
                    field: "created_at",
                },
                updatedAt: {
                    type: DataTypes.DATE,
                    allowNull: false,
                    field: "updated_at",
                },
                deletedAt: {
                    type: DataTypes.DATE,
                    allowNull: true,
                    field: "deleted_at",
                },
            },
            {
                sequelize,
                tableName: 'so_line',
                timestamps: true,
                paranoid: true, // Enables soft delete with deletedAt
            }
        );

        return SoLine;
    }
}
