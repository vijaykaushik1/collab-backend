import moment from "moment";
export const getRtvTemplate = (data: any) => {
    const { billCreditApplied, billCreditNote, billReferences, supplier, store, items } = data;
    let merchandiseInventory = 0, vat = 0, wtax = 0, netAmount = 0;
    if (items) {
        items.forEach((item: any) => {
            merchandiseInventory += item.vatExAmount || 0;
            vat += item.vat || 0;
            wtax += item.wtax || 0;
            netAmount += item.netAmount || 0;
        });
    }
    let BillRefSum = 0;
    billReferences.map((reference: any) => {
        BillRefSum += reference?.amountDeducted || 0
    });

    let AmountRemaining = merchandiseInventory + vat - wtax;

    AmountRemaining += BillRefSum;

    // ${(merchandiseInventory + vat).toFixed(2)}

    return `<!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="utf-8">
                <meta http-equiv="X-UA-Compatible" content="IE=edge">
                <meta name="viewport" content="width=device-width, initial-scale=1">
                <title>OCTA - EMAIL TEMPLATE PAGE</title>
            </head>

            <body style="margin: 0; padding: 0; position: relative; ">
                <style>
                    html {
                        text-rendering: optimizeLegibility !important;
                        -webkit-font-smoothing: antialiased !important;
                        font-family: Helvetica, Arial, sans-serif;
                    }
                </style>
                <section style="padding: 24px;min-height: 100vh;display: block;background: #f2f3f7;">
                    <div
                        style=" margin: 0 auto; padding: 24px; position: relative; width: 900px; min-height: 100vh; background: #FFF; border: 1px solid #e9e9e9;">
                        <table style="border: none;width: 100%;">
                            <tr>
                                <td width="20%"><img src="${process.env.LOGO}" alt="" style="width: 148px;" /></td>
                                <td width="80%">
                                    <h5 style="margin: 0 0 8px 0;font-size: 16px;color: #282a3a;">${billCreditNote?.subsidiary || ''}</h5>
                                    <h2 style="margin: 0;font-size: 17px;color: #282a3a;">${billCreditNote?.subsidiaryAddress || ''}</h2>
                                </td>
                            </tr>
                        </table>
                        <hr>
                        <table style="margin: 10px 0 0 0; border: none;width: 100%;">
                            <tr>
                                <td width="100%" colspan="2">
                                    <h5 style="margin: 0 0 8px 0;font-size: 16px;color: #282a3a;">DEBIT MEMO</h5>
                                </td>
                            </tr>
                            <tr>
                                <td style="width: 50%;">
                                    <table style="border: none;width: 100%;">
                                        <tr>
                                            <td
                                                style="border: none;padding: 4px 6px;background: #f1f2f9;height: 26px;font-size: 14px;width: 30%;">
                                                Date</td>
                                            <td
                                                style="border: none; padding: 4px 6px; background: #f1f2f9; height: 26px; font-size: 14px;">${billCreditApplied?.dateApplied ? moment(billCreditApplied?.dateApplied).format('YYYY-MM-DD') : ''}</td>
                                        </tr>
                                        <tr>
                                            <td
                                                style="border: none;padding: 4px 6px;background: #f1f2f9;height: 26px;font-size: 14px;width: 30%;">
                                                Vendor</td>
                                            <td
                                                style="border: none; padding: 4px 6px; background: #f1f2f9; height: 26px; font-size: 14px;">${supplier?.supplierCode || ''} ${supplier?.supplierCompanyName || ''}</td>
                                        </tr>
                                        <tr>
                                            <td
                                                style="border: none;padding: 4px 6px;background: #f1f2f9;height: 26px;font-size: 14px;width: 30%;">
                                                Principal</td>
                                            <td
                                                style="border: none; padding: 4px 6px; background: #f1f2f9; height: 26px; font-size: 14px;">
                                            </td>
                                        </tr>
                                        <tr>
                                            <td
                                                style="border: none;padding: 4px 6px;background: #f1f2f9;height: 26px;font-size: 14px;width: 30%;">
                                                Department</td>
                                            <td
                                                style="border: none; padding: 4px 6px; background: #f1f2f9; height: 26px; font-size: 14px;">${billCreditNote?.department || ''}</td>
                                        </tr>
                                    </table>
                                </td>
                                <td style="width: 50%;">
                                    <table style="border: none;width: 100%;">
                                        <tr>
                                            <td
                                                style="border: none;padding: 4px 6px;background: #f1f2f9;height: 26px;font-size: 14px;width: 30%;">
                                                Debit Memo No.</td>
                                            <td
                                                style="border: none; padding: 4px 6px; background: #f1f2f9; height: 26px; font-size: 14px;">${billCreditApplied?.debitMemoNo || ''}</td>
                                        </tr>
                                        <tr>
                                            <td
                                                style="border: none;padding: 4px 6px;background: #f1f2f9;height: 26px;font-size: 14px;width: 30%;">
                                                Deduction Type</td>
                                            <td
                                                style="border: none; padding: 4px 6px; background: #f1f2f9; height: 26px; font-size: 14px;">${billCreditApplied?.deductionType || ''}</td>
                                        </tr>
                                        <tr>
                                            <td
                                                style="border: none;padding: 4px 6px;background: #f1f2f9;height: 26px;font-size: 14px;width: 30%;">
                                                Location</td>
                                            <td
                                                style="border: none; padding: 4px 6px; background: #f1f2f9; height: 26px; font-size: 14px;">${store?.storeCode || ''} ${store?.storeDescription || ''}</td>
                                        </tr>
                                        <tr>
                                            <td
                                                style="border: none;padding: 4px 6px;background: #f1f2f9;height: 26px;font-size: 14px;width: 30%;">
                                            </td>
                                            <td
                                                style="border: none; padding: 4px 6px; background: #f1f2f9; height: 26px; font-size: 14px;">
                                            </td>
                                        </tr>
                                    </table>
                                </td>
                            </tr>
                        </table>
                        <table style="margin: 20px 0 0 0;border: none;width: 100%;border-collapse: collapse;">
                            <tr>
                                <td style="padding: 4px 8px; height: 26px; font-size: 14px; border: 1px solid #0000004d; background: #29335c; color: #FFF;">Merchandise Inventory</td>
                                <td style="padding: 4px 8px; height: 26px; font-size: 14px; border: 1px solid #0000004d; background: #29335c; color: #FFF;">VAT</td>
                                <td style="padding: 4px 8px; height: 26px; font-size: 14px; border: 1px solid #0000004d; background: #29335c; color: #FFF;">EWT</td>
                                <td style="padding: 4px 8px; height: 26px; font-size: 14px; border: 1px solid #0000004d; background: #29335c; color: #FFF;">Total Amount</td>
                                <td style="padding: 4px 8px; height: 26px; font-size: 14px; border: 1px solid #0000004d; background: #29335c; color: #FFF;">Amount To Be Deducted</td>
                                <td style="padding: 4px 8px; height: 26px; font-size: 14px; border: 1px solid #0000004d; background: #29335c; color: #FFF;">Amount Remaining</td>
                            </tr>
                            <tr>
                                <td style="padding: 4px 8px;height: 26px;font-size: 14px;border: 1px solid #0000004d;color: #282a3a;">${merchandiseInventory.toFixed(2)}</td>
                                <td style="padding: 4px 8px;height: 26px;font-size: 14px;border: 1px solid #0000004d;color: #282a3a;">${vat.toFixed(2)}</td>
                                <td style="padding: 4px 8px;height: 26px;font-size: 14px;border: 1px solid #0000004d;color: #282a3a;">${wtax.toFixed(2)}</td>
                                <td style="padding: 4px 8px;height: 26px;font-size: 14px;border: 1px solid #0000004d;color: #282a3a;">${netAmount.toFixed(2)}</td>
                                <td style="padding: 4px 8px;height: 26px;font-size: 14px;border: 1px solid #0000004d;color: #282a3a;">${netAmount.toFixed(2)}</td>                                
                                <td style="padding: 4px 8px;height: 26px;font-size: 14px;border: 1px solid #0000004d;color: #282a3a;">${(netAmount+BillRefSum).toFixed(2)}</td>
                            </tr>
                        </table>

                        <table style="margin: 20px 0 0 0;border: none;width: 100%;border-collapse: collapse;">
                        <tr>
                            <td width="100%" colspan="5"><h5 style="margin: 0 0 8px 0;font-size: 16px;color: #282a3a;">Application History</h5></td>
                        </tr>
                        <tr>
                            <td style="padding: 4px 8px; height: 26px; font-size: 14px; border: 1px solid #0000004d; background: #29335c; color: #FFF;">Bill Due Date</td>
                            <td style="padding: 4px 8px; height: 26px; font-size: 14px; border: 1px solid #0000004d; background: #29335c; color: #FFF;">Bill Refference No.</td>
                            <td style="padding: 4px 8px; height: 26px; font-size: 14px; border: 1px solid #0000004d; background: #29335c; color: #FFF;">Amount Deducted</td>
                        </tr>

                        ${billReferences.map((reference: any) => `
                        <tr>
                            <td style="padding: 4px 8px;height: 26px;font-size: 14px;border: 1px solid #0000004d;color: #282a3a;">${reference?.billDueDate || ''}</td>
                            <td style="padding: 4px 8px;height: 26px;font-size: 14px;border: 1px solid #0000004d;color: #282a3a;">${reference?.billReferenceNo || ''}</td>
                            <td style="padding: 4px 8px;height: 26px;font-size: 14px;border: 1px solid #0000004d;color: #282a3a;">${(reference?.amountDeducted || 0).toFixed(2)}</td>
                        </tr>`).join('')}

                        <tr>
                            <td style="padding: 4px 8px;height: 26px;font-size: 14px;border: 1px solid #0000004d;color: #282a3a;" colspan="2"><strong>Amount Deducted :</strong></td>
                            <td style="padding: 4px 8px;height: 26px;font-size: 14px;border: 1px solid #0000004d;color: #282a3a;" colspan="1">${BillRefSum.toFixed(2)}</td>
                        </tr>
                    </table>

                        <table style="margin: 20px 0 0 0;border: none;width: 100%;border-collapse: collapse;">
                         <tr>
                            <td width="100%" colspan="5"><h5 style="margin: 0 0 8px 0;font-size: 16px;color: #282a3a;">SKU Details</h5></td>
                        </tr>
                            <tr>
                                <td
                                    style="padding: 4px 8px; height: 26px; font-size: 14px; border: 1px solid #0000004d; background: #29335c; color: #FFF;">
                                    Item</td>
                                <td
                                    style="padding: 4px 8px;height: 26px;font-size: 14px;border: 1px solid #0000004d;background: #29335c;color: #FFF;width: 120px;">
                                    Description</td>
                                <td
                                    style="padding: 4px 8px; height: 26px; font-size: 14px; border: 1px solid #0000004d; background: #29335c; color: #FFF;">
                                    Qty.</td>
                                <td
                                    style="padding: 4px 8px; height: 26px; font-size: 14px; border: 1px solid #0000004d; background: #29335c; color: #FFF;">
                                    Units</td>
                                <td
                                    style="padding: 4px 8px; height: 26px; font-size: 14px; border: 1px solid #0000004d; background: #29335c; color: #FFF;">
                                    Rate</td>
                                <td
                                    style="padding: 4px 8px; height: 26px; font-size: 14px; border: 1px solid #0000004d; background: #29335c; color: #FFF;">
                                    Amount (VAT-EX)</td>
                                <td
                                    style="padding: 4px 8px; height: 26px; font-size: 14px; border: 1px solid #0000004d; background: #29335c; color: #FFF;">
                                    VAT</td>
                                <td
                                    style="padding: 4px 8px; height: 26px; font-size: 14px; border: 1px solid #0000004d; background: #29335c; color: #FFF;">
                                    W/Tax</td>
                                <td
                                    style="padding: 4px 8px; height: 26px; font-size: 14px; border: 1px solid #0000004d; background: #29335c; color: #FFF;">
                                    Net Amount</td>
                            </tr>
                            ${items?.map((item: any) => `
                                <tr>
                                    <td style="padding: 4px 8px;height: 26px;font-size: 14px;border: 1px solid #0000004d;color: #282a3a;">${item.item}</td>
                                    <td style="padding: 4px 8px;height: 26px;font-size: 14px;border: 1px solid #0000004d;color: #282a3a;">${item.description}</td>
                                    <td style="padding: 4px 8px;height: 26px;font-size: 14px;border: 1px solid #0000004d;color: #282a3a;">${item.quantity}</td>
                                    <td style="padding: 4px 8px;height: 26px;font-size: 14px;border: 1px solid #0000004d;color: #282a3a;">${item.units}</td>
                                    <td style="padding: 4px 8px;height: 26px;font-size: 14px;border: 1px solid #0000004d;color: #282a3a;">${(item.rate || 0).toFixed(2)}</td>
                                    <td style="padding: 4px 8px;height: 26px;font-size: 14px;border: 1px solid #0000004d;color: #282a3a;">${(item.vatExAmount || 0).toFixed(2)}</td>
                                    <td style="padding: 4px 8px;height: 26px;font-size: 14px;border: 1px solid #0000004d;color: #282a3a;">${(item.vat || 0).toFixed(2)}</td>
                                    <td style="padding: 4px 8px;height: 26px;font-size: 14px;border: 1px solid #0000004d;color: #282a3a;">${(item.wtax || 0).toFixed(2)}</td>
                                    <td style="padding: 4px 8px;height: 26px;font-size: 14px;border: 1px solid #0000004d;color: #282a3a;">${(item.netAmount || 0).toFixed(2)}</td>
                                </tr>
                            `).join('')}
                        </table>
                    </div>
                </section>
            </body>
            </html>`;
}