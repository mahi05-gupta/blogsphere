const Comment = require("../models/Comment");
const Post = require("../models/Post");
const Notification = require("../models/Notification");

// @route  GET /api/posts/:postId/comments
const getPostComments = async (req, res, next) => {
  try {
    const comments = await Comment.find({ post: req.params.postId })
      .sort({ createdAt: -1 })
      .populate("user", "name profilePic");

    return res.status(200).json({
      success: true,
      message: "Comments fetched",
      data: comments,
    });
  } catch (err) {
    next(err);
  }
};

// @route  POST /api/posts/:postId/comments
const createComment = async (req, res, next) => {
  try {
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: "Comment can't be empty.",
      });
    }

    const post = await Post.findById(req.params.postId);
    if (!post) {
      return res.status(404).json({ success: false, message: "Post not found" });
    }

    const comment = await Comment.create({
      post: post._id,
      user: req.user._id,
      text: text.trim(),
    });

    await comment.populate("user", "name profilePic");

    post.commentsCount += 1;
    await post.save();

    // Log a notification — skip when commenting on your own post.
    if (post.author.toString() !== req.user._id.toString()) {
      Notification.create({
        type: "comment",
        sender: req.user._id,
        recipient: post.author,
        post: post._id,
        comment: comment._id,
        message: `${req.user.name} commented on your post "${post.title}".`,
      }).catch((err) => console.error("NOTIFICATION ERROR (comment):", err));
    }

    return res.status(201).json({
      success: true,
      message: "Comment added",
      data: comment,
    });
  } catch (err) {
    next(err);
  }
};

// @route  PUT /api/comments/:id
const updateComment = async (req, res, next) => {
  try {
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: "Comment can't be empty.",
      });
    }

    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({ success: false, message: "Comment not found" });
    }

    if (comment.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You can only edit your own comments.",
      });
    }

    comment.text = text.trim();
    await comment.save();
    await comment.populate("user", "name profilePic");

    return res.status(200).json({
      success: true,
      message: "Comment updated",
      data: comment,
    });
  } catch (err) {
    next(err);
  }
};

// @route  DELETE /api/comments/:id
const deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({ success: false, message: "Comment not found" });
    }

    if (comment.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You can only delete your own comments.",
      });
    }

    await comment.deleteOne();

    await Post.findByIdAndUpdate(comment.post, {
      $inc: { commentsCount: -1 },
    });

    return res.status(200).json({
      success: true,
      message: "Comment deleted",
      data: { _id: req.params.id },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getPostComments, createComment, updateComment, deleteComment };