export const suggestedOrderRejectionEmail = (data: any, imageMap: Record<string, string>) => {
    const { suggestionId, supplierName } = data;
    return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <title>OCTA - ORDER SUGGESTION REJECTION EMAIL</title>
    <!--[if mso]>
    <noscript>
        <xml>
            <o:OfficeDocumentSettings>
                <o:AllowPNG/>
                <o:PixelsPerInch>96</o:PixelsPerInch>
            </o:OfficeDocumentSettings>
        </xml>
    </noscript>
    <![endif]-->
    <style type="text/css">
        /* Reset styles */
        html, body {
            margin: 0 !important;
            padding: 0 !important;
            height: 100% !important;
            width: 100% !important;
        }
        
        * {
            -ms-text-size-adjust: 100%;
            -webkit-text-size-adjust: 100%;
        }
        
        /* Prevent Outlook from adding extra spacing */
        table, td {
            mso-table-lspace: 0pt !important;
            mso-table-rspace: 0pt !important;
        }
        
        /* Remove spacing between tables in Outlook */
        table {
            border-spacing: 0 !important;
            border-collapse: collapse !important;
            table-layout: fixed !important;
            margin: 0 auto !important;
        }
        
        /* Force Outlook to provide a "View in browser" message */
        #MessageViewBody, #MessageWebViewDiv {
            width: 100% !important;
        }
        
        /* Fix Outlook line height */
        .outlook-group-fix {
            width: 100% !important;
        }
        
        /* Image handling */
        img {
            -ms-interpolation-mode: bicubic;
            max-width: 100%;
            height: auto;
            border: 0;
            display: block;
        }
        
        /* Text rendering */
        html {
            text-rendering: optimizeLegibility !important;
            -webkit-font-smoothing: antialiased !important;
        }
        
        /* Outlook specific fixes */
        .ExternalClass {
            width: 100%;
        }
        
        .ExternalClass, .ExternalClass p, .ExternalClass span, .ExternalClass font, .ExternalClass td, .ExternalClass div {
            line-height: 100%;
        }
        
        /* Mobile responsiveness */
        @media screen and (max-width: 600px) {
            .mobile-center {
                text-align: center !important;
            }
            
            .mobile-hide {
                display: none !important;
            }
            
            .mobile-stack {
                display: block !important;
                width: 100% !important;
            }
        }
        
        /* Prevent blue links in iOS */
        a[x-apple-data-detectors] {
            color: inherit !important;
            text-decoration: none !important;
            font-size: inherit !important;
            font-family: inherit !important;
            font-weight: inherit !important;
            line-height: inherit !important;
        }
    </style>
</head>
<body style="margin: 0; padding: 0; width: 100%; height: 100%; background-color: #f2f3f7; font-family: Arial, Helvetica, sans-serif;">
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="margin: 0; padding: 0; width: 100%; height: 100%; background-color: #f2f3f7;">
        <tr>
            <td align="center" style="padding: 24px;">
                <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="640" style="margin: 0 auto; padding: 24px; background-color: #ffffff; border: 1px solid #e9e9e9; max-width: 640px; width: 100%;">
                    <!-- Logo -->
                    <tr>
                        <td align="center" style="padding-bottom: 30px;">
                            <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin: 0 auto; max-width: 190px; width: 100%; height: 72px; background-color: #f0e90d; border-radius: 6px;">
                                <tr>
                                    <td align="center" style="padding: 0;">
                                        <img src="${imageMap['prince_logo']}" alt="Prince Retail Group Logo" style="width: 100%; height: 72px; object-fit: contain; display: block;" />
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                    
                    <!-- Banner -->
                    <tr>
                        <td align="center" style="padding-bottom: 30px;">
                            <img src="${imageMap['et_banner']}" alt="Email Banner" style="width: 100%; height: 230px; object-fit: cover; border-radius: 8px; display: block;" />
                        </td>
                    </tr>
                    
                    <!-- Title -->
                    <tr>
                        <td align="center" style="padding-bottom: 20px; border-bottom: 2px solid #efefef;">
                            <h1 style="margin: 0; padding: 0; font-size: 18px; font-weight: bold; color: #6a6a6a; font-family: Tahoma, Verdana, sans-serif; text-align: center; line-height: 1.3;">Suggested Order Rejection</h1>
                        </td>
                    </tr>
                    
                    <!-- Subject and Content -->
                    <tr>
                        <td style="padding: 20px 0;">
                            <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
                                <tr>
                                    <td style="vertical-align: top; padding-right: 10px;">
                                        <h2 style="margin: 0; font-size: 18px; font-weight: bold; color: #0a68a8; font-family: Tahoma, Verdana, sans-serif; white-space: nowrap; min-width: 100px;">Subject:</h2>
                                    </td>
                                    <td style="vertical-align: top;">
                                        <h2 style="margin: 0; font-size: 18px; font-weight: bold; color: #0a68a8; font-family: Tahoma, Verdana, sans-serif; line-height: 1.3;">Update on Purchase Order Recommendation</h2>
                                    </td>
                                </tr>
                            </table>
                            
                            <p style="margin: 16px 0 8px 0; font-size: 15px; color: #333333; font-family: Arial, Helvetica, sans-serif; line-height: 1.5;">Dear ${supplierName},</p>
                            <p style="margin: 0 0 16px 0; font-size: 15px; color: #333333; font-family: Arial, Helvetica, sans-serif; line-height: 1.5;">We hope this message finds you well.</p>
                            <p style="margin: 0 0 16px 0; font-size: 15px; color: #333333; font-family: Arial, Helvetica, sans-serif; line-height: 1.5;">We would like to inform you that the buyer has reviewed the recommendation for Purchase Order ${suggestionId} and, unfortunately, has decided to reject it.</p>
                            <p style="margin: 0 0 16px 0; font-size: 15px; color: #333333; font-family: Arial, Helvetica, sans-serif; line-height: 1.5;">We value your partnership and encourage you to review the details of the recommendation to address the buyer's feedback.</p>
                        </td>
                    </tr>
                    
                    <!-- Footer -->
                    <tr>
                        <td style="padding: 20px 0; text-align: center;">
                            <p style="margin: 0 0 20px 0; font-size: 15px; color: #333333; font-family: Arial, Helvetica, sans-serif; line-height: 1.5;">We remain committed to collaborating with you to find solutions that meet both our business needs.</p>
                            <p style="margin: 0 0 20px 0; font-size: 15px; color: #333333; font-family: Arial, Helvetica, sans-serif; line-height: 1.5;">Thank you for your understanding and continued support.</p>
                            <h3 style="margin: 0 0 20px 0; font-size: 16px; font-weight: bold; font-family: Tahoma, Verdana, sans-serif; line-height: 1.3;">
                                Best regards,<br>
                                <span style="color: #0a68a8;">Prince Retail Group</span>
                            </h3>
                            <p style="margin: 30px 0 0 0; padding: 30px 0 0 0; font-size: 15px; color: #333333; font-family: Arial, Helvetica, sans-serif; line-height: 1.5; border-top: 2px solid #efefef;">This is an automated message. Please do not reply directly to this email.</p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>`;
}