import express from "express";

import authRouter from "../modules/auth/auth.routes.js";
import messageRouter from "../modules/message/message.routes.js";
import identityRequestRouter from "../modules/identityRequest/identityRequest.routes.js";
import conversationRouter from "../modules/conversation/conversation.routes.js";
import chatMessageRouter from "../modules/chatMessage/chatMessage.routes.js";
const router = express.Router();

router.get("/", (req, res) => {
  res.status(200).json({
    message: "Welcome to Saraha API",
    status: "success",
  });
});

router.use("/auth", authRouter);
router.use("/messages", messageRouter);
router.use("/identity-requests", identityRequestRouter);
router.use("/conversations", conversationRouter);
router.use("/conversations/:conversationId/messages", chatMessageRouter);
export default router;
