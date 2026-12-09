import express from "express";

import { sendMessage, getMessages } from "./chatMessage.controller.js";

import { authenticate } from "../../middlewares/auth.middleware.js";

const router = express.Router();

router.use(authenticate);

router.post("/", sendMessage);
router.get("/", getMessages);

export default router;
