import {
    CreationOptional,
    DataTypes,
    InferAttributes,
    InferCreationAttributes,
    Model,
    Sequelize,
} from "sequelize";
export class EmailStatus extends Model<
    InferAttributes<EmailStatus>,
    InferCreationAttributes<EmailStatus>
> {
    declare id: CreationOptional<number>;
    declare poNumber: string | null;
    declare emailType: string;
    declare isEmailSent: boolean;
    declare createdAt: CreationOptional<Date>;
    declare updatedAt: CreationOptional<Date | null>;
    declare deletedAt: CreationOptional<Date | null>;

    static initModel(sequelize: Sequelize): typeof EmailStatus {
        EmailStatus.init(
            {
                id: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    autoIncrement: true,
                    primaryKey: true,
                    allowNull: false,
                },
                poNumber: {
                    type: DataTypes.STRING(20),
                    allowNull: true,
                    field: "po_number",
                    references: {
                        model: "po_headers",
                        key: "po_number",
                    },
                    onUpdate: "CASCADE",
                    onDelete: "CASCADE",
                },
                emailType: {
                    type: DataTypes.ENUM('pohScheduleCancel'),
                    allowNull: false
                },
                isEmailSent: {
                    type: DataTypes.BOOLEAN,
                    allowNull: false,
                },
                createdAt: {
                    type: DataTypes.DATE,
                    allowNull: false,
                    defaultValue: DataTypes.NOW,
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
                tableName: "email_status",
                paranoid: true, // Enables soft deletes
                timestamps: true,
                underscored: true, // Matches snake_case in the database
            }
        );

        return EmailStatus;
    }
}
