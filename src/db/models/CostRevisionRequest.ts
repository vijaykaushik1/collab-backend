import {
    CreationOptional,
    DataTypes,
    InferAttributes,
    InferCreationAttributes,
    Model,
    Sequelize,
} from "sequelize";

export class CostRevisionRequest extends Model<
    InferAttributes<CostRevisionRequest>,
    InferCreationAttributes<CostRevisionRequest>
> {
    declare id: CreationOptional<number>;
    declare supplierCode: string | null;
    declare remarks: JSON | null;
    declare initiateDate: Date | null;
    declare fileName: string | null;
    declare uniqueFileName: string | null;
    declare status: string | null;
    declare approvalFileName: string | null;
    declare approvalUniqueFileName: string | null;
    declare createdAt: CreationOptional<Date | null>;
    declare updatedAt: CreationOptional<Date | null>;
    declare deletedAt: CreationOptional<Date | null>;

    static initModel(sequelize: Sequelize): typeof CostRevisionRequest {
        CostRevisionRequest.init(
            {
                id: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    primaryKey: true,
                    autoIncrement: true,
                    allowNull: false,
                },
                supplierCode: {
                    type: DataTypes.STRING(20),
                    allowNull: false,
                },
                remarks: {
                    type: DataTypes.JSON,
                    allowNull: true,
                },
                initiateDate: {
                    type: DataTypes.DATE,
                    allowNull: false
                },
                fileName: {
                    type: DataTypes.STRING,
                    allowNull: false
                },
                uniqueFileName: {
                    type: DataTypes.STRING,
                    allowNull: false
                },
                status: {
                    type: DataTypes.ENUM('pending', 'approved', 'rejected'),
                    allowNull: false,
                    defaultValue: 'pending',
                },
                approvalFileName: {
                    type: DataTypes.STRING,
                    allowNull: true,
                },
                approvalUniqueFileName: {
                    type: DataTypes.STRING,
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
                    defaultValue: DataTypes.NOW,
                },
                deletedAt: {
                    type: DataTypes.DATE,
                    allowNull: true,
                },
            },
            {
                sequelize,
                tableName: "cost_revision_request",
                paranoid: true, // Enables soft deletes
            }
        );

        return CostRevisionRequest;
    }
}