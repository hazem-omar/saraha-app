import mongoose from "mongoose";

const conversationSchema = new mongoose.Schema(
  {
    identityRequestId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "IdentityRequest",
      required: true,
      unique: true,
    },

    originalMessageId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Message",
      required: true,
    },

    participantIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },
    ],
  },
  { timestamps: true },
);

conversationSchema.index({
  participantIds: 1,
  updatedAt: -1,
});

const Conversation = mongoose.model("Conversation", conversationSchema);

export default Conversation;
