import {
  getUserConversations,
  getConversationById,
} from "./conversation.service.js";

import Joi from "joi";

const conversationIdSchema = Joi.object({
  conversationId: Joi.string()
    .pattern(/^[0-9a-fA-F]{24}$/)
    .required(),
});

export const getMyConversations = async (req, res) => {
  try {
    const conversations = await getUserConversations(req.user._id);

    return res.status(200).json({
      status: "success",
      results: conversations.length,
      data: { conversations },
    });
  } catch (error) {
    console.error("Get Conversations Error:", error);

    return res.status(500).json({
      status: "error",
      message: "Internal server error",
    });
  }
};

export const getConversation = async (req, res) => {
  try {
    const { error, value } = conversationIdSchema.validate(req.params);

    if (error) {
      return res.status(400).json({
        status: "fail",
        message: "Invalid conversation ID",
      });
    }

    const conversation = await getConversationById(
      req.user._id,
      value.conversationId,
    );

    return res.status(200).json({
      status: "success",
      data: { conversation },
    });
  } catch (error) {
    console.error("Get Conversation Error:", error);

    return res.status(error.statusCode || 500).json({
      status: "error",
      message: error.message || "Internal server error",
    });
  }
};
