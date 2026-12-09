import {
  registerUser,
  loginUser,
  requestEnable2FA,
  verifyEnable2FA,
  verifyLogin2FA,
} from "./auth.service.js";

import {
  registerSchema,
  loginSchema,
  verifyOTP2FASchema,
  verifyLoginOTP2FASchema,
} from "./auth.validation.js";

// Reusable error response
const sendErrorResponse = (res, error) => {
  return res.status(error.statusCode || 500).json({
    status: "error",
    message: error.message || "Internal server error",

    ...(error.attemptsRemaining !== undefined && {
      attemptsRemaining: error.attemptsRemaining,
    }),

    ...(error.remainingSeconds !== undefined && {
      remainingSeconds: error.remainingSeconds,
    }),
  });
};

// Register
export const register = async (req, res) => {
  try {
    const { error, value } = registerSchema.validate(req.body);

    if (error) {
      return res.status(400).json({
        status: "fail",
        message: error.details[0].message,
      });
    }

    const user = await registerUser(value);

    return res.status(201).json({
      status: "success",
      message: "User registered successfully",
      data: { user },
    });
  } catch (error) {
    return sendErrorResponse(res, error);
  }
};

// Login
export const login = async (req, res) => {
  try {
    const { error, value } = loginSchema.validate(req.body);

    if (error) {
      return res.status(400).json({
        status: "fail",
        message: error.details[0].message,
      });
    }

    const result = await loginUser(value);

    return res.status(200).json({
      status: "success",
      message: result.requiresTwoFactor
        ? "OTP verification required"
        : "Login successful",
      data: result,
    });
  } catch (error) {
    return sendErrorResponse(res, error);
  }
};

// Get Current User
export const getMe = async (req, res) => {
  return res.status(200).json({
    status: "success",
    data: {
      user: req.user,
    },
  });
};

// Request to Enable 2FA
export const enable2FA = async (req, res) => {
  try {
    const result = await requestEnable2FA(req.user._id);

    return res.status(200).json({
      status: "success",
      ...result,
    });
  } catch (error) {
    return sendErrorResponse(res, error);
  }
};

// Confirm Enable 2FA
export const confirmEnable2FA = async (req, res) => {
  try {
    const { error, value } = verifyOTP2FASchema.validate(req.body);

    if (error) {
      return res.status(400).json({
        status: "fail",
        message: error.details[0].message,
      });
    }

    const result = await verifyEnable2FA(req.user._id, value.code);

    return res.status(200).json({
      status: "success",
      ...result,
    });
  } catch (error) {
    console.error("Confirm Enable 2FA Error:", error);
    return sendErrorResponse(res, error);
  }
};

// Confirm Login 2FA
export const confirmLogin2FA = async (req, res) => {
  try {
    const { error, value } = verifyLoginOTP2FASchema.validate(req.body);

    if (error) {
      return res.status(400).json({
        status: "fail",
        message: error.details[0].message,
      });
    }

    const result = await verifyLogin2FA(value);

    return res.status(200).json({
      status: "success",
      message: "Login successful",
      data: result,
    });
  } catch (error) {
    console.error("Confirm Login 2FA Error:", error);
    return sendErrorResponse(res, error);
  }
};
