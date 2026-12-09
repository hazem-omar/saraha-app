import Joi from "joi";

export const conversationIdSchema = Joi.object({
  conversationId: Joi.string()
    .pattern(/^[0-9a-fA-F]{24}$/)
    .required(),
});

export const sendChatMessageSchema = Joi.object({
  content: Joi.string().trim().min(1).max(2000).required(),
});
