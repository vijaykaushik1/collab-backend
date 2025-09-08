const DataTypes = require("sequelize").DataTypes;

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // await queryInterface.sequelize.query(
    //   "SET GLOBAL sql_mode=(SELECT REPLACE(@@sql_mode,'ONLY_FULL_GROUP_BY',''));"
    // );
    await queryInterface.createTable("poh_schedules", {
      id: {
        type: Sequelize.INTEGER.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
        field: "id",
        unique: true,
      },
      poNumber: {
        type: DataTypes.STRING(20),
        field: "po_number",
      },
      // supplierId: {
      //   type: Sequelize.INTEGER.UNSIGNED,
      //   allowNull: true,
      //   references: {
      //     model: "supplier_masters",
      //     key: "id",
      //   },
      //   onUpdate: "CASCADE",
      //   onDelete: "SET NULL",
      //   field: "supplier_id",
      // },
      proDelDate: {
        type: DataTypes.DATEONLY,
        field: "pro_del_date",
      },
      newProDelDate: {
        type: DataTypes.DATEONLY,
        field: "new_pro_del_date",
        allowNull: true,
      },
      deliveryTo: {
        type: DataTypes.STRING(265),
        field: "delivery_to",
        allowNull: true,
      },
      remark: {
        type: DataTypes.JSON,
        field: "remark",
        allowNull: true,
      },
      schStatus: {
        type: DataTypes.STRING,
        field: "sch_status",
        defaultValue: "1",
        comment: "When partial delivery is done then status will be 1",
      },
      deliveryTaskStatus: {
        type: DataTypes.ENUM("pending", "approved", "rejected", "resubmitted"),
        field: "delivery_task_status",
        defaultValue: "pending",
        allowNull: false
      },
      noOfBoxes: {
        type: DataTypes.FLOAT,
        allowNull: true,
        field: "no_of_boxes",
      },
      cbm: {
        type: DataTypes.FLOAT,
        allowNull: true,
        field: "cbm",
      },
      truckType: {
        type: DataTypes.STRING(100),
        allowNull: true,
        field: "truck_type",
      },
      numberOfTrucks: {
        type: DataTypes.FLOAT,
        allowNull: true,
        field: "number_of_trucks",
      },
      deliveryTaskUpdatedBy: {
        type: Sequelize.INTEGER.UNSIGNED, // Change to integer type
        allowNull: true,
        references: {
          model: "users",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
        field: "delivery_task_updated_by",
      },
      resubmittedCounts: {
        type: DataTypes.INTEGER,
        field: "resubmitted_counts",
        defaultValue: 0,
        allowNull: false,
        comment: "It is for store"
      },
      createdBy: {
        type: Sequelize.INTEGER.UNSIGNED, // Change to integer type
        allowNull: true,
        references: {
          model: "users",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
        field: "created_by",
      },
      canReschedule: {
        type: DataTypes.BOOLEAN,
        field: "can_reschedule",
        defaultValue: true,
        allowNull: false,
      },
      noOfTimesApproved: {
        type: DataTypes.INTEGER,
        field: "no_of_times_approved",
        defaultValue: 0,
        allowNull: false,
      },
      updatedBy: {
        type: Sequelize.INTEGER.UNSIGNED, // Change to integer type
        allowNull: true,
        references: {
          model: "users",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
        field: "updated_by",
      },
      createdAt: {
        type: DataTypes.DATE,
        field: "created_at",
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updatedAt: {
        type: DataTypes.DATE,
        field: "updated_at",
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP"),
      },
    });

  },
  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable("poh_schedules");
  },
};
