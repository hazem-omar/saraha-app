import nodemailer from "nodemailer";
import { env } from "../config/env.config.js";

const transporter = nodemailer.createTransport({
  host: env.EMAIL_HOST,
  port: env.EMAIL_PORT,
  secure: env.EMAIL_PORT === 465,
  auth: {
    user: env.EMAIL_USER,
    pass: env.EMAIL_PASS,
  },
});

export const sendOTPEmail = async (email, code) => {
  await transporter.sendMail({
    from: `"Saraha App" <${env.EMAIL_USER}>`,
    to: email,
    subject: "Your Saraha verification code",
    text: `Your verification code is ${code}. It expires in 5 minutes.`,
    html: `
            <h2>Saraha Verification</h2>
            <p>Your verification code is:</p>
            <h1>${code}</h1>
            <p>This code expires in 5 minutes.</p>
            <p>If you did not request this code, ignore this email.</p>
        `,
  });
};
