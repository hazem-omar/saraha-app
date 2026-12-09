import Joi from "joi";

export const messageIdSchema = Joi.object({
  messageId: Joi.string()
    .pattern(/^[0-9a-fA-F]{24}$/)
    .required(),
});

export const requestIdSchema = Joi.object({
  requestId: Joi.string()
    .pattern(/^[0-9a-fA-F]{24}$/)
    .required(),
});

export const respondRequestSchema = Joi.object({
  status: Joi.string().valid("accepted", "rejected").required(),
});
