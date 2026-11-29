const express = require("express");
const {
  getPostComments,
  createComment,
  updateComment,
  deleteComment,
} = require("../controllers/commentController");
const { protect, optionalAuth } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/posts/:postId/comments", optionalAuth, getPostComments);
router.post("/posts/:postId/comments", protect, createComment);
router.put("/comments/:id", protect, updateComment);
router.delete("/comments/:id", protect, deleteComment);

module.exports = router;