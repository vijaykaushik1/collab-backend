const { exec } = require("child_process");


const commands = [
    `npx sequelize-cli db:drop --url 'mysql://root:Google@2019@localhost:3306/octa2014'`,
    `npx sequelize-cli db:create --url 'mysql://root:Google@2019@localhost:3306/octa2014'`,
    `npx sequelize-cli db:migrate --url 'mysql://root:Google@2019@localhost:3306/octa2014'`,
    `mysql -u root -pGoogle@2019 octa2014 < src/db/data/data.sql`,
    `unzip -uo src/db/data/data.zip -d src/db/data/`,
    `echo 'unzip done'`,
    `mysql -u root -pGoogle@2019 octa2014 < src/db/data/data/files/0.1-discount_master.sql`,
    `mysql -u root -pGoogle@2019 octa2014 < src/db/data/data/files/0.2-gl-company.sql`,
    `mysql -u root -pGoogle@2019 octa2014 < src/db/data/data/files/0.3-geo-level-master.sql`,
    `mysql -u root -pGoogle@2019 octa2014 < src/db/data/data/files/0.4-brand-master.sql`,
    `mysql -u root -pGoogle@2019 octa2014 < src/db/data/data/files/0.5-supplier-master.sql`,
    `mysql -u root -pGoogle@2019 octa2014 < src/db/data/data/files/0.6-buyer.sql`,
    `mysql -u root -pGoogle@2019 octa2014 < src/db/data/data/files/0.7-store-master.sql`,
    `mysql -u root -pGoogle@2019 octa2014 < src/db/data/data/files/1.1-product-level-master.sql`,
    `mysql -u root -pGoogle@2019 octa2014 < src/db/data/data/files/1.2-product_masters.sql`,
    `echo 'product master done'`,
    // `mysql -u root -pGoogle@2019 octa2014 < src/db/data/data/files/2-category_vendor_mapping.sql`,
    `mysql -u root -pGoogle@2019 octa2014 < src/db/data/data/files/3-po_header.sql`,
    `mysql -u root -pGoogle@2019 octa2014 < src/db/data/data/files/4-po-lines.sql`,
    `mysql -u root -pGoogle@2019 octa2014 < src/db/data/data/files/5-product-attr-mapping.sql`,
    `mysql -u root -pGoogle@2019 octa2014 < src/db/data/data/files/6-product-vendor-cost-dim.sql`,
    `mysql -u root -pGoogle@2019 octa2014 < src/db/data/data/files/7-product-upc-dim.sql`,
    `mysql -u root -pGoogle@2019 octa2014 < src/db/data/data/files/8-po-allowances.sql`,
    `mysql -u root -pGoogle@2019 octa2014 < src/db/data/data/files/9-product-set-attr-dim.sql`,
    `mysql -u root -pGoogle@2019 octa2014 < src/db/data/data/files/10-rtv_headers.sql`,
    `mysql -u root -pGoogle@2019 octa2014 < src/db/data/data/files/11-rtv_lines.sql`,
    `mysql -u root -pGoogle@2019 octa2014 < src/db/data/data/files/12-vendor_bills_payments.sql`,
    `mysql -u root -pGoogle@2019 octa2014 < src/db/data/data/files/13-pol_grn.sql`,
    `mysql -u root -pGoogle@2019 octa2014 < src/db/data/data/files/14-product_vendor_allowance.sql`,
    `mysql -u root -pGoogle@2019 octa2014 < src/db/data/data/files/15-po_tracking.sql`,
    `mysql -u root -pGoogle@2019 octa2014 < src/db/data/data/files/16-poh_grn.sql`,
    `mysql -u root -pGoogle@2019 octa2014 < src/db/data/data/files/17-vendor_allowances.sql`,
    `mysql -u root -pGoogle@2019 octa2014 < src/db/data/data/files/18-bill_credit_notes.sql`,
    `mysql -u root -pGoogle@2019 octa2014 < src/db/data/data/files/19-bill_credit_applications.sql`,
    `mysql -u root -pGoogle@2019 octa2014 < src/db/data/data/files/20-ewt_logs.sql`,
    `mysql -u root -pGoogle@2019 octa2014 < src/db/data/data/files/21-vendor_product_discount.sql`,
];

function runCommandsSequentially(commands) {
    if (commands.length === 0) {
        console.log("All commands have been executed.");
        return;
    }

    const command = commands.shift();
    console.log(`Running command: ${command}`);

    exec(command, (error, stdout, stderr) => {
        if (error) {
            console.error(`Error executing command: ${command}\n`, error);
            return;
        }
        console.log(`Output: ${stdout}`);
        console.error(`Errors: ${stderr}`);

        runCommandsSequentially(commands);
    });
}

runCommandsSequentially(commands);