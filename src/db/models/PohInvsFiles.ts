import {
    CreationOptional,
    DataTypes,
    InferAttributes,
    InferCreationAttributes,
    Model,
    Sequelize,
} from 'sequelize';

export class PohInvsFiles extends Model<
    InferAttributes<PohInvsFiles>,
    InferCreationAttributes<PohInvsFiles>
> {
    [x: string]: any;

    declare id: CreationOptional<number>;
    declare pohInvsId: CreationOptional<number>;
    declare storeCode: string;
    declare supplierCode: string;
    declare createdAt: CreationOptional<Date>;
    declare updatedAt: CreationOptional<Date>;

    static initModel(sequelize: Sequelize): typeof PohInvsFiles {
        PohInvsFiles.init(
            {
                id: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    autoIncrement: true,
                    allowNull: false,
                    primaryKey: true,
                },
                pohInvsId: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    allowNull: true,

                },
                invoiceDocument: {
                    type: DataTypes.STRING,
                    defaultValue: '',
                },
                uniqueDocumentName: {
                    type: DataTypes.STRING,
                    allowNull: true,
                    defaultValue: '',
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
                tableName: 'poh_invs_files'
            }
        );

        return PohInvsFiles;
    }
}