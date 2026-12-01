import nodemailer from "nodemailer";

/**
 * Sends a 6-digit verification OTP to the user's email.
 *
 * Priority:
 * 1. Brevo HTTP API (Recommended for Render Free Tier, which blocks SMTP ports 465/587):
 *    Set BREVO_API_KEY and EMAIL_USER (your verified sender Gmail) in environment variables.
 * 2. Gmail SMTP via Nodemailer (Works locally & on paid hosts):
 *    Set EMAIL_USER and EMAIL_PASS (16-char Gmail App Password) in environment variables.
 */
const sendOtpEmail = async (toEmail, otp) => {
    const emailUser = process.env.EMAIL_USER?.trim();
    const emailPass = process.env.EMAIL_PASS?.replace(/\s+/g, "");
    const brevoApiKey = process.env.BREVO_API_KEY?.trim();

    const htmlContent = `
        <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; background-color: #0f172a; color: #f8fafc; border-radius: 12px; border: 1px solid #334155;">
            <h2 style="color: #fb923c; margin-top: 0; text-align: center;">ChitChat Email Verification</h2>
            <p style="font-size: 14px; color: #cbd5e1; line-height: 1.6;">
                Hello, thank you for registering on <strong>ChitChat</strong>. Please use the following One-Time Password (OTP) to verify your email address:
            </p>
            <div style="margin: 24px 0; text-align: center;">
                <span style="display: inline-block; padding: 12px 28px; font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #0f172a; background-color: #fb923c; border-radius: 8px;">
                    ${otp}
                </span>
            </div>
            <p style="font-size: 12px; color: #94a3b8; text-align: center;">
                This OTP is valid for <strong>5 minutes</strong>. Do not share this code with anyone.
            </p>
        </div>
    `;

    // Option 1: Brevo HTTP API (Port 443 HTTPS - never blocked by Render Free Tier)
    if (brevoApiKey && emailUser) {
        const response = await fetch("https://api.brevo.com/v3/smtp/email", {
            method: "POST",
            headers: {
                accept: "application/json",
                "api-key": brevoApiKey,
                "content-type": "application/json",
            },
            body: JSON.stringify({
                sender: { name: "ChitChat Verification", email: emailUser },
                to: [{ email: toEmail }],
                subject: "Your ChitChat Email Verification OTP",
                htmlContent,
            }),
        });

        if (!response.ok) {
            const errData = await response.json().catch(() => ({}));
            throw new Error(
                errData?.message || `Brevo email API failed with status ${response.status}`
            );
        }
        return;
    }

    // Option 2: Gmail SMTP via Nodemailer (with 10s timeout so requests never hang)
    if (!emailUser || !emailPass) {
        throw new Error(
            "Email service is not configured. Please set BREVO_API_KEY + EMAIL_USER (for Render) or EMAIL_USER + EMAIL_PASS."
        );
    }

    const transporter = nodemailer.createTransport({
        host: "smtp.gmail.com",
        port: 465,
        secure: true,
        auth: {
            user: emailUser,
            pass: emailPass,
        },
        connectionTimeout: 10000,
        greetingTimeout: 10000,
        socketTimeout: 10000,
    });

    await transporter.sendMail({
        from: `"ChitChat Verification" <${emailUser}>`,
        to: toEmail,
        subject: "Your ChitChat Email Verification OTP",
        html: htmlContent,
    });
};

export default sendOtpEmail;
