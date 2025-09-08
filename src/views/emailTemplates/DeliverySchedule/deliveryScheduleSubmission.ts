export const deliveryScheduleSubmissionEmail = (data: any, imageMap: Record<string, string>) => {
    const { scheduleId, supplierName, poNumber, proposeDeliveryDate, storeCode, storeAddress, supplierCode, deliveryTo } = data;
    return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <title>OCTA - DELIVERY SCHEDULE SUBMISSION EMAIL</title>
    <style type="text/css">
        /* ... styles unchanged ... */
    </style>
</head>
<body style="margin: 0; padding: 0; background-color: #f2f3f7; font-family: Arial, Helvetica, sans-serif;">
    <div style="display: none; font-size: 1px; line-height: 1px; max-height: 0px; max-width: 0px; opacity: 0; overflow: hidden; mso-hide: all;">
        Delivery Schedule Received for Purchase Order ${poNumber}
    </div>
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="background-color: #f2f3f7;">
        <tr>
            <td style="padding: 24px 0;">
                <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="640" class="email-container" style="margin: 0 auto; background-color: #ffffff; border: 1px solid #e9e9e9;">
                    <tr>
                        <td style="padding: 24px;">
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
                                            Delivery Schedule Submission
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
                                                        Delivery Schedule Received for Purchase Order ${poNumber}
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
                                <!-- Main text -->
                                <tr>
                                    <td style="padding-bottom: 20px;">
                                        <p style="margin: 0; font-size: 15px; color: #333333; font-family: Arial, Helvetica, sans-serif; line-height: 1.4;">
                                            We have received the delivery schedule from ${supplierName} for Purchase Order ${poNumber}. Below are the details:
                                        </p>
                                    </td>
                                </tr>
                                <!-- Info box -->
                                <tr>
                                    <td style="padding: 20px; background-color: #f3f4f8; border-radius: 8px;">
                                        <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
                                            ${[
            { label: 'Schedule ID', value: scheduleId },
            { label: 'Supplier Code', value: supplierCode },
            { label: 'Supplier Name', value: supplierName },
            { label: 'Purchase Order Number', value: poNumber },
            { label: 'Scheduled Delivery Date', value: proposeDeliveryDate },
            { label: 'Store Code', value: storeCode },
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
                                <!-- Instructions -->
                                <tr>
                                    <td style="text-align: center; padding-bottom: 20px;">
                                        <p style="margin: 0; font-size: 15px; color: #333333; font-family: Arial, Helvetica, sans-serif; line-height: 1.4;">
                                            Please review the schedule and approve. Once approved, ensure all necessary preparations are made for receiving the delivery on the mentioned dates.
                                        </p>
                                    </td>
                                </tr>
                                <!-- Thank you -->
                                <tr>
                                    <td style="text-align: center; padding-bottom: 20px;">
                                        <p style="margin: 0; font-size: 15px; color: #333333; font-family: Arial, Helvetica, sans-serif; line-height: 1.4;">
                                            Thank you for your attention to this matter.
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