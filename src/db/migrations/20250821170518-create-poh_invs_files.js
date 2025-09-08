'use strict';
const DataTypes = require("sequelize").DataTypes;
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const transaction = await queryInterface.sequelize.transaction();
    try {
      await queryInterface.createTable('poh_invs_files', {
        id: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
        },
        pohInvsId: {
          type: DataTypes.INTEGER.UNSIGNED,
          allowNull: true,
          references: {
            key: "id",
            model: "poh_invs",
          },
          onUpdate: "CASCADE",
          onDelete: "SET NULL",
          field: "poh_invs_id",
        },
        invoiceDocument: {
          type: DataTypes.STRING,
          field: "invoice_document",
        },
        uniqueDocumentName: {
          type: DataTypes.STRING,
          field: "unique_document_name",
          allowNull: true,
          defaultValue: '',
        },
        createdAt: {
          type: Sequelize.DATE,
          field: 'created_at',
          allowNull: false,
          defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
        },
        updatedAt: {
          type: Sequelize.DATE,
          field: 'updated_at',
          allowNull: true,
          defaultValue: Sequelize.literal("CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP"),
        }
      }, { transaction });

      await queryInterface.addIndex('poh_invs_files', ['poh_invs_id'], {
        name: 'idx_poh_invs_files_poh_invs_id',
        transaction
      });

      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('poh_invs_files');
  }
};
