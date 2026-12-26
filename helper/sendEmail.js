const dotenv = require("dotenv");
dotenv.config();

const sendVerificationEmail = async (toEmail, firstName, code) => {
  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      accept: "application/json",
      "api-key": process.env.BREVO_API_KEY,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      sender: {
        name: process.env.SENDER_NAME,
        email: process.env.SENDER_EMAIL,
      },
      to: [{ email: toEmail, name: firstName }],
      subject: "Verify Your Library Account",
      htmlContent: `
        <h2>Welcome to the Library, ${firstName}!</h2>
        <p>Your email verification code is:</p>
        <h1 style="letter-spacing: 4px;">${code}</h1>
        <p>This code expires in 15 minutes.</p>
      `,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || "Failed to send verification email");
  }
};

module.exports = sendVerificationEmail;
