import ChatMessage from "../../DB/models/chatMessage.model.js";
import Conversation from "../../DB/models/conversation.model.js";

const checkConversationAccess = async (userId, conversationId) => {
  const conversation = await Conversation.findOne({
    _id: conversationId,
    participantIds: userId,
  });

  if (!conversation) {
    const error = new Error("Conversation not found");
    error.statusCode = 404;
    throw error;
  }

  return conversation;
};

// Send Chat Message
export const sendChatMessage = async (senderId, conversationId, content) => {
  const conversation = await checkConversationAccess(senderId, conversationId);

  const chatMessage = await ChatMessage.create({
    conversationId,
    senderId,
    content,
  });

  // Update conversation activity.
  conversation.updatedAt = new Date();
  await conversation.save();

  return {
    id: chatMessage._id,
    conversationId: chatMessage.conversationId,
    sender: {
      id: senderId,
    },
    content: chatMessage.content,
    createdAt: chatMessage.createdAt,
  };
};

// Get Conversation Messages
export const getChatMessages = async (userId, conversationId) => {
  await checkConversationAccess(userId, conversationId);

  const messages = await ChatMessage.find({
    conversationId,
  })
    .populate("senderId", "username")
    .sort({ createdAt: 1 })
    .lean();

  return messages.map((message) => ({
    id: message._id,
    sender: message.senderId
      ? {
          id: message.senderId._id,
          username: message.senderId.username,
        }
      : null,
    content: message.content,
    createdAt: message.createdAt,
  }));
};
