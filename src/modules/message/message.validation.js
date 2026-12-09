import Joi from "joi";

export const sendMessageSchema = Joi.object({
  content: Joi.string().trim().min(1).max(1000).required(),
});

export const receiverIdSchema = Joi.object({
  receiverId: Joi.string()
    .pattern(/^[0-9a-fA-F]{24}$/)
    .required(),
});
