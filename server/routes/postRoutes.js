const express = require("express");
const {
  createPost,
  getPosts,
  getPostById,
  updatePost,
  deletePost,
  toggleLike,
  toggleBookmark,
} = require("../controllers/postController");
const { protect, optionalAuth } = require("../middleware/authMiddleware");
const { uploadMedia } = require("../middleware/uploadMiddleware");

const router = express.Router();

router.get("/", optionalAuth, getPosts);
router.get("/:id", optionalAuth, getPostById);
router.post("/", protect, uploadMedia, createPost);
router.put("/:id", protect, uploadMedia, updatePost);
router.delete("/:id", protect, deletePost);
router.post("/:id/like", protect, toggleLike);
router.post("/:id/bookmark", protect, toggleBookmark);

module.exports = router;