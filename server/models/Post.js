const mongoose = require("mongoose");
const CATEGORIES = require("../utils/categories");

const postSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxlength: 150,
    },

    content: {
      type: String,
      default: "",
      maxlength: 20000,
    },

    // A post can contain text, images, videos, or a combination.
    mediaType: {
      type: String,
      enum: ["article", "mixed"],
      default: "article",
      required: true,
    },

    // Stores all uploaded images/videos for the post.
    media: [
      {
        type: {
          type: String,
          enum: ["image", "video"],
          required: true,
        },
        url: {
          type: String,
          required: true,
        },
      },
    ],

    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    category: {
      type: String,
      enum: CATEGORIES,
      default: "Other",
    },

    tags: [
      {
        type: String,
        trim: true,
        lowercase: true,
      },
    ],

    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    bookmarks: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    commentsCount: {
      type: Number,
      default: 0,
    },

    views: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// Search index
postSchema.index({
  title: "text",
  content: "text",
  tags: "text",
});

postSchema.methods.toCardJSON = function (currentUserId) {
  return {
    _id: this._id,
    title: this.title,
    content: this.content,
    mediaType: this.mediaType,
    media: this.media,

    category: this.category,
    tags: this.tags,

    likeCount: this.likes.length,

    isLikedByMe: currentUserId
      ? this.likes.some(
          (id) => id.toString() === currentUserId.toString()
        )
      : false,

    bookmarkCount: this.bookmarks.length,

    isBookmarkedByMe: currentUserId
      ? this.bookmarks.some(
          (id) => id.toString() === currentUserId.toString()
        )
      : false,

    commentsCount: this.commentsCount,
    views: this.views,

    author: this.author,

    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

module.exports = mongoose.model("Post", postSchema);