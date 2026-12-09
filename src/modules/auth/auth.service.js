import bcrypt from "bcrypt";
import User from "../../DB/models/user.model.js";
import jwt from "jsonwebtoken";
import { env } from "../../config/env.config.js";
import crypto from "crypto";
import OTP from "../../DB/models/otp.model.js";
import { sendOTPEmail } from "../../utils/email.util.js";

// OTP Configuration
const OTP_EXPIRY_MINUTES = 5;
const OTP_MAX_ATTEMPTS = 5;
const OTP_RESEND_COOLDOWN_SECONDS = 60;

// Generate a random 6-digit OTP
const generateOTP = () => {
  return crypto.randomInt(100000, 1000000).toString();
};

// Generate JWT
const generateToken = (userId) => {
  return jwt.sign({ sub: userId.toString() }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
  });
};

// Check OTP resend cooldown
const checkOtpCooldown = async (userId, purpose) => {
  const latestOTP = await OTP.findOne({
    userId,
    purpose,
  }).sort({ createdAt: -1 });

  if (!latestOTP) {
    return;
  }

  const elapsedSeconds = Math.floor(
    (Date.now() - latestOTP.createdAt.getTime()) / 1000,
  );

  const remainingSeconds = OTP_RESEND_COOLDOWN_SECONDS - elapsedSeconds;

  if (remainingSeconds > 0) {
    const error = new Error("Please wait before requesting another OTP");

    error.statusCode = 429;
    error.remainingSeconds = remainingSeconds;

    throw error;
  }
};

// Create and send OTP
const createAndSendOTP = async (user, purpose) => {
  // Prevent frequent OTP requests
  await checkOtpCooldown(user._id, purpose);

  const code = generateOTP();
  const codeHash = await bcrypt.hash(code, 10);

  // Invalidate previous unused OTPs
  await OTP.deleteMany({
    userId: user._id,
    purpose,
    usedAt: null,
  });

  // Save new OTP
  const otp = await OTP.create({
    userId: user._id,
    codeHash,
    purpose,
    expiresAt: new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000),
  });

  try {
    await sendOTPEmail(user.email, code);
  } catch (error) {
    // Remove OTP if email delivery fails
    await OTP.deleteOne({ _id: otp._id });
    throw error;
  }
};

// Verify OTP and consume it
const verifyOTP = async (userId, purpose, code) => {
  const otp = await OTP.findOne({
    userId,
    purpose,
    usedAt: null,
  }).sort({ createdAt: -1 });

  if (!otp || otp.expiresAt <= new Date()) {
    const error = new Error("OTP is invalid or expired");
    error.statusCode = 400;
    throw error;
  }

  if (otp.attempts >= OTP_MAX_ATTEMPTS) {
    const error = new Error(
      "Maximum OTP attempts reached. Request a new code.",
    );
    error.statusCode = 429;
    throw error;
  }

  const isCodeCorrect = await bcrypt.compare(code, otp.codeHash);

  if (!isCodeCorrect) {
    // Atomically increase incorrect attempts
    const updatedOTP = await OTP.findOneAndUpdate(
      {
        _id: otp._id,
        usedAt: null,
        expiresAt: { $gt: new Date() },
        attempts: { $lt: OTP_MAX_ATTEMPTS },
      },
      {
        $inc: { attempts: 1 },
      },
      { new: true },
    );

    if (!updatedOTP) {
      const error = new Error("OTP is invalid, expired, or already used");
      error.statusCode = 400;
      throw error;
    }

    const attemptsRemaining = OTP_MAX_ATTEMPTS - updatedOTP.attempts;

    if (updatedOTP.attempts >= OTP_MAX_ATTEMPTS) {
      // Invalidate OTP after the fifth incorrect attempt
      await OTP.updateOne(
        {
          _id: updatedOTP._id,
          usedAt: null,
        },
        {
          $set: { usedAt: new Date() },
        },
      );

      const error = new Error(
        "Maximum OTP attempts reached. Request a new code.",
      );
      error.statusCode = 429;
      error.attemptsRemaining = 0;

      throw error;
    }

    const error = new Error("Invalid verification code");
    error.statusCode = 400;
    error.attemptsRemaining = attemptsRemaining;

    throw error;
  }

  // Consume OTP only once
  const consumedOTP = await OTP.findOneAndUpdate(
    {
      _id: otp._id,
      usedAt: null,
      expiresAt: { $gt: new Date() },
      attempts: { $lt: OTP_MAX_ATTEMPTS },
    },
    {
      $set: { usedAt: new Date() },
    },
    { new: true },
  );

  if (!consumedOTP) {
    const error = new Error("OTP has already been used or expired");
    error.statusCode = 400;
    throw error;
  }

  return true;
};

// Register User
export const registerUser = async (userData) => {
  const { username, email, password } = userData;

  const existingUser = await User.findOne({ email });

  if (existingUser) {
    const error = new Error("Email already registered");
    error.statusCode = 409;
    throw error;
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const user = await User.create({
    username,
    email,
    password: hashedPassword,
  });

  const userObject = user.toObject();
  delete userObject.password;

  return userObject;
};

// Login User
export const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email });

  if (!user) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  const now = new Date();

  // Check account ban
  if (user.banExpiresAt && user.banExpiresAt > now) {
    const remainingSeconds = Math.ceil((user.banExpiresAt - now) / 1000);

    const error = new Error("Account temporarily locked. Try again later.");

    error.statusCode = 423;
    error.remainingSeconds = remainingSeconds;

    throw error;
  }

  // Reset expired ban
  if (user.banExpiresAt && user.banExpiresAt <= now) {
    user.failedLoginAttempts = 0;
    user.banExpiresAt = null;
  }

  const isPasswordCorrect = await bcrypt.compare(password, user.password);

  if (!isPasswordCorrect) {
    user.failedLoginAttempts += 1;

    if (user.failedLoginAttempts >= 5) {
      user.banExpiresAt = new Date(Date.now() + 5 * 60 * 1000);

      await user.save();

      const error = new Error(
        "Too many failed attempts. Account locked for 5 minutes.",
      );

      error.statusCode = 423;
      error.remainingSeconds = 300;

      throw error;
    }

    await user.save();

    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    error.attemptsRemaining = 5 - user.failedLoginAttempts;

    throw error;
  }

  // Successful password verification
  user.failedLoginAttempts = 0;
  user.banExpiresAt = null;
  await user.save();

  // Require OTP if 2FA is enabled
  if (user.isTwoFactorEnabled) {
    await createAndSendOTP(user, "login-2fa");

    return {
      requiresTwoFactor: true,
      message: "Verification code sent to your email",
    };
  }

  // Issue JWT directly if 2FA is disabled
  const token = generateToken(user._id);

  return {
    requiresTwoFactor: false,
    user: {
      id: user._id,
      username: user.username,
      email: user.email,
    },
    token,
  };
};

// Request to Enable 2FA
export const requestEnable2FA = async (userId) => {
  const user = await User.findById(userId);

  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  if (user.isTwoFactorEnabled) {
    const error = new Error("Two-factor authentication is already enabled");
    error.statusCode = 409;
    throw error;
  }

  await createAndSendOTP(user, "enable-2fa");

  return {
    message: "Verification code sent to your email",
  };
};

// Verify Enable 2FA OTP
export const verifyEnable2FA = async (userId, code) => {
  await verifyOTP(userId, "enable-2fa", code);

  await User.findByIdAndUpdate(userId, {
    isTwoFactorEnabled: true,
  });

  return {
    message: "Two-factor authentication enabled successfully",
  };
};

// Verify Login 2FA OTP
export const verifyLogin2FA = async ({ email, code }) => {
  const user = await User.findOne({ email });

  if (!user || !user.isTwoFactorEnabled) {
    const error = new Error("Invalid verification request");
    error.statusCode = 400;
    throw error;
  }

  await verifyOTP(user._id, "login-2fa", code);

  // Issue JWT only after successful OTP verification
  const token = generateToken(user._id);

  return {
    user: {
      id: user._id,
      username: user.username,
      email: user.email,
    },
    token,
  };
};
