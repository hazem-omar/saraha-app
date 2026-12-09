import Joi from "joi";

// Register Validation
export const registerSchema = Joi.object({
  username: Joi.string().trim().min(3).max(30).required(),

  email: Joi.string().trim().email().lowercase().required(),

  password: Joi.string().min(8).required(),

  confirmPassword: Joi.string().valid(Joi.ref("password")).required().messages({
    "any.only": "Confirm password must match password",
  }),
});

// Login Validation
export const loginSchema = Joi.object({
  email: Joi.string().trim().email().lowercase().required(),

  password: Joi.string().required(),
});

// Enable 2FA OTP Validation
export const verifyOTP2FASchema = Joi.object({
  code: Joi.string()
    .pattern(/^[0-9]{6}$/)
    .required(),
});

// Login 2FA OTP Validation
export const verifyLoginOTP2FASchema = Joi.object({
  email: Joi.string().trim().email().lowercase().required(),

  code: Joi.string()
    .pattern(/^[0-9]{6}$/)
    .required(),
});
