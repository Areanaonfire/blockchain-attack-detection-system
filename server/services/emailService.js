const nodemailer = require("nodemailer");

const sendAlertEmail = async (message) => {
  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: process.env.ALERT_EMAIL, // ✅ send to your main email
      subject: "🚨 Blockchain Security Alert",
      text: message
    };

    const info = await transporter.sendMail(mailOptions);

    console.log("✅ Email sent:", info.response);

  } catch (error) {
    console.error("❌ Email error:", error.message);
  }
};

module.exports = { sendAlertEmail };