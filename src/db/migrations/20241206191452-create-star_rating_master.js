'use strict';
const DataTypes = require("sequelize").DataTypes;
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const transaction = await queryInterface.sequelize.transaction();
    try {
      await queryInterface.createTable('star_rating_master', {
        id: {
          type: DataTypes.INTEGER.UNSIGNED,
          primaryKey: true,
          autoIncrement: true,
          allowNull: false,
          field: "id",
        },
        rating: {
          type: DataTypes.INTEGER,
          allowNull: false,
          field: 'rating'
        },
        description: {
          type: DataTypes.TEXT(),
          allowNull: false,
          field: 'description'
        },
        createdAt: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
          field: 'created_at'
        },
        updatedAt: {
          type: DataTypes.DATE,
          allowNull: true,
          defaultValue: Sequelize.literal("CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP"),
          field: 'updated_at'
        },
        deletedAt: {
          type: DataTypes.DATE,
          allowNull: true,
          field: 'deleted_at'
        }
      }, { transaction });

      await queryInterface.bulkInsert('star_rating_master', [
        {
          rating: 1,
          description: "We’re sorry to hear about your experience. Your feedback is incredibly valuable, and we’d love the opportunity to make things right. Could you share more details about what went wrong so we can improve?",
        },
        {
          rating: 2,
          description: "Thank you for your feedback. We understand that your experience didn’t meet expectations. Please let us know what we can do to serve you better.",
        },
        {
          rating: 3,
          description: "We appreciate your honest feedback. We’re always striving to improve and would love to know what could have made your experience better.",
        },
        {
          rating: 4,
          description: "Thank you for your feedback! We’re glad you had a positive experience. If there’s anything we could improve to earn that fifth star, please let us know!",
        },
        {
          rating: 5,
          description: "Thank you so much for your kind words and support! We’re thrilled you had a great experience. If there’s anything else we can do for you, don’t hesitate to reach out!",
        }
      ], { transaction });

      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('star_rating_master');
  }
};
