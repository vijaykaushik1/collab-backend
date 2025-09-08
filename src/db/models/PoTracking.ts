import {
    CreationOptional,
    DataTypes,
    InferAttributes,
    InferCreationAttributes,
    Model,
    Sequelize,
} from "sequelize";

export class PoTracking extends Model<
    InferAttributes<PoTracking>,
    InferCreationAttributes<PoTracking>
> {
    // declare id: CreationOptional<number>;
    declare poNumber: string;
    declare status: 'created' | 'confirmed' | 'scheduled_created' | 'scheduled_approved' | 'invoiced' | 'asn' | 'delivered' | 'payment';
    declare createdAt: CreationOptional<Date>;
    declare updatedAt: CreationOptional<Date>;

    static initModel(sequelize: Sequelize): typeof PoTracking {
        PoTracking.init(
            {
                // id: {
                //     type: DataTypes.INTEGER.UNSIGNED,
                //     primaryKey: true,
                //     autoIncrement: true,
                //     allowNull: false,
                //     field: "id",
                // },
                poNumber: {
                    type: DataTypes.STRING(20),
                    allowNull: false,
                    field: "po_number",
                    primaryKey: true,
                },
                status: {
                    type: DataTypes.ENUM(
                        'created',
                        'confirmed',
                        'scheduled_created',
                        'scheduled_approved',
                        'invoiced',
                        'asn',
                        'delivered',
                        'payment'
                    ),
                    primaryKey: true,
                },
                createdAt: {
                    type: DataTypes.DATE,
                    allowNull: false,
                    field: "created_at",
                    defaultValue: DataTypes.NOW,
                },
                updatedAt: {
                    type: DataTypes.DATE,
                    allowNull: true,
                    field: "updated_at",
                    defaultValue: DataTypes.NOW,
                },
            },
            {
                sequelize,
                tableName: "po_tracking",
                timestamps: true,
                paranoid: true, // Enables soft deletes
                indexes: [
                    {
                        unique: true,
                        fields: ['poNumber', 'status'],
                        name: 'unique_po_number_status',
                    },
                ],
            }
        );

        return PoTracking;
    }
}
