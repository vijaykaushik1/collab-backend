export const deliveryScheduleResubmissionEmail = (data: any, imageMap: Record<string, string>) => {
    const { scheduleId, supplierCode, supplierName, poNumber, proDelDate, poDate, storeCode, storeAddress, deliveryTo, storeName } = data;
    return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <title>OCTA - DELIVERY SCHEDULE RESUBMISSION EMAIL</title>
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
        
        /* Force images to resize properly */
        img {
            -ms-interpolation-mode: bicubic;
        }
        
        /* Prevent blue links in Outlook */
        a[x-apple-data-detectors], .unstyle-auto-detected-links a, .aBn {
            border-bottom: 0 !important;
            cursor: default !important;
            color: inherit !important;
            text-decoration: none !important;
            font-size: inherit !important;
            font-family: inherit !important;
            font-weight: inherit !important;
            line-height: inherit !important;
        }
        
        /* Media queries for responsive design */
        @media only screen and (max-width: 600px) {
            .email-container {
                width: 100% !important;
                max-width: 600px !important;
            }
            
            .fluid-table {
                width: 100% !important;
            }
            
            .mobile-padding {
                padding: 10px !important;
            }
        }
    </style>
</head>

<body style="margin: 0; padding: 0; background-color: #f2f3f7; font-family: Arial, Helvetica, sans-serif;">
    <!-- Preview text (hidden in email clients) -->
    <div style="display: none; font-size: 1px; line-height: 1px; max-height: 0px; max-width: 0px; opacity: 0; overflow: hidden; mso-hide: all;">
        Request to Resubmit Delivery Schedule for Purchase Order ${poNumber}
    </div>
    
    <!-- Email container -->
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="background-color: #f2f3f7;">
        <tr>
            <td style="padding: 24px 0;">
                <!-- Main content table -->
                <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="640" class="email-container" style="margin: 0 auto; background-color: #ffffff; border: 1px solid #e9e9e9;">
                    <!-- Padding wrapper -->
                    <tr>
                        <td style="padding: 24px;">
                            <!-- Inner content table -->
                            <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
                                
                                <!-- Logo -->
                                <tr>
                                    <td style="text-align: center; padding-bottom: 30px;">
                                        <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin: 0 auto; background-color: #f0e90d; border-radius: 6px; width: 190px; height: 72px;">
                                            <tr>
                                                <td style="text-align: center; vertical-align: middle;">
                                                    <img src="${imageMap['prince_logo']}" alt="Prince Logo" width="190" height="72" style="display: block; max-width: 100%; height: auto; border: 0; border-radius: 6px;">
                                                </td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                                
                                <!-- Banner -->
                                <tr>
                                    <td style="text-align: center; padding-bottom: 30px;">
                                        <img src="${imageMap['et_banner']}" alt="Email Banner" width="592" height="230" style="display: block; max-width: 100%; height: auto; border: 0; border-radius: 8px;">
                                    </td>
                                </tr>
                                
                                <!-- Header -->
                                <tr>
                                    <td style="padding-bottom: 20px; border-bottom: 2px solid #efefef;">
                                        <h1 style="margin: 0; font-size: 18px; font-weight: bold; color: #6a6a6a; font-family: Tahoma, Verdana, sans-serif; text-align: center; line-height: 1.4;">
                                            Follow-up on Delivery Schedule for PO ${poNumber}
                                        </h1>
                                    </td>
                                </tr>
                                
                                <!-- Subject -->
                                <tr>
                                    <td style="padding-top: 20px; padding-bottom: 16px;">
                                        <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
                                            <tr>
                                                <td style="vertical-align: top; width: 100px;">
                                                    <h2 style="margin: 0; font-size: 18px; font-weight: bold; color: #0a68a8; font-family: Tahoma, Verdana, sans-serif; line-height: 1.4;">
                                                        Subject:
                                                    </h2>
                                                </td>
                                                <td style="vertical-align: top;">
                                                    <h2 style="margin: 0; font-size: 18px; font-weight: bold; color: #0a68a8; font-family: Tahoma, Verdana, sans-serif; line-height: 1.4;">
                                                        Request to Resubmit Delivery Schedule for Purchase Order ${poNumber}
                                                    </h2>
                                                </td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                                
                                <!-- Greeting -->
                                <tr>
                                    <td style="padding-bottom: 8px;">
                                        <p style="margin: 0; font-size: 15px; color: #333333; font-family: Arial, Helvetica, sans-serif; line-height: 1.4;">
                                            Hi,
                                        </p>
                                    </td>
                                </tr>
                                
                                <!-- Opening line -->
                                <tr>
                                    <td style="padding-bottom: 16px;">
                                        <p style="margin: 0; font-size: 15px; color: #333333; font-family: Arial, Helvetica, sans-serif; line-height: 1.4;">
                                            I hope this email finds you well.
                                        </p>
                                    </td>
                                </tr>
                                
                                <!-- Main message -->
                                <tr>
                                    <td style="padding-bottom: 20px;">
                                        <p style="margin: 0; font-size: 15px; color: #333333; font-family: Arial, Helvetica, sans-serif; line-height: 1.4;">
                                            We are writing in reference to Purchase Order ${poNumber}, dated ${poDate}. To ensure smooth operations and alignment with our requirements, we kindly request you to resubmit the delivery schedule for this order. Below are the details:
                                        </p>
                                    </td>
                                </tr>
                                
                                <!-- Purchase Order Details box -->
                                <tr>
                                    <td style="padding: 20px; background-color: #f3f4f8; border-radius: 8px;">
                                        <!-- Details header -->
                                        <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
                                            <tr>
                                                <td style="padding-bottom: 16px;">
                                                    <h4 style="margin: 0; font-size: 15px; font-weight: bold; color: #40464c; font-family: Tahoma, Verdana, sans-serif; line-height: 1.4;">
                                                        Purchase Order Details:
                                                    </h4>
                                                </td>
                                            </tr>
                                        </table>
                                        
                                        <!-- Details table -->
                                        <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
                                            ${[
            { label: 'Schedule ID', value: scheduleId },
            { label: 'Supplier Code', value: supplierCode },
            { label: 'Supplier Name', value: supplierName },
            { label: 'Purchase Order Number', value: poNumber },
            { label: 'Proposed Delivery Date', value: proDelDate },
            { label: 'Store Code', value: storeCode },
            { label: 'Store Name', value: storeName },
            { label: 'Store Address', value: storeAddress },
            { label: 'Delivery To', value: deliveryTo },
        ].map(item => `
                                            <tr>
                                                <td style="padding-bottom: 8px;">
                                                    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
                                                        <tr>
                                                            <td style="width: 20px; vertical-align: top;">
                                                                <img src="${imageMap['check_circle']}" alt="Check" width="18" height="18" style="display: block; border: 0;">
                                                            </td>
                                                            <td style="width: 200px; vertical-align: top; padding-left: 2px;">
                                                                <p style="margin: 0; font-size: 14px; color: #333333; font-family: Arial, Helvetica, sans-serif; line-height: 1.4;">
                                                                    <strong>${item.label}:</strong>
                                                                </p>
                                                            </td>
                                                            <td style="vertical-align: top;">
                                                                <p style="margin: 0; font-size: 14px; color: #333333; font-family: Arial, Helvetica, sans-serif; line-height: 1.4;">
                                                                    ${item.value ?? ''}
                                                                </p>
                                                            </td>
                                                        </tr>
                                                    </table>
                                                </td>
                                            </tr>
                                            `).join('')}
                                        </table>
                                    </td>
                                </tr>
                                
                                <!-- Spacer -->
                                <tr>
                                    <td style="height: 30px; line-height: 30px; font-size: 30px;">&nbsp;</td>
                                </tr>
                                
                                <!-- Request message -->
                                <tr>
                                    <td style="text-align: center; padding-bottom: 20px;">
                                        <p style="margin: 0; font-size: 15px; color: #333333; font-family: Arial, Helvetica, sans-serif; line-height: 1.4;">
                                            We appreciate your prompt response and request the revised delivery schedule soon.
                                        </p>
                                    </td>
                                </tr>
                                
                                <!-- Thank you message -->
                                <tr>
                                    <td style="text-align: center; padding-bottom: 20px;">
                                        <p style="margin: 0; font-size: 15px; color: #333333; font-family: Arial, Helvetica, sans-serif; line-height: 1.4;">
                                            Thank you for your attention to this matter. We value your cooperation and look forward to your updated delivery plan.
                                        </p>
                                    </td>
                                </tr>
                                
                                <!-- Signature -->
                                <tr>
                                    <td style="text-align: center; padding-bottom: 30px;">
                                        <h3 style="margin: 0; font-size: 16px; font-weight: bold; font-family: Tahoma, Verdana, sans-serif; line-height: 1.5; color: #333333;">
                                            Best regards,<br>
                                            <span style="color: #0a68a8;">Prince Retail Group</span>
                                        </h3>
                                    </td>
                                </tr>
                                
                                <!-- Footer -->
                                <tr>
                                    <td style="text-align: center; padding-top: 30px; border-top: 2px solid #efefef;">
                                        <p style="margin: 0; font-size: 15px; color: #333333; font-family: Arial, Helvetica, sans-serif; line-height: 1.4;">
                                            This is an automated email. Please do not reply directly to this message.
                                        </p>
                                    </td>
                                </tr>
                                
                            </table>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>`;
}