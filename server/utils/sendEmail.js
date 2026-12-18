const nodemailer = require('nodemailer');

let etherealAccount = null;
let cachedGmailTransporter = null;

function getGmailTransporter() {
    if (!cachedGmailTransporter) {
        cachedGmailTransporter = nodemailer.createTransport({
            pool: true,
            maxConnections: 3,
            maxMessages: 50,
            host: 'smtp.gmail.com',
            port: 587,
            secure: false,
            requireTLS: true,
            connectionTimeout: 8000,
            greetingTimeout: 8000,
            socketTimeout: 10000,
            tls: { rejectUnauthorized: false },
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS.replace(/\s+/g, '')
            }
        });
    }
    return cachedGmailTransporter;
}

const sendEmail = async (options) => {
    const hasGmailCreds = Boolean(process.env.EMAIL_USER && process.env.EMAIL_PASS);

    try {
        let transporter;
        let fromAddress;

        if (hasGmailCreds) {
            transporter = getGmailTransporter();
            fromAddress = `Srilaxmi Electrical <${process.env.EMAIL_USER}>`;
        } else {
            if (!etherealAccount) {
                etherealAccount = await nodemailer.createTestAccount();
            }
            transporter = nodemailer.createTransport({
                host: etherealAccount.smtp.host,
                port: etherealAccount.smtp.port,
                secure: etherealAccount.smtp.secure,
                tls: { rejectUnauthorized: false },
                auth: {
                    user: etherealAccount.user,
                    pass: etherealAccount.pass
                }
            });
            fromAddress = `Srilaxmi Electrical <${etherealAccount.user}>`;
        }

        const info = await transporter.sendMail({
            from: fromAddress,
            to: options.email,
            subject: options.subject,
            html: options.html
        });

        const previewUrl = hasGmailCreds ? null : nodemailer.getTestMessageUrl(info);
        console.log(`Email sent to ${options.email}${previewUrl ? ` (Preview: ${previewUrl})` : ''}`);
        return { sent: true, mode: hasGmailCreds ? 'gmail' : 'ethereal', previewUrl };
    } catch (error) {
        console.error(`Error sending email to ${options.email}:`, error.message);
        cachedGmailTransporter = null; // reset pool on error
        return { sent: false, error: error.message, previewUrl: null };
    }
};

module.exports = sendEmail;
