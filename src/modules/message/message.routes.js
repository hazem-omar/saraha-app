import express from "express";

import { sendMessage, getInbox } from "./message.controller.js";

import { authenticate } from "../../middlewares/auth.middleware.js";

const router = express.Router();

// All message routes require authentication
router.use(authenticate);

// Send anonymous message
router.post("/:receiverId", sendMessage);

// Get received messages
router.get("/inbox", getInbox);

export default router;
