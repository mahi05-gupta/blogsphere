const mongoose = require("mongoose");

// Powers both the notification bell/panel AND the Dashboard's "Recent
// Activity" feed — one collection, logged at the moment each event
// happens (see toggleLike, createComment, toggleFollow). Nothing here is
// inferred or backfilled after the fact.
const notificationSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["like", "comment", "follow"],
      required: true,
    },

    // Who performed the action (the liker / commenter / new follower)
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Who should see this notification
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Present for "like" and "comment", omitted for "follow".
    post: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Post",
    },

    // Present only for "comment" notifications.
    comment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Comment",
    },

    // Ready-to-display text, built once at creation time (e.g. "Rahul
    // started following you.") so the client doesn't need to reconstruct
    // it from populated fields.
    message: {
      type: String,
      required: true,
    },

    read: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

notificationSchema.index({ recipient: 1, createdAt: -1 });
notificationSchema.index({ recipient: 1, read: 1 });

module.exports = mongoose.model("Notification", notificationSchema);