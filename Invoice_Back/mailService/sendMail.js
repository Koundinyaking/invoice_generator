const nodemailer = require("nodemailer");

const sendEmail = (receiver, otp) => {
    const user = process.env.MAIL_USER;
    const pass = process.env.MAIL_PASS;

    // Email is optional in local/dev setups. Skip gracefully if not configured.
    if (!user || !pass) {
        console.log(`[mail] MAIL_USER/MAIL_PASS not set. OTP for ${receiver} is: ${otp}`);
        return;
    }

    const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: { user, pass },
    });

    const mail = {
        from: user,
        to: receiver,
        subject: "Otp for forgot password.",
        text: `You requested otp ${otp} for the forgotten password.`,
    };

    transporter.sendMail(mail, (err, info) => {
        if (err) {
            console.log("Error while sending the mail: ", err.message);
        } else {
            console.log("Email has been sent: ", info.response);
        }
    });
};

module.exports = sendEmail;
