import Message from "../../DB/models/message.model.js";
import IdentityRequest from "../../DB/models/identityRequest.model.js";
import User from "../../DB/models/user.model.js";
import Conversation from "../../DB/models/conversation.model.js";
export const createIdentityRequest = async (requesterId, messageId) => {
  const message = await Message.findById(messageId);

  if (!message) {
    const error = new Error("Message not found");
    error.statusCode = 404;
    throw error;
  }

  // Only the receiver can request the sender's identity.
  if (message.receiverId.toString() !== requesterId.toString()) {
    const error = new Error("You are not allowed to request this identity");
    error.statusCode = 403;
    throw error;
  }

  const existingRequest = await IdentityRequest.findOne({ messageId });

  if (existingRequest) {
    const error = new Error(
      "An identity request already exists for this message",
    );
    error.statusCode = 409;
    throw error;
  }

  try {
    const request = await IdentityRequest.create({
      messageId,
      requesterId,
      senderId: message.senderId,
    });

    return {
      id: request._id,
      messageId: request.messageId,
      status: request.status,
      createdAt: request.createdAt,
    };
  } catch (error) {
    // Handles duplicate requests, including concurrent requests.
    if (error.code === 11000) {
      const duplicateError = new Error(
        "An identity request already exists for this message",
      );
      duplicateError.statusCode = 409;
      throw duplicateError;
    }

    throw error;
  }
};

export const getIncomingIdentityRequests = async (senderId) => {
  const requests = await IdentityRequest.find({ senderId })
    .populate("requesterId", "username email")
    .populate("messageId", "content createdAt")
    .sort({ createdAt: -1 })
    .lean();

  return requests.map((request) => ({
    id: request._id,
    status: request.status,
    requester: request.requesterId,
    message: request.messageId,
    createdAt: request.createdAt,
  }));
};

export const respondToIdentityRequest = async (senderId, requestId, status) => {
  const request = await IdentityRequest.findOneAndUpdate(
    {
      _id: requestId,
      senderId,
      status: "pending",
    },
    {
      $set: { status },
    },
    {
      new: true,
      runValidators: true,
    },
  );

  if (!request) {
    const error = new Error("Identity request not found or already answered");
    error.statusCode = 404;
    throw error;
  }

  let conversation = null;

  if (status === "accepted") {
    try {
      conversation = await Conversation.findOneAndUpdate(
        {
          identityRequestId: request._id,
        },
        {
          $setOnInsert: {
            identityRequestId: request._id,
            originalMessageId: request.messageId,
            participantIds: [request.requesterId, request.senderId],
          },
        },
        {
          new: true,
          upsert: true,
          runValidators: true,
          setDefaultsOnInsert: true,
        },
      );
    } catch (error) {
      if (error.code === 11000) {
        conversation = await Conversation.findOne({
          identityRequestId: request._id,
        });
      } else {
        throw error;
      }
    }
  }

  return {
    request: {
      id: request._id,
      status: request.status,
      updatedAt: request.updatedAt,
    },
    conversation: conversation
      ? {
          id: conversation._id,
          originalMessageId: conversation.originalMessageId,
          participantIds: conversation.participantIds,
          createdAt: conversation.createdAt,
        }
      : null,
  };
};

export const getIdentityRequestStatus = async (requesterId, messageId) => {
  const request = await IdentityRequest.findOne({
    requesterId,
    messageId,
  }).lean();

  if (!request) {
    const error = new Error("Identity request not found");
    error.statusCode = 404;
    throw error;
  }

  const result = {
    id: request._id,
    status: request.status,
    createdAt: request.createdAt,
  };

  // Reveal the sender's identity only after acceptance.
 if (request.status === "accepted") {
   const sender = await User.findById(request.senderId)
     .select("username email")
     .lean();

   result.sender = sender;
 }

  return result;
};
