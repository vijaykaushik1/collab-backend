import {
    CreationOptional,
    DataTypes,
    InferAttributes,
    InferCreationAttributes,
    Model,
    Sequelize,
} from "sequelize";

export class RtvStatusMaster extends Model<
    InferAttributes<RtvStatusMaster>,
    InferCreationAttributes<RtvStatusMaster>
> {
    declare id: CreationOptional<number>;
    declare code: string;
    declare description: string;
    declare createdAt: CreationOptional<Date>;
    declare updatedAt: CreationOptional<Date>;
    declare deletedAt: CreationOptional<Date | null>;

    static initModel(sequelize: Sequelize): typeof RtvStatusMaster {
        RtvStatusMaster.init(
            {
                id: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    autoIncrement: true,
                    primaryKey: true,
                    allowNull: false,
                },
                code: {
                    type: DataTypes.CHAR(5),
                    allowNull: false,
                    comment: "RTV_STATUS_CODE",
                },
                description: {
                    type: DataTypes.TEXT,
                    allowNull: false,
                    comment: "RTV_STATUS_DESC",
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
                tableName: "rtv_status_master",
                timestamps: true,
                paranoid: true, // Enables soft deletes
            }
        );

        return RtvStatusMaster;
    }
}
