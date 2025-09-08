'use strict';
import {
    CreationOptional,
    DataTypes,
    InferCreationAttributes,
    InferAttributes,
    Model,
    Sequelize,
} from "sequelize";

export class AsnDelivery extends Model<
    InferAttributes<AsnDelivery>,
    InferCreationAttributes<AsnDelivery>
> {
    declare id: CreationOptional<number>;
    declare vehicleNumber: CreationOptional<string>;
    declare contactPersonName: CreationOptional<string>;
    declare contactNumber: CreationOptional<string>;
    declare backupNumber: CreationOptional<string>;
    // declare asnStatus: CreationOptional<'pending' | 'approved' | 'rejected' | 'resubmitted'>;
    declare deliveryType: CreationOptional<string>;
    declare deliveryVehicleNumber: CreationOptional<string>;
    declare deliveryCarrierType: CreationOptional<string>;
    declare deliveryCarrierNumber: CreationOptional<string>;
    declare deliveryCarrierDocRefNo: CreationOptional<string>;
    declare asnDate: CreationOptional<Date>;
    // declare asnTaskStatus: CreationOptional<'pending' | 'approved' | 'rejected' | 'resubmitted'>;
    declare shipCarrierType: CreationOptional<string>;
    declare carrierNumber: CreationOptional<string>;
    declare carrierDocRefNo: CreationOptional<string>;
    declare noOfCartons: CreationOptional<number>;
    declare cbm: CreationOptional<number>;
    declare remarks: string | null;
    declare schDispatchDate: CreationOptional<Date>;
    declare expDeliveryDate: CreationOptional<Date>;
    declare createdBy: CreationOptional<number>;
    declare updatedBy: CreationOptional<number>;
    declare createdAt: CreationOptional<Date>;
    declare updatedAt: CreationOptional<Date>;

    static initModel(sequelize: Sequelize): typeof AsnDelivery {
        AsnDelivery.init(
            {
                id: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    autoIncrement: true,
                    allowNull: false,
                    primaryKey: true,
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
                //     type: DataTypes.ENUM('pending', 'approved', 'rejected', 'resubmitted'),
                //     field: 'asn_status',
                //     defaultValue: 'pending',
                //     allowNull: false
                // },
                deliveryType: {
                    type: DataTypes.STRING(20),
                    field: 'delivery_type',
                },
                deliveryVehicleNumber: {
                    type: DataTypes.STRING(20),
                    field: 'delivery_vehicle_number',
                },
                deliveryCarrierType: {
                    type: DataTypes.STRING(20),
                    field: 'delivery_carrier_type',
                },
                deliveryCarrierNumber: {
                    type: DataTypes.STRING(20),
                    field: 'delivery_carrier_number',
                },
                deliveryCarrierDocRefNo: {
                    type: DataTypes.STRING(50),
                    field: 'delivery_carrier_doc_ref_no',
                },
                asnDate: {
                    type: DataTypes.DATE,
                    field: "asn_date",
                },
                // asnTaskStatus: {
                //     type: DataTypes.ENUM("pending", "approved", "rejected", "resubmitted"),
                //     field: "asn_task_status",
                //     defaultValue: "pending",
                //     allowNull: false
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
                },
                cbm: {
                    type: DataTypes.FLOAT,
                    allowNull: true,
                },
                remarks: {
                    type: DataTypes.TEXT(),
                },
                schDispatchDate: {
                    type: DataTypes.DATE,
                },
                expDeliveryDate: {
                    type: DataTypes.DATE,
                },
                createdBy: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    allowNull: true,
                },
                updatedBy: {
                    type: DataTypes.INTEGER.UNSIGNED,
                    allowNull: true,
                },
                createdAt: {
                    type: DataTypes.DATE,
                },
                updatedAt: {
                    type: DataTypes.DATE,
                },
            },
            {
                sequelize,
                modelName: 'AsnDelivery',
                tableName: 'asn_delivery',
                timestamps: true,
                underscored: true,
            }
        );

        return AsnDelivery;
    }
}
