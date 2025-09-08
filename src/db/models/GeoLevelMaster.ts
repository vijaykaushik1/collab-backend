import {
    CreationOptional,
    DataTypes,
    InferCreationAttributes,
    InferAttributes,
    Model,
    Sequelize,
} from "sequelize";

export class GeoLevelMaster extends Model<
    InferAttributes<GeoLevelMaster>,
    InferCreationAttributes<GeoLevelMaster>
> {
    declare id: CreationOptional<number>;
    declare code1: string;
    declare description1: string;
    declare code2: string;
    declare description2: string;
    declare code3: string;
    declare description3: string;
    declare code4: string;
    declare description4: string;
    declare code5: string;
    declare description5: string;
    declare createdAt: CreationOptional<Date>;
    declare updatedAt: CreationOptional<Date>;
    declare deletedAt: CreationOptional<Date | null>;

    static initModel(sequelize: Sequelize): typeof GeoLevelMaster {
        GeoLevelMaster.init(
            {
                id: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    primaryKey: true,
                    autoIncrement: true,
                    allowNull: false,
                },
                code1: {
                    type: DataTypes.CHAR(5),
                    allowNull: false,
                    comment: "GEO_LEVEL1_CODE",
                },
                description1: {
                    type: DataTypes.TEXT,
                    allowNull: false,
                    comment: "GEO_LEVEL1_DESC",
                },
                code2: {
                    type: DataTypes.CHAR(5),
                    allowNull: false,
                    comment: "GEO_LEVEL2_CODE",
                },
                description2: {
                    type: DataTypes.TEXT,
                    allowNull: false,
                    comment: "GEO_LEVEL2_DESC",
                },
                code3: {
                    type: DataTypes.CHAR(5),
                    allowNull: false,
                    comment: "GEO_LEVEL3_DESC",
                },
                description3: {
                    type: DataTypes.TEXT,
                    allowNull: false,
                    comment: "GEO_LEVEL3_DESC",
                },
                code4: {
                    type: DataTypes.CHAR(5),
                    allowNull: false,
                    comment: "GEO_LEVEL4_CODE",
                },
                description4: {
                    type: DataTypes.TEXT,
                    allowNull: false,
                    comment: "GEO_LEVEL4_DESC",
                },
                code5: {
                    type: DataTypes.CHAR(5),
                    allowNull: false,
                    comment: "GEO_LEVEL5_CODE",
                },
                description5: {
                    type: DataTypes.TEXT,
                    allowNull: false,
                    comment: "GEO_LEVEL5_DESC",
                },
                createdAt: {
                    type: DataTypes.DATE,
                    allowNull: false,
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
                tableName: "geo_level_master",
                // timestamps: true,
                paranoid: true,
            }
        );

        return GeoLevelMaster;
    }
}
