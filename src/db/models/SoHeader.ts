import {
    CreationOptional,
    DataTypes,
    InferAttributes,
    InferCreationAttributes,
    Model,
    Sequelize,
} from 'sequelize';

export class SoHeader extends Model<
    InferAttributes<SoHeader>,
    InferCreationAttributes<SoHeader>
> {
    declare id: CreationOptional<number>;
    declare supplierCode: string | null;
    declare storeCode: string | null;
    declare status: 'pending' | 'approved' | 'rejected';
    declare remarks: any | null; // JSON field can hold any data type, adjust if needed
    declare createdAt: CreationOptional<Date>;
    declare updatedAt: CreationOptional<Date>;
    declare deletedAt: Date | null;

    static initModel(sequelize: Sequelize): typeof SoHeader {
        SoHeader.init(
            {
                id: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    primaryKey: true,
                    autoIncrement: true,
                    allowNull: false,
                },
                supplierCode: {
                    type: DataTypes.STRING(20),
                    field: "supplier_code",
                    allowNull: true,
                    comment: "supplier_masters table's",
                },
                storeCode: {
                    type: DataTypes.STRING(20),
                    field: "store_code",
                    allowNull: true,
                    comment: "store_masters table's",
                },
                status: {
                    type: DataTypes.ENUM('pending', 'approved', 'rejected'),
                    allowNull: false,
                    field: "status",
                    defaultValue: 'pending',
                },
                remarks: {
                    type: DataTypes.JSON,
                    field: "remarks",
                    allowNull: true,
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
                tableName: 'so_header',
                timestamps: true,
                paranoid: true, // Enables soft delete with deletedAt
            }
        );

        return SoHeader;
    }
}
