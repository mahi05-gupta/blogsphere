
const express = require("express");

const { uploadAvatar } = require("../middleware/uploadMiddleware");

const {
  getUserProfile,
  searchUsers,
  updateProfile,
  toggleFollow,
  getFollowers,
  getFollowing,
  getSavedPosts,
  getRecommendations,
  getMyStats,
  getMyActivity,
} = require("../controllers/userController");

const {
  protect,
  optionalAuth,
} = require("../middleware/authMiddleware");

const router = express.Router();

// Saved posts
router.get("/me/bookmarks", protect, getSavedPosts);

// AI recommendations
router.get("/me/recommendations", protect, getRecommendations);

// Dashboard stats
router.get("/me/stats", protect, getMyStats);

// Dashboard recent activity
router.get("/me/activity", protect, getMyActivity);

// Search users
router.get("/search", optionalAuth, searchUsers);

// Update own profile
router.put(
  "/profile",
  protect,
  uploadAvatar.single("avatar"),
  updateProfile
);

// Follow / unfollow
router.post("/:id/follow", protect, toggleFollow);

// Followers list
router.get("/:id/followers", optionalAuth, getFollowers);

// Following list
router.get("/:id/following", optionalAuth, getFollowing);

// Public user profile (keep this last)
router.get("/:id", optionalAuth, getUserProfile);

module.exports = router;
