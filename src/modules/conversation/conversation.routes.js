import express from "express";

import {
  getMyConversations,
  getConversation,
} from "./conversation.controller.js";

import { authenticate } from "../../middlewares/auth.middleware.js";

const router = express.Router();

router.use(authenticate);

router.get("/", getMyConversations);

router.get("/:conversationId", getConversation);

export default router;
