export const reviewPoPdf = (po: any, units: any) => {
    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>OCTA - PDF PAGE</title>
</head>
<body style="background: #525659;">
<div class="pdf-page size-a4">
    <table class="header-table" width="100%" style="border-spacing: 0;">
        <tbody>
            <tr>
                <td rowspan="2" width="20%" style="padding: 6px; border-bottom: 2px solid #bdbdbd;"><img src="${process.env.LOGO}" style="width: 100%;"></td>
                <td rowspan="2" width="56%" style="padding: 6px; font-size: 22px;font-weight: bold;color: #333;text-align: center;border-bottom: 2px solid #bdbdbd;">PRINCE RETAIL GROUP OF COMPANIES</td>
                <td width="12%" style="padding: 6px; font-size: 13px; color: #333; font-weight: bold; border-top: 2px solid #bdbdbd; border-left: 2px solid #bdbdbd;">PO Number </td>
                <td width="12%" style="padding: 6px; font-size: 13px; color: #777; font-weight: bold; border-top: 2px solid #bdbdbd; border-right: 2px solid #bdbdbd;">: ${po?.po_number
        }</td>
            </tr>
            <tr>
                <td style="padding: 6px; font-size: 13px; color: #333; font-weight: bold;border-bottom: 2px solid #bdbdbd; border-left: 2px solid #bdbdbd;">P/O Location</td>
                <td style="padding: 6px; font-size: 13px; color: #777; font-weight: bold;border-bottom: 2px solid #bdbdbd; border-right: 2px solid #bdbdbd;">: ${po?.code
        }</td>
            </tr>
        </tbody>
    </table>
    <table class="second-table" width="100%" style="border-spacing: 0; margin-top: 20px;">
        <tbody>
            <tr>
                <td rowspan="2" width="18%" style="padding: 6px; font-size: 13px; color: #333; font-weight: bold; border-top: 1px solid #bdbdbd; border-left: 1px solid #bdbdbd;">Bill To </td>
                <td rowspan="2" width="18%" style="padding: 6px; font-size: 13px; color: #333; font-weight: bold; border-top: 1px solid #bdbdbd; border-left: 1px solid #bdbdbd;">Ship To </td>
                <td rowspan="2" width="18%" style="padding: 6px; font-size: 13px; color: #333; font-weight: bold; border-top: 1px solid #bdbdbd; border-left: 1px solid #bdbdbd; border-right: 2px solid #bdbdbd;">Vendor :${po?.supplier_code} </td>
                <td style="padding: 6px; font-size: 12px; color: #333; font-weight: bold; border-top: 1px solid #bdbdbd; border-left: 1px solid #bdbdbd;">Buyer</td>
                <td style="padding: 6px; font-size: 12px; color: #777; font-weight: bold; border-top: 1px solid #bdbdbd; border-right: 1px solid #bdbdbd;">- ${po?.buyer_name || ''}</td>
                <td style="padding: 6px; font-size: 12px; color: #333; font-weight: bold;">Entry Date </td>
                <td style="padding: 6px; font-size: 12px; color: #777; font-weight: bold;">- ${po?.po_date || ''}</td>
            </tr>
            <tr>
                <td style="padding: 6px; font-size: 12px; color: #333; font-weight: bold; border-left: 1px solid #bdbdbd;">Dept</td>
                <td style="padding: 6px; font-size: 12px; color: #777; font-weight: bold; border-right: 1px solid #bdbdbd;">- ${po?.department || ""}</td>
                <td style="padding: 6px; font-size: 12px; color: #333; font-weight: bold;">Expctd Rcpt </td>
                <td style="padding: 6px; font-size: 12px; color: #777; font-weight: bold;">-${po?.expect_on || ''
        } </td>
            </tr>
            <tr>
                <td rowspan="6" width="18%" valign="top" style="padding: 6px; font-size: 12px; color: #333; border-top: 1px solid #bdbdbd; border-left: 1px solid #bdbdbd; border-bottom: 1px solid #bdbdbd; line-height: 18px;"> ${po?.bill_to || ''} </td>
                <td rowspan="6" width="18%" valign="top" style="padding: 6px; font-size: 12px; color: #333; border-top: 1px solid #bdbdbd; border-left: 1px solid #bdbdbd; border-bottom: 1px solid #bdbdbd; line-height: 18px;"> ${po?.ship_to || ''} </td>
                <td rowspan="6" width="18%" valign="top" style="padding: 6px; font-size: 12px; color: #333; border-top: 1px solid #bdbdbd; border-left: 1px solid #bdbdbd; border-right: 2px solid #bdbdbd; border-bottom: 1px solid #bdbdbd; line-height: 18px;"> ${po?.supplier_address || ''} </td>
                <td style="padding: 6px; font-size: 12px; color: #333; font-weight: bold; border-left: 1px solid #bdbdbd;">Sub Dpt</td>
                <td style="padding: 6px; font-size: 12px; color: #777; font-weight: bold; border-right: 1px solid #bdbdbd;"> </td>
                <td style="padding: 6px; font-size: 12px; color: #333; font-weight: bold;">Cancel Date </td>
                <td style="padding: 6px; font-size: 12px; color: #777; font-weight: bold;">- ${po?.cancel_date}</td>
            </tr>
            <tr>
                <td style="padding: 6px; font-size: 12px; color: #333; font-weight: bold; border-left: 1px solid #bdbdbd;">Terms</td>
                <td style="padding: 6px; font-size: 12px; color: #777; font-weight: bold; border-right: 1px solid #bdbdbd;">- ${po?.terms || ''}</td>
                <td style="padding: 6px; font-size: 12px; color: #333; font-weight: bold;">Received Date </td>
                <td style="padding: 6px; font-size: 12px; color: #777; font-weight: bold;">- ${po?.po_received_date || ''}</td>
            </tr>
            <tr>
                <td style="padding: 6px; font-size: 12px; color: #333; font-weight: bold; border-left: 1px solid #bdbdbd;">Freight</td>
                <td style="padding: 6px; font-size: 12px; color: #777; font-weight: bold; border-right: 1px solid #bdbdbd;">- ${po?.freight || ''}</td>
                <td style="padding: 6px; font-size: 12px; color: #333; font-weight: bold;">Receiver No </td>
                <td style="padding: 6px; font-size: 12px; color: #777; font-weight: bold;">- ${po?.po_receiver_no || ''}</td>
            </tr>
            <tr>
                <td style="padding: 6px; font-size: 12px; color: #333; font-weight: bold; border-left: 1px solid #bdbdbd;">Status</td>
                <td style="padding: 6px; font-size: 12px; color: #777; font-weight: bold; border-right: 1px solid #bdbdbd;">- ${po?.po_status_detail} </td>
            
         <td style="padding: 6px; font-size: 12px; color: #333; font-weight: 800; text-align: center" rowspan="2" colspan="2">PO Level Discount - ${po?.po_level_discount || ''} </td>
            </tr>
            <tr>
                <td style="padding: 6px; font-size: 12px; color: #333; font-weight: bold; border-left: 1px solid #bdbdbd;">Contact</td>
                <td style="padding: 6px; font-size: 12px; color: #777; font-weight: bold; border-right: 1px solid #bdbdbd;">- ${po?.po_contact || ''}</td>
                <td style="padding: 6px; font-size: 12px; color: #333; font-weight: bold; border-bottom: 2px solid #bdbdbd;" rowspan="2" colspan="2"></td>
            </tr>
            <tr>
                <td style="padding: 6px; font-size: 12px; color: #333; font-weight: bold; border-left: 1px solid #bdbdbd; border-bottom: 1px solid #bdbdbd;">Currency</td>
                <td style="padding: 6px; font-size: 12px; color: #777; font-weight: bold; border-right: 1px solid #bdbdbd; border-bottom: 1px solid #bdbdbd;">- PHP PHILIPPINE PESO</td>
            </tr>
        </tbody>
    </table>
    
    <table class="third-table" width="100%" style="border-spacing: 0; margin-top: 20px; text-align: center">
        <tbody>
        <tr>
                <td style="padding: 10px; font-size: 12px; color: #333; font-weight: bold; border-top: 2px solid #333; border-bottom: 1px solid #bdbdbd;">SKU Number</td>
                <td style="padding: 10px; font-size: 12px; color: #333; font-weight: bold; border-top: 2px solid #333; border-bottom: 1px solid #bdbdbd;">Description</td>
                <td style="padding: 10px; font-size: 12px; color: #333; font-weight: bold; border-top: 2px solid #333; border-bottom: 1px solid #bdbdbd;">UPC</td>
                <td style="padding: 10px; font-size: 12px; color: #333; font-weight: bold; border-top: 2px solid #333; border-bottom: 1px solid #bdbdbd;">Sell U/M</td>
                <td style="padding: 10px; font-size: 12px; color: #333; font-weight: bold; border-top: 2px solid #333; border-bottom: 1px solid #bdbdbd;">Buy U/M</td>
                <td style="padding: 10px; font-size: 12px; color: #333; font-weight: bold; border-top: 2px solid #333; border-bottom: 1px solid #bdbdbd;">Buy Cost</td>
                <td style="padding: 10px; font-size: 12px; color: #333; font-weight: bold; border-top: 2px solid #333; border-bottom: 1px solid #bdbdbd;">Net Buy Cost</td>
                <td style="padding: 10px; font-size: 12px; color: #333; font-weight: bold; border-top: 2px solid #333; border-bottom: 1px solid #bdbdbd;">Discount</td>
                <td style="padding: 10px; font-size: 12px; color: #333; font-weight: bold; border-top: 2px solid #333; border-bottom: 1px solid #bdbdbd;">Qty Ord/CS</td>
                <td style="padding: 10px; font-size: 12px; color: #333; font-weight: bold; border-top: 2px solid #333; border-bottom: 1px solid #bdbdbd;">Qty Ord/Pcs</td>
                <td style="padding: 10px; font-size: 12px; color: #333; font-weight: bold; border-top: 2px solid #333; border-bottom: 1px solid #bdbdbd;">Discount %</td>
                <td style="padding: 10px; font-size: 12px; color: #333; font-weight: bold; border-top: 2px solid #333; border-bottom: 1px solid #bdbdbd;">Extended Cost</td>
            </tr>
        ${units?.map(
            (record: any) =>
                `<tr>
                <td style="padding: 6px; font-size: 12px; color: #777; font-weight: bold; ">${record?.sku_num}</td>
                <td style="padding: 6px; font-size: 12px; color: #777; font-weight: bold; ">${record?.product_full_desc}</td>
                <td style="padding: 6px; font-size: 12px; color: #777; font-weight: bold; ">${record?.unique_product_code}</td>
                <td style="padding: 6px; font-size: 12px; color: #777; font-weight: bold; ">${record?.selling_uom}</td>
                <td style="padding: 6px; font-size: 12px; color: #777; font-weight: bold; ">${record?.buying_uom}</td>
                <td style="padding: 6px; font-size: 12px; color: #777; font-weight: bold; ">${record?.purchase_price ? parseFloat(record.purchase_price).toFixed(4) : '0.0000'}</td>
                <td style="padding: 6px; font-size: 12px; color: #777; font-weight: bold; ">${record?.total_cost ? parseFloat(record.total_cost).toFixed(4) : '0.0000'}</td>
                <td style="padding: 6px; font-size: 12px; color: #777; font-weight: bold; ">${record?.po_tot_discount_val ? parseFloat(record.po_tot_discount_val).toFixed(4) : '0.0000'}</td>
                <td style="padding: 6px; font-size: 12px; color: #777; font-weight: bold; ">${record?.po_total_case_qty || ''}</td>
                <td style="padding: 6px; font-size: 12px; color: #777; font-weight: bold; ">${record?.qty || ''}</td>
                <td style="padding: 6px; font-size: 12px; color: #777; font-weight: bold; ">${record?.po_tot_discount_percentage || ''}</td>
                <td style="padding: 6px; font-size: 12px; color: #777; font-weight: bold; ">${record?.po_tot_val_at_sp ? parseFloat(record.po_tot_val_at_sp).toFixed(4) : '0.0000'}</td>
            </tr>`
        )}
            
            
            
            <tr>
                <td style="padding: 12px 4px; font-size: 12px; color: #777; font-weight: bold; " valign="top">NOTE</td>
                <td style="padding: 12px 4px; font-size: 12px; color: #777; font-weight: bold;  text-align: center;" valign="top"> ${po?.po_notes1 || " "} ${po?.po_notes2 || " "} ${po?.po_notes3 || " "}</td>
                <td style="padding: 12px 4px; font-size: 12px; color: #777; font-weight: bold;  text-align: right;" valign="top" colspan="6">Sub Total</td>
                <td style="padding: 12px 4px; font-size: 12px; color: #777; font-weight: bold; " valign="top">${po?.pcs_total_qty}</td>
                <td style="padding: 12px 4px; font-size: 12px; color: #777; font-weight: bold; " valign="top">${po?.cs_total_qty || ''}</td>
                <td style="padding: 12px 4px; font-size: 12px; color: #777; font-weight: bold; " colspan="2" valign="top"></td>
            </tr>
            
            <tr>
                <td style="padding: 6px; font-size: 12px; color: #777; font-weight: bold; " valign="top">FOB</td>
                <td style="padding: 4px 4px; font-size: 12px; color: #777; font-weight: bold;  text-align: center;" valign="top">${po?.po_fob || ''}</td>
                <td style="padding: 4px 4px; font-size: 12px; color: #777; font-weight: bold; border-top: 2px solid #333; " rowspan="4" colspan="5" valign="top">* = This SKU Discounted</td>
                <td style="padding: 4px 4px; font-size: 12px; color: #777; font-weight: bold;  text-align: right;" valign="top">Total</td>
                <td style="padding: 4px 4px; font-size: 12px; color: #777; font-weight: bold; " colspan="3" valign="top"></td>
                <td style="padding: 4px 4px; font-size: 12px; color: #333; font-weight: bold; " valign="top">${po?.po_net_value ? parseFloat(po.po_net_value).toFixed(4) : '0.0000'}</td>
            </tr>
            <tr>
                <td style="padding: 6px; font-size: 12px; color: #777; font-weight: bold; " valign="top">Ship Via</td>
                <td style="padding: 4px 4px; font-size: 12px; color: #777; font-weight: bold;  text-align: center;"  valign="top">${po?.po_ship_via1 || ''}</td>
                <td style="padding: 4px 4px; font-size: 12px; color: #777; font-weight: bold;  text-align: right;" valign="top" >SKU Discounts -</td>
                <td style="padding: 4px 4px; font-size: 12px; color: #777; font-weight: bold; " colspan="3" valign="top"></td>
                <td style="padding: 4px 4px; font-size: 12px; color: #333; font-weight: bold; " valign="top">${po?.po_level_sku_discount ? parseFloat(po.po_level_sku_discount).toFixed(4) : '0.0000'}</td>
            </tr>
            <tr>
                <td style="padding: 6px; font-size: 12px; color: #777; font-weight: bold; " valign="top">Ship Point</td>
                <td style="padding: 6px 4px; font-size: 12px; color: #777; font-weight: bold;  text-align: center;" valign="top">${po?.po_point || ''}</td>
                <td style="padding: 6px 4px; font-size: 12px; color: #777; font-weight: bold;  text-align: right;" valign="top">Other Discounts - </td>
                <td style="padding: 6px 4px; font-size: 12px; color: #777; font-weight: bold; " colspan="3" valign="top"></td>
                <td style="padding: 6px 4px; font-size: 12px; color: #333; font-weight: bold; " valign="top">${po?.po_level_discount ? parseFloat(po.po_level_discount).toFixed(4) : '0.0000'}</td>
            </tr>
            <tr>
                <td style="padding: 6px; font-size: 12px; color: #777; font-weight: bold; " valign="top">Ship Comment</td>
                <td style="padding: 6px 4px; font-size: 12px; color: #777; font-weight: bold;  text-align: center;" valign="top">${po?.po_ship_comment || ''}</td>
                <td style="padding: 6px 4px; font-size: 12px; color: #777; font-weight: bold;  text-align: right;" valign="top"></td>
                <td style="padding: 6px 4px; font-size: 12px; color: #777; font-weight: bold; " colspan="3" valign="top"></td>
                <td style="padding: 6px 4px; font-size: 12px; color: #333; font-weight: bold; " valign="top"></td>
            </tr>
        </tbody>
    </table>
    
    <table class="footer-table" width="100%" style="border-spacing: 15px; margin-top: 40px; text-align: center">
        <tbody>
            <tr>
                <td style="padding: 6px 4px; font-size: 12px; color: #333; font-weight: bold; border-top: 2px solid #333;" valign="bottom">Printed By</td>
                <td style="padding: 6px 4px; font-size: 12px; color: #333; font-weight: bold; border-top: 2px solid #333;" valign="bottom">Verified By</td>
                <td style="padding: 6px 4px; font-size: 12px; color: #333; font-weight: bold; border-top: 2px solid #333;" valign="bottom">Approved By</td>
                <td style="padding: 6px 4px; font-size: 12px; color: #333; font-weight: bold;" valign="bottom" colspan="6"></td>
            </tr>
        </tbody>
    </table>
    
</div>
<style>
.pdf-page {
	font-family: "Arial", sans-serif;
	margin: 0 auto;
	box-sizing: border-box;
	<!– box-shadow: 0 5px 10px 0 rgba(0,0,0,.3); -->
	background-color: #fff;
	position: relative;
	
}
.size-a4 {
	width: 11.7in;
    height: 8.3in;
    padding: 20px;
}
	.header-table {
		
	}

	
</style>
</body>
</html>`;
};
