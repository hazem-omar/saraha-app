import Conversation from "../../DB/models/conversation.model.js";

export const getUserConversations = async (userId) => {
  const conversations = await Conversation.find({
    participantIds: userId,
  })
    .populate("participantIds", "username email")
    .populate("originalMessageId", "content createdAt")
    .sort({ updatedAt: -1 })
    .lean();

  return conversations.map((conversation) => ({
    id: conversation._id,
    participants: conversation.participantIds,
    originalMessage: conversation.originalMessageId,
    createdAt: conversation.createdAt,
    updatedAt: conversation.updatedAt,
  }));
};

export const getConversationById = async (userId, conversationId) => {
  const conversation = await Conversation.findOne({
    _id: conversationId,
    participantIds: userId,
  })
    .populate("participantIds", "username email")
    .populate("originalMessageId", "content createdAt")
    .lean();

  if (!conversation) {
    const error = new Error("Conversation not found");
    error.statusCode = 404;
    throw error;
  }

  return {
    id: conversation._id,
    participants: conversation.participantIds,
    originalMessage: conversation.originalMessageId,
    createdAt: conversation.createdAt,
    updatedAt: conversation.updatedAt,
  };
};
