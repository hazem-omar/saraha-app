
import Message from "../../DB/models/message.model.js";
import User from "../../DB/models/user.model.js";

// Send Anonymous Message
export const sendAnonymousMessage = async (senderId, receiverId, content) => {
  // Check whether receiver exists
  const receiver = await User.findById(receiverId);

  if (!receiver) {
    const error = new Error("Receiver not found");
    error.statusCode = 404;
    throw error;
  }

  // Prevent sending a message to yourself
  if (senderId.toString() === receiverId) {
    const error = new Error("You cannot send a message to yourself");
    error.statusCode = 400;
    throw error;
  }

  // Create message
  const message = await Message.create({
    senderId,
    receiverId,
    content,
  });

  // Never expose senderId to the receiver
  return {
    id: message._id,
    content: message.content,
    createdAt: message.createdAt,
  };
};

// Get Received Messages
export const getInboxMessages = async (userId) => {
  const messages = await Message.find({
    receiverId: userId,
  })
    .select("content createdAt")
    .sort({ createdAt: -1 })
    .lean();

  return messages.map((message) => ({
    id: message._id,
    content: message.content,
    createdAt: message.createdAt,
  }));
};
