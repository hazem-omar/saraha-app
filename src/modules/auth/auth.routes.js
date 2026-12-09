import express from "express";

import {
  register,
  login,
  getMe,
  enable2FA,
  confirmEnable2FA,
  confirmLogin2FA,
} from "./auth.controller.js";

import { authenticate } from "../../middlewares/auth.middleware.js";

const router = express.Router();

// Authentication
router.post("/register", register);
router.post("/login", login);

// Login 2FA verification
router.post("/login/verify-2fa", confirmLogin2FA);

// Protected routes
router.get("/me", authenticate, getMe);

router.post("/2fa/enable", authenticate, enable2FA);
router.post("/2fa/enable/verify", authenticate, confirmEnable2FA);

export default router;
