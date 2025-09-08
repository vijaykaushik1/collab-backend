import nodemailer from 'nodemailer';

let transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: 587,
    secure: false,
    auth: {
        user: process.env.EMAIL,
        pass: process.env.PASSWORD,
    },
});

transporter.verify(function (error, success) {
    if (error) {
        console.error('❌ Email connection failed: ', error);
    } else {
        console.log('✅ Email server is connected and ready to send messages');
    }
});

export default transporter;