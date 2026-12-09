import { sendAnonymousMessage, getInboxMessages } from "./message.service.js";

import { sendMessageSchema, receiverIdSchema } from "./message.validation.js";

// Send Anonymous Message
export const sendMessage = async (req, res) => {
  try {
    const { error: paramsError, value: paramsValue } =
      receiverIdSchema.validate(req.params);

    if (paramsError) {
      return res.status(400).json({
        status: "fail",
        message: "Invalid receiver ID",
      });
    }

    const { error, value } = sendMessageSchema.validate(req.body);

    if (error) {
      return res.status(400).json({
        status: "fail",
        message: error.details[0].message,
      });
    }

    const message = await sendAnonymousMessage(
      req.user._id,
      paramsValue.receiverId,
      value.content,
    );

    return res.status(201).json({
      status: "success",
      message: "Anonymous message sent successfully",
      data: {
        message,
      },
    });
  } catch (error) {
    console.error("Send Message Error:", error);

    return res.status(error.statusCode || 500).json({
      status: "error",
      message: error.message || "Internal server error",
    });
  }
};

// Get Received Messages
export const getInbox = async (req, res) => {
  try {
    const messages = await getInboxMessages(req.user._id);

    return res.status(200).json({
      status: "success",
      results: messages.length,
      data: {
        messages,
      },
    });
  } catch (error) {
    console.error("Get Inbox Error:", error);

    return res.status(error.statusCode || 500).json({
      status: "error",
      message: error.message || "Internal server error",
    });
  }
};
