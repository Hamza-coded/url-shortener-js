import nodemailer from "nodemailer";
// import transporter from "../config/mail.js";
import fs from "node:fs/promises";
import path from "node:path";
import dotenv from "dotenv/config"
const transporter = nodemailer.createTransport({
  host: "sandbox.smtp.mailtrap.io",
  port: process.env.MAILTRAP_PORT,
  secure: false, 
  auth: {
    user: process.env.MAILTRAP_USERNAME,
    pass: process.env.MAILTRAP_PASSWORD,
  },
});



export const sendVerificationEmail = async (email, name, otp) => {

    const templatePath = path.join(
        import.meta.dirname,
        "../templates/otpSend.html"
    );

    let html = await fs.readFile(templatePath, "utf-8");

    html = html
        .replaceAll("{{name}}", name)
        .replaceAll("{{otp}}", otp);

    const info = await transporter.sendMail({
        from: "hamza12577a@gmail.com",
        to: email,
        subject: "Verify your email - Linkly",
        html,
    });

    return info;
};

// sendVerificationEmail("hamza561810@gmail.com","hamza","1234567")