'use strict';
const DataTypes = require("sequelize").DataTypes;
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('asn_delivery', {
      id: {
        type: Sequelize.INTEGER.UNSIGNED,
        field: 'id',
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      vehicleNumber: {
        type: DataTypes.STRING(20),
        field: "vehicle_number",
      },
      contactPersonName: {
        type: DataTypes.STRING(300),
        field: "contact_person_name",
      },
      contactNumber: {
        type: DataTypes.STRING(50),
        field: "contact_number",
      },
      backupNumber: {
        type: DataTypes.STRING(50),
        field: "backup_number",
      },
      // asnStatus: {
      //   type: Sequelize.ENUM('pending', 'approved', 'rejected', 'resubmitted'),
      //   field: 'asn_status',
      //   defaultValue: 'pending',
      //   allowNull: false
      // },
      deliveryType: {
        type: Sequelize.STRING(20),
        field: 'delivery_type',
      },
      deliveryVehicleNumber: {
        type: Sequelize.STRING(20),
        field: 'delivery_vehicle_number',
      },
      deliveryCarrierType: {
        type: Sequelize.STRING(20),
        field: 'delivery_carrier_type',
      },
      deliveryCarrierNumber: {
        type: Sequelize.STRING(20),
        field: 'delivery_carrier_number',
      },
      deliveryCarrierDocRefNo: {
        type: Sequelize.STRING(50),
        field: 'delivery_carrier_doc_ref_no',
      },
      asnDate: {
        type: DataTypes.DATE,
        field: "asn_date",
      },
      // asnTaskStatus: {
      //   type: DataTypes.ENUM("pending", "approved", "rejected", "resubmitted"),
      //   field: "asn_task_status",
      //   defaultValue: "pending",
      //   allowNull: false
      // },
      shipCarrierType: {
        type: DataTypes.STRING(20),
        field: "ship_carrier_type",
      },
      carrierNumber: {
        type: DataTypes.STRING(20),
        field: "carrier_number",
      },
      carrierDocRefNo: {
        type: DataTypes.STRING(50),
        field: "carrier_doc_ref_no",
      },
      noOfCartons: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: true,
        field: "no_of_cartons",
      },
      cbm: {
        type: DataTypes.FLOAT,
        allowNull: true,
        field: "cbm",
      },
      remarks: {
        type: DataTypes.TEXT(),
        field: "remarks",
      },
      schDispatchDate: {
        type: DataTypes.DATE,
        field: "sch_dispatch_date",
      },
      expDeliveryDate: {
        type: DataTypes.DATE,
        field: "exp_delivery_date",
      },
      createdBy: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
        field: 'created_by',
      },
      updatedBy: {
        type: Sequelize.INTEGER.UNSIGNED,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
        field: 'updated_by',
      },
      createdAt: {
        type: Sequelize.DATE,
        field: 'created_at',
      },
      updatedAt: {
        type: Sequelize.DATE,
        field: 'updated_at',
      },
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('asn_delivery');
  }
};
