import {
    CreationOptional,
    DataTypes,
    InferAttributes,
    InferCreationAttributes,
    Model,
    Sequelize,
} from "sequelize";

export class GLCompany extends Model<
    InferAttributes<GLCompany>,
    InferCreationAttributes<GLCompany>
> {
    declare id: CreationOptional<number>;
    declare code: string;
    declare description: string;
    declare address1: string;
    declare address2: string | null;
    declare address3: string | null;
    declare createdAt: CreationOptional<Date>;
    declare updatedAt: CreationOptional<Date | null>;
    declare deletedAt: CreationOptional<Date | null>;

    static initModel(sequelize: Sequelize): typeof GLCompany {
        GLCompany.init(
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
                    primaryKey: true,
                    comment: "GL_COMPANY_CODE",
                },
                description: {
                    type: DataTypes.TEXT,
                    allowNull: false,
                    comment: "GL_COMPANY_DESC",
                },
                address1: {
                    type: DataTypes.TEXT,
                    allowNull: false,
                },
                address2: {
                    type: DataTypes.TEXT,
                    allowNull: true,
                },
                address3: {
                    type: DataTypes.TEXT,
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
                    defaultValue: null,
                },
                deletedAt: {
                    type: DataTypes.DATE,
                    allowNull: true,
                },
            },
            {
                sequelize,
                tableName: "gl_company",
                paranoid: true, // Enables soft deletes
                timestamps: true,
                underscored: true, // Matches snake_case in the database
            }
        );

        return GLCompany;
    }
}
