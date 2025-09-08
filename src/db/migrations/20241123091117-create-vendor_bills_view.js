module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Create subquery views
    await queryInterface.sequelize.query(`
      CREATE VIEW total_deduction_view AS
      SELECT 
        check_no, store_code, supplier_code,
        SUM(deduction) AS total_deduction
      FROM 
        vendor_bills_payments
      GROUP BY 
        check_no, store_code, supplier_code;
    `);

    await queryInterface.sequelize.query(`
      CREATE VIEW total_deduction_count_view AS
      SELECT 
        check_no, store_code, supplier_code,
        COUNT(id) AS total_deduction_count
      FROM 
        vendor_bills_payments
      WHERE 
        bill_credit_type IS NOT NULL AND bill_credit_type != ''
      GROUP BY 
        check_no, store_code, supplier_code;
    `);

    await queryInterface.sequelize.query(`
      CREATE VIEW paid_for_count_view AS
      SELECT 
        check_no, store_code, supplier_code, po_number
      FROM 
        vendor_bills_payments
      WHERE 
        po_number IS NOT NULL AND po_number != ''
      GROUP BY 
        check_no, store_code, supplier_code, po_number;
    `);

    await queryInterface.sequelize.query(`
      CREATE VIEW total_deduction_withholding_tax_view AS
      SELECT 
        check_no, store_code, supplier_code,
        SUM(deduction_withholding_tax) AS total_deduction_withholding_tax
      FROM 
        vendor_bills_payments
      WHERE 
        bill_credit_type IS NOT NULL AND bill_credit_type != ''
      GROUP BY 
        check_no, store_code, supplier_code;
    `);

  },

  down: async (queryInterface, Sequelize) => {
    // Drop subquery views
    await queryInterface.sequelize.query(`DROP VIEW IF EXISTS total_deduction_view;`);
    await queryInterface.sequelize.query(`DROP VIEW IF EXISTS total_deduction_count_view;`);
    await queryInterface.sequelize.query(`DROP VIEW IF EXISTS paid_for_count_view;`);
    await queryInterface.sequelize.query(`DROP VIEW IF EXISTS total_deduction_withholding_tax_view;`);
  }
};
