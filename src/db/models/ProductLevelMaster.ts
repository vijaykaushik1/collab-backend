import {
    CreationOptional,
    DataTypes,
    InferAttributes,
    InferCreationAttributes,
    Model,
    Sequelize,
} from 'sequelize';

export class ProductLevelMaster extends Model<
    InferAttributes<ProductLevelMaster>,
    InferCreationAttributes<ProductLevelMaster>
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
    declare createdAt: CreationOptional<Date>;
    declare updatedAt: CreationOptional<Date>;
    declare deletedAt: Date | null;

    static initModel(sequelize: Sequelize): typeof ProductLevelMaster {
        ProductLevelMaster.init(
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
                    primaryKey: true,
                    comment: 'PROD_LEVEL1_CODE',
                },
                description1: {
                    type: DataTypes.TEXT,
                    allowNull: false,
                    comment: 'PRODUCT_LEVEL1_DESC',
                },
                code2: {
                    type: DataTypes.CHAR(5),
                    allowNull: false,
                    primaryKey: true,
                    comment: 'PROD_LEVEL2_CODE',
                },
                description2: {
                    type: DataTypes.TEXT,
                    allowNull: false,
                    comment: 'PRODUCT_LEVEL2_DESC',
                },
                code3: {
                    type: DataTypes.CHAR(5),
                    allowNull: false,
                    primaryKey: true,
                    comment: 'PROD_LEVEL3_CODE',
                },
                description3: {
                    type: DataTypes.TEXT,
                    allowNull: false,
                    comment: 'PRODUCT_LEVEL3_DESC',
                },
                code4: {
                    type: DataTypes.CHAR(5),
                    allowNull: false,
                    primaryKey: true,
                    comment: 'PROD_LEVEL4_CODE',
                },
                description4: {
                    type: DataTypes.TEXT,
                    allowNull: false,
                    comment: 'PRODUCT_LEVEL4_DESC',
                },
                createdAt: {
                    type: DataTypes.DATE,
                    allowNull: false,
                    defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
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
                tableName: 'product_level_master',
                paranoid: true, // Enable soft deletes
            }
        );

        return ProductLevelMaster;
    }
}
