import moment from "moment";
export const debitMemoPDF = (data: any) => {
    const { billCreditApplied, billCreditNote, billReferences, supplier, store } = data;
    let AmountRemaining = billCreditNote?.vatExAmount + billCreditNote?.vat + billCreditNote?.wtax;

    let BillRefSum = 0;
    billReferences.map((reference: any) => {
        BillRefSum += reference?.amountDeducted || 0
    });

    AmountRemaining = AmountRemaining + BillRefSum;
    return `<!DOCTYPE html>
    <html lang="en">
    <head>
    <meta charset="utf-8">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>OCTA - DEBIT MEMO</title>
    </head>
    <body style="margin: 0; padding: 0; position: relative; ">
    <style>
    html {
        text-rendering: optimizeLegibility !important;
        -webkit-font-smoothing: antialiased !important;
        font-family: Helvetica,Arial,sans-serif;
    }	
    </style>
    <section style="padding: 24px;min-height: 100vh;display: block;background: #f2f3f7;">
        <div style=" margin: 0 auto; padding: 24px; position: relative; width: 900px; min-height: 100vh; background: #FFF; border: 1px solid #e9e9e9;">
            <table style="border: none;width: 100%;">
                <tr>
                    <td width="20%"><img src="${process.env.LOGO}" alt="" style="width: 148px;" /></td>
                    <td width="80%"><h5 style="margin: 0 0 8px 0;font-size: 16px;color: #282a3a;">${billCreditNote?.subsidiary || ''}</h5>
                        <h2 style="margin: 0;font-size: 17px;color: #282a3a;">${billCreditNote?.subsidiaryAddress || ''}</h2></td>
                </tr>
            </table>
            <hr>
            <table style="margin: 10px 0 0 0; border: none;width: 100%;">
                <tr>
                    <td width="100%" colspan="2"><h5 style="margin: 0 0 8px 0;font-size: 16px;color: #282a3a;">DEBIT MEMO</h5></td>
                </tr>
                <tr>
                    <td style="width: 50%;">
                        <table style="border: none;width: 100%;">
                            <tr>
                                <td style="border: none;padding: 4px 6px;background: #f1f2f9;height: 26px;font-size: 14px;width: 30%;">Date</td>
                                <td style="border: none; padding: 4px 6px; background: #f1f2f9; height: 26px; font-size: 14px;">${billCreditApplied.dateApplied ? moment(billCreditApplied.dateApplied).format('YYYY-MM-DD') : ''}</td>
                            </tr>
                            <tr>
                                <td style="border: none;padding: 4px 6px;background: #f1f2f9;height: 26px;font-size: 14px;width: 30%;">Vendor</td>
                                <td style="border: none; padding: 4px 6px; background: #f1f2f9; height: 26px; font-size: 14px;">${supplier?.supplierCode || ''} ${supplier?.supplierCompanyName || ''}</td>
                            </tr>
                            <tr>
                                <td style="border: none;padding: 4px 6px;background: #f1f2f9;height: 26px;font-size: 14px;width: 30%;">Principal</td>
                                <td style="border: none; padding: 4px 6px; background: #f1f2f9; height: 26px; font-size: 14px;"></td>
                            </tr>
                            <tr>
                                <td style="border: none;padding: 4px 6px;background: #f1f2f9;height: 26px;font-size: 14px;width: 30%;">Department</td>
                                <td style="border: none; padding: 4px 6px; background: #f1f2f9; height: 26px; font-size: 14px;">${billCreditNote?.department || ''}</td>
                            </tr>
                            <tr>
                                <td style="border: none;padding: 4px 6px;background: #f1f2f9;height: 26px;font-size: 14px;width: 30%;">Sub-department</td>
                                <td style="border: none; padding: 4px 6px; background: #f1f2f9; height: 26px; font-size: 14px;">${billCreditNote?.subDepartment || ''}</td>
                            </tr>
                        </table>
                    </td>
                    <td style="width: 50%;">
                        <table style="border: none;width: 100%;">
                            <tr>
                                <td style="border: none;padding: 4px 6px;background: #f1f2f9;height: 26px;font-size: 14px;width: 30%;">Debit Memo No.</td>
                                <td style="border: none; padding: 4px 6px; background: #f1f2f9; height: 26px; font-size: 14px;">${billCreditApplied?.debitMemoNo || ''}</td>
                            </tr>
                            <tr>
                                <td style="border: none;padding: 4px 6px;background: #f1f2f9;height: 26px;font-size: 14px;width: 30%;">Deduction Type</td>
                                <td style="border: none; padding: 4px 6px; background: #f1f2f9; height: 26px; font-size: 14px;">${billCreditApplied?.deductionType || ''}</td>
                            </tr>
                            <tr>
                                <td style="border: none;padding: 4px 6px;background: #f1f2f9;height: 26px;font-size: 14px;width: 30%;">Other Reference</td>
                                <td style="border: none; padding: 4px 6px; background: #f1f2f9; height: 26px; font-size: 14px;">${billCreditApplied?.otherReference || ''}</td>
                            </tr>
                            <tr>
                                <td style="border: none;padding: 4px 6px;background: #f1f2f9;height: 26px;font-size: 14px;width: 30%;">Location</td>
                                <td style="border: none; padding: 4px 6px; background: #f1f2f9; height: 26px; font-size: 14px;">${store?.storeCode || ''} ${store?.storeDescription || ''}</td>
                            </tr>
                            <tr>
                                <td style="border: none;padding: 4px 6px;background: #f1f2f9;height: 26px;font-size: 14px;width: 30%;">Remarks</td>
                                <td style="border: none; padding: 4px 6px; background: #f1f2f9; height: 26px; font-size: 14px;">${billCreditApplied?.remarks || ''}</td>
                            </tr>
                        </table>
                    </td>
                </tr>
            </table>
            
            <table style="margin: 20px 0 0 0;border: none;width: 100%;border-collapse: collapse;">
                <tr>
                    <td style="padding: 4px 8px; height: 26px; font-size: 14px; border: 1px solid #0000004d; background: #29335c; color: #FFF;">Particulars</td>
                    <td style="padding: 4px 8px; height: 26px; font-size: 14px; border: 1px solid #0000004d; background: #29335c; color: #FFF;">Amount (VAT-Ex)</td>
                    <td style="padding: 4px 8px; height: 26px; font-size: 14px; border: 1px solid #0000004d; background: #29335c; color: #FFF;">VAT</td>
                    <td style="padding: 4px 8px; height: 26px; font-size: 14px; border: 1px solid #0000004d; background: #29335c; color: #FFF;">W/TAX</td>
                    <td style="padding: 4px 8px; height: 26px; font-size: 14px; border: 1px solid #0000004d; background: #29335c; color: #FFF;">Amount To Be Deducted</td>
                </tr>
                <tr>
                    <td style="padding: 4px 8px;height: 26px;font-size: 14px;border: 1px solid #0000004d;color: #282a3a;">${billCreditNote?.description || ''}</td>
                    <td style="padding: 4px 8px;height: 26px;font-size: 14px;border: 1px solid #0000004d;color: #282a3a;">${(billCreditNote?.vatExAmount || 0).toFixed(2)}</td>
                    <td style="padding: 4px 8px;height: 26px;font-size: 14px;border: 1px solid #0000004d;color: #282a3a;">${(billCreditNote?.vat || 0).toFixed(2)}</td>
                    <td style="padding: 4px 8px;height: 26px;font-size: 14px;border: 1px solid #0000004d;color: #282a3a;">${(billCreditNote?.wtax || 0).toFixed(2)}</td>
                    <td style="padding: 4px 8px;height: 26px;font-size: 14px;border: 1px solid #0000004d;color: #282a3a;">${((billCreditNote?.vatExAmount || 0) + (billCreditNote?.vat || 0) + (billCreditNote?.wtax || 0)).toFixed(2)}</td>
                </tr>
                <tr>
                    <td style="padding: 4px 8px;height: 26px;font-size: 14px;border: 1px solid #0000004d;color: #282a3a;" colspan="5">Applied To :</td>
                </tr>
                <tr>
                    <td style="padding: 4px 8px;height: 26px;font-size: 14px;border: 1px solid #0000004d;color: #282a3a;" colspan="1"><strong>Bill Reference No :</strong></td>
                    <td style="padding: 4px 8px;height: 26px;font-size: 14px;border: 1px solid #0000004d;color: #282a3a;" colspan="4"><strong>Bill Due Date :</strong></td>
                </tr>
                ${billReferences.map((reference: any) => `<tr>
                    <td style="padding: 4px 8px;height: 26px;font-size: 14px;border: 1px solid #0000004d;color: #282a3a;" colspan="1">${reference?.billReferenceNo || ''}</td> 
                    <td style="padding: 4px 8px;height: 26px;font-size: 14px;border: 1px solid #0000004d;color: #282a3a;" colspan="3">${reference?.billDueDate || ''}</td>
                    <td style="padding: 4px 8px;height: 26px;font-size: 14px;border: 1px solid #0000004d;color: #282a3a;" colspan="2">${(reference?.amountDeducted || 0).toFixed(2)}</td>                    
                </tr>`).join('')}

                <tr>
                    <td style="padding: 4px 8px;height: 26px;font-size: 14px;border: 1px solid #0000004d;color: #282a3a;" colspan="4"><strong>Amount Remaining :</strong></td>
                    <td style="padding: 4px 8px;height: 26px;font-size: 14px;border: 1px solid #0000004d;color: #282a3a;" colspan="1">${parseFloat(AmountRemaining.toFixed(2))}</td>
                </tr>
            </table>
        </div>
    </section>
    </body>
    </html>`;
}