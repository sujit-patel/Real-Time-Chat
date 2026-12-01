import nodemailer from "nodemailer";

/**
 * Sends a 6-digit verification OTP to the user's email using Gmail SMTP.
 * Requires EMAIL_USER and EMAIL_PASS (Gmail App Password) in environment variables.
 */
const sendOtpEmail = async (toEmail, otp) => {
    const emailUser = process.env.EMAIL_USER;
    const emailPass = process.env.EMAIL_PASS;

    if (!emailUser || !emailPass) {
        throw new Error(
            "Email service is not configured. Please set EMAIL_USER and EMAIL_PASS in environment variables."
        );
    }

    const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
            user: emailUser,
            pass: emailPass,
        },
    });

    const mailOptions = {
        from: `"ChitChat Verification" <${emailUser}>`,
        to: toEmail,
        subject: "Your ChitChat Email Verification OTP",
        html: `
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
        `,
    };

    await transporter.sendMail(mailOptions);
};

export default sendOtpEmail;
