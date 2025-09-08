'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {

    await queryInterface.addIndex("user_buyers", {
      fields: ["userId", "buyer_code"],
      name: "idx_user_buyers",
    });

    await queryInterface.addIndex("user_departments", {
      fields: ["userId", "department_code"],
      name: "idx_user_departments",
    });

    await queryInterface.addIndex("user_stores", {
      fields: ["userId", "store_code"],
      name: "idx_user_stores",
    });

    await queryInterface.addIndex("user_supplier", {
      fields: ["userId", "supplier_code"],
      name: "idx_user_supplier",
    });

    await queryInterface.addConstraint('brand_masters', {
      fields: ['code'],
      type: 'unique',
      name: 'unique_code_constraint'
    });

    await queryInterface.addConstraint("geo_level_master", {
      fields: ["code1", "code2", "code3", "code4", "code5"],
      type: "unique",
      name: "unique_geo_levels"
    });

    // Unique Constraint (automatically creates an index)
    await queryInterface.addConstraint("po_lines", {
      fields: ["po_number", "product_code"],
      type: "unique",
      name: "unique_po_line",
    });

    // Index on po_number
    await queryInterface.addIndex("po_lines", {
      fields: ["po_number"],
      name: "idx_po_lines_po_number",
    });

    // Index for aggregations
    await queryInterface.addIndex("po_lines", {
      fields: ["po_number", "po_total_qty", "po_tot_val_at_cp"],
      name: "idx_po_lines_qty_value",
    });
    await queryInterface.addConstraint("supplier_masters", {
      fields: ["supplier_code"],
      type: "unique",
      name: "unique_supplier_masters"
    });
    await queryInterface.addIndex("store_masters", {
      fields: ["store_code"],
      name: "idx_store_code_master"
    });

    await queryInterface.addIndex("store_masters", {
      fields: ["store_description"],
      name: "idx_store_description_master"
    });

    await queryInterface.addConstraint("product_level_master", {
      fields: ["code1", "code2", "code3", "code4"],
      type: "unique",
      name: "unique_product_levels"
    });

    await queryInterface.addConstraint("pol_grn", {
      fields: ["vo_trans_no", "product_code"],
      type: "unique",
      name: "unique_pol_grn"
    });

    await queryInterface.addIndex("pol_grn", {
      fields: ["vo_trans_no"],
      name: "idx_pol_grn_vo_trans_no"
    });

    await queryInterface.addIndex("pol_grn", {
      fields: ["po_trans_no"],
      name: "idx_pol_grn_po_trans_no"
    });

    await queryInterface.addIndex("pol_grn", {
      fields: ["po_trans_no", "product_code"],
      name: "idx_pol_grn_po_num_product_code"
    });


    await queryInterface.addIndex("pol_grn", {
      fields: ["supplier_code"],
      name: "idx_pol_grn_supplier_code"
    });

    await queryInterface.addIndex("pol_grn", {
      fields: ["store_code"],
      name: "idx_pol_grn_store_code"
    });

    await queryInterface.addIndex("pol_grn", {
      fields: ["po_date"],
      name: "idx_pol_grn_po_date"
    });

    await queryInterface.addIndex("pol_grn", {
      fields: ["vo_trans_date"],
      name: "idx_pol_grn_vo_trans_date"
    });

    await queryInterface.addIndex("store_masters", {
      fields: ["store_code"],
      name: "idx_store_masters_store_code"
    });

    await queryInterface.addIndex("supplier_masters", {
      fields: ["supplier_code"],
      name: "idx_supplier_masters_supplier_code"
    });

    await queryInterface.addIndex("pol_grn", {
      fields: ["vo_trans_date"],
      name: "idx_plg_vo_trans_date"
    });
    await queryInterface.addConstraint("rtv_lines", {
      fields: ["rtv_number", "product_code"],
      type: "unique",
      name: "unique_rtv_lines"
    });

    await queryInterface.addIndex("doc_files", ["folder_id", "deleted_at"], {
      name: "idx_doc_files_folder_id",
    });

    await queryInterface.addIndex("doc_file_permissions", ["file_id", "user_id", "deleted_at"], {
      name: "idx_doc_permissions",
    });
    await queryInterface.sequelize.query(`
      CREATE UNIQUE INDEX unique_permission_user 
      ON doc_file_permission_users (doc_file_permission_id, user_id, deleted_at);
    `);

    await queryInterface.addIndex("doc_file_permission_users", ["user_id", "deleted_at"], {
      name: "idx_doc_file_permission_users",
    });

    await queryInterface.addIndex("doc_folder_permissions", ["folder_id", "user_id", "deleted_at"], {
      name: "idx_doc_permissions",
    });

    await queryInterface.sequelize.query(`
      CREATE UNIQUE INDEX unique_permission_user 
      ON doc_folder_permission_users (doc_folder_permission_id, user_id, deleted_at);
    `);

    await queryInterface.addIndex("doc_folder_permission_users", ["user_id", "deleted_at"], {
      name: "idx_doc_folder_permission_users",
    });
    await queryInterface.sequelize.query(`
      CREATE UNIQUE INDEX unique_file_read_status 
      ON file_read_status (file_id, user_id, deleted_at);
    `);

    await queryInterface.addIndex("file_read_status", ["file_id", "user_id", "deleted_at"], {
      name: "idx_file_read_status",
    });
    await queryInterface.addConstraint("buyer", {
      fields: ["code"],
      type: "unique",
      name: "unique_buyer"
    });
    await queryInterface.addConstraint("discount_master", {
      fields: ["code"],
      type: "unique",
      name: "unique_discount_master"
    });
    await queryInterface.addConstraint("product_attr_master", {
      fields: ["code"],
      type: "unique",
      name: "unique_product_attr_master"
    });
    await queryInterface.addConstraint("product_attr_mapping", {
      fields: ["product_code", "product_attr_id"],
      type: "unique",
      name: "unique_product_attr_mapping"
    });
    await queryInterface.addConstraint("gl_company", {
      fields: ["code"],
      type: "unique",
      name: "unique_gl_company"
    });

    await queryInterface.addIndex("supplier_mapping", {
      fields: ["supplier_code", "primary_supplier_code"],
      name: "idx_supplier_mapping"
    });

    await queryInterface.addIndex('interface_logs', {
      fields: ['file_name', 's3_po_path'],
      name: 'idx_interface_logs_file_s3'
    });

    await queryInterface.addIndex("email_status", {
      fields: ["po_number", "deleted_at"],
      name: "idx_email_status"
    });

  },

  async down(queryInterface, Sequelize) {

  }
};
