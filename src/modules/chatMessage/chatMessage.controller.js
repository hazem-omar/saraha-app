import { sendChatMessage, getChatMessages } from "./chatMessage.service.js";

import {
  conversationIdSchema,
  sendChatMessageSchema,
} from "./chatMessage.validation.js";

// Send Message
export const sendMessage = async (req, res) => {
  try {
    const { error: paramsError, value: paramsValue } =
      conversationIdSchema.validate(req.params);

    if (paramsError) {
      return res.status(400).json({
        status: "fail",
        message: "Invalid conversation ID",
      });
    }

    const { error, value } = sendChatMessageSchema.validate(req.body);

    if (error) {
      return res.status(400).json({
        status: "fail",
        message: error.details[0].message,
      });
    }

    const message = await sendChatMessage(
      req.user._id,
      paramsValue.conversationId,
      value.content,
    );

    return res.status(201).json({
      status: "success",
      message: "Chat message sent successfully",
      data: { message },
    });
  } catch (error) {
    console.error("Send Chat Message Error:", error);

    return res.status(error.statusCode || 500).json({
      status: "error",
      message: error.message || "Internal server error",
    });
  }
};

// Get Messages
export const getMessages = async (req, res) => {
  try {
    const { error, value } = conversationIdSchema.validate(req.params);

    if (error) {
      return res.status(400).json({
        status: "fail",
        message: "Invalid conversation ID",
      });
    }

    const messages = await getChatMessages(req.user._id, value.conversationId);

    return res.status(200).json({
      status: "success",
      results: messages.length,
      data: { messages },
    });
  } catch (error) {
    console.error("Get Chat Messages Error:", error);

    return res.status(error.statusCode || 500).json({
      status: "error",
      message: error.message || "Internal server error",
    });
  }
};
