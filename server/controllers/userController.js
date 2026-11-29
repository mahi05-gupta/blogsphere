const fs = require("fs");
const path = require("path");
const User = require("../models/User");
const Post = require("../models/Post");
const Notification = require("../models/Notification");

const {
  getRecommendationsForInterests,
} = require("../services/recommendationService");

// =====================================================
// REMOVE UPLOADED FILE
// =====================================================

const removeFile = (filePath) => {
  if (!filePath) return;

  try {
    // filePath is normally like:
    // /uploads/profile-123.jpg

    const cleanPath = filePath.replace(/^[/\\]+/, "");

    const absolutePath = path.join(
      __dirname,
      "..",
      cleanPath
    );

    if (fs.existsSync(absolutePath)) {
      fs.unlink(absolutePath, (err) => {
        if (err) {
          console.error(
            "FAILED TO REMOVE FILE:",
            absolutePath,
            err.message
          );
        }
      });
    }
  } catch (err) {
    console.error("REMOVE FILE ERROR:", err);
  }
};

// =====================================================
// GET USER PROFILE
// =====================================================

const getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const postsCount = await Post.countDocuments({
      author: user._id,
    });

    const isFollowedByMe = req.user
      ? user.followers.some(
          (id) =>
            id.toString() === req.user._id.toString()
        )
      : false;

    return res.status(200).json({
      success: true,
      message: "Profile fetched",
      data: {
        ...user.toPublicJSON(),
        postsCount,
        isFollowedByMe,
      },
    });
  } catch (err) {
    next(err);
  }
};

// =====================================================
// SEARCH USERS
// =====================================================

const searchUsers = async (req, res, next) => {
  try {
    const query = (req.query.q || "").trim();

    if (!query) {
      return res.status(200).json({
        success: true,
        data: [],
      });
    }

    const users = await User.find({
      name: {
        $regex: query,
        $options: "i",
      },
    })
      .select("_id name profilePic bio")
      .sort({ name: 1 })
      .limit(10);

    return res.status(200).json({
      success: true,
      data: users,
    });
  } catch (err) {
    next(err);
  }
};

// =====================================================
// UPDATE MY PROFILE
// =====================================================

const updateProfile = async (req, res, next) => {
  try {
    console.log("");
    console.log("========================================");
    console.log("PROFILE UPDATE REQUEST");
    console.log("========================================");

    console.log("USER ID:", req.user?._id);
    console.log("BODY:", req.body);

    console.log(
      "REQ.FILE:",
      req.file
        ? {
            fieldname: req.file.fieldname,
            originalname: req.file.originalname,
            filename: req.file.filename,
            mimetype: req.file.mimetype,
            size: req.file.size,
            path: req.file.path,
          }
        : "NO FILE RECEIVED"
    );

    const {
      name,
      bio,
      location,
      interests,
    } = req.body;

    const user = await User.findById(req.user._id);

    if (!user) {
      console.log("USER NOT FOUND");

      if (req.file) {
        removeFile(`/uploads/${req.file.filename}`);
      }

      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    console.log("CURRENT PROFILE PIC:", user.profilePic);

    // =================================================
    // NAME
    // =================================================

    if (name !== undefined && name.trim()) {
      user.name = name.trim();
    }

    // =================================================
    // BIO
    // =================================================

    if (bio !== undefined) {
      user.bio = bio.trim();
    }

    // =================================================
    // LOCATION
    // =================================================

    if (location !== undefined) {
      user.location = location.trim();
    }

    // =================================================
    // INTERESTS
    // =================================================

    if (interests !== undefined) {
      let parsedInterests = interests;

      if (typeof interests === "string") {
        try {
          parsedInterests = JSON.parse(interests);
        } catch (err) {
          console.error(
            "INTERESTS JSON PARSE ERROR:",
            err.message
          );

          parsedInterests = [];
        }
      }

      if (!Array.isArray(parsedInterests)) {
        parsedInterests = [];
      }

      user.interests = {
        categories: parsedInterests,
        tags: user.interests?.tags || [],
      };
    }

    // =================================================
    // PROFILE PICTURE
    // =================================================

    if (req.file) {
      console.log("");
      console.log("PROFILE IMAGE UPLOAD DETECTED");
      console.log(
        "NEW FILE:",
        req.file.filename
      );

      // Remove old profile picture
      if (user.profilePic) {
        console.log(
          "REMOVING OLD PROFILE PIC:",
          user.profilePic
        );

        removeFile(user.profilePic);
      }

      // Save new profile picture path
      user.profilePic = `/uploads/${req.file.filename}`;

      console.log(
        "NEW PROFILE PIC PATH:",
        user.profilePic
      );
    } else {
      console.log(
        "WARNING: NO PROFILE IMAGE RECEIVED"
      );
    }

    // =================================================
    // SAVE USER
    // =================================================

    await user.save();

    console.log("");
    console.log("USER SAVED SUCCESSFULLY");
    console.log(
      "DATABASE PROFILE PIC:",
      user.profilePic
    );
    console.log("USER ID:", user._id);
    console.log("========================================");
    console.log("");

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: user.toPublicJSON(),
    });
  } catch (err) {
    console.error("");
    console.error("========================================");
    console.error("PROFILE UPDATE ERROR");
    console.error("========================================");
    console.error(err);
    console.error("========================================");
    console.error("");

    if (req.file) {
      removeFile(`/uploads/${req.file.filename}`);
    }

    next(err);
  }
};

// =====================================================
// FOLLOW / UNFOLLOW
// =====================================================

const toggleFollow = async (req, res, next) => {
  try {
    const targetId = req.params.id;

    if (targetId === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: "You can't follow yourself.",
      });
    }

    const targetUser = await User.findById(targetId);

    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const currentUser = await User.findById(
      req.user._id
    );

    const alreadyFollowing =
      targetUser.followers.some(
        (id) =>
          id.toString() === req.user._id.toString()
      );

    if (alreadyFollowing) {
      targetUser.followers =
        targetUser.followers.filter(
          (id) =>
            id.toString() !==
            req.user._id.toString()
        );

      currentUser.following =
        currentUser.following.filter(
          (id) =>
            id.toString() !== targetId
        );
    } else {
      targetUser.followers.push(
        req.user._id
      );

      currentUser.following.push(
        targetId
      );
    }

    await targetUser.save();
    await currentUser.save();

    // Log a notification only when FOLLOWING (not unfollowing).
    if (!alreadyFollowing) {
      Notification.create({
        type: "follow",
        sender: req.user._id,
        recipient: targetUser._id,
        message: `${req.user.name} started following you.`,
      }).catch((err) => console.error("NOTIFICATION ERROR (follow):", err));
    }

    return res.status(200).json({
      success: true,
      message: alreadyFollowing
        ? "Unfollowed"
        : "Followed",
      data: targetUser.toPublicJSON(),
    });
  } catch (err) {
    next(err);
  }
};

// =====================================================
// GET FOLLOWERS LIST
// =====================================================

const getFollowers = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).populate(
      "followers",
      "name profilePic bio"
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Followers fetched",
      data: user.followers.map((f) => ({
        _id: f._id,
        name: f.name,
        profilePic: f.profilePic,
        bio: f.bio,
      })),
    });
  } catch (err) {
    next(err);
  }
};

// =====================================================
// GET FOLLOWING LIST
// =====================================================

const getFollowing = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).populate(
      "following",
      "name profilePic bio"
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Following fetched",
      data: user.following.map((f) => ({
        _id: f._id,
        name: f.name,
        profilePic: f.profilePic,
        bio: f.bio,
      })),
    });
  } catch (err) {
    next(err);
  }
};

// =====================================================
// GET SAVED POSTS
// =====================================================

const getSavedPosts = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 12,
    } = req.query;

    const pageNum = Math.max(
      parseInt(page, 10) || 1,
      1
    );

    const limitNum = Math.min(
      Math.max(
        parseInt(limit, 10) || 12,
        1
      ),
      50
    );

    const filter = {
      bookmarks: req.user._id,
    };

    const [posts, total] =
      await Promise.all([
        Post.find(filter)
          .sort({ createdAt: -1 })
          .skip(
            (pageNum - 1) * limitNum
          )
          .limit(limitNum)
          .populate(
            "author",
            "name profilePic"
          ),

        Post.countDocuments(filter),
      ]);

    return res.status(200).json({
      success: true,
      message: "Saved posts fetched",
      data: {
        posts: posts.map((p) =>
          p.toCardJSON(req.user._id)
        ),

        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages: Math.ceil(
            total / limitNum
          ),
        },
      },
    });
  } catch (err) {
    next(err);
  }
};

// =====================================================
// GET REAL EXTERNAL RECOMMENDATIONS
// =====================================================

const getRecommendations = async (
  req,
  res,
  next
) => {
  try {
    const user = await User.findById(
      req.user._id
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const interests =
      user.interests?.categories || [];

    if (!interests.length) {
      return res.status(200).json({
        success: true,
        data: [],
      });
    }

    let recommendations;

    try {
      recommendations =
        await getRecommendationsForInterests(
          interests
        );
    } catch (recError) {
      console.error(
        "GET RECOMMENDATIONS FAILED:",
        recError.message || recError
      );

      return res.status(502).json({
        success: false,
        message:
          "Couldn't fetch recommendations right now. Check the server logs for details.",
      });
    }

    return res.status(200).json({
      success: true,
      data: recommendations,
    });
  } catch (err) {
    next(err);
  }
};

// =====================================================
// GET MY DASHBOARD STATS
// =====================================================
// Aggregates across ALL of the current user's posts (not just a paginated
// page of them) so the Dashboard's headline numbers are accurate even for
// users with more posts than a single page would return.

const getMyStats = async (req, res, next) => {
  try {
    const result = await Post.aggregate([
      {
        $match: { author: req.user._id },
      },
      {
        $group: {
          _id: null,
          totalPosts: { $sum: 1 },
          totalViews: { $sum: "$views" },
          totalLikes: { $sum: { $size: "$likes" } },
          totalComments: { $sum: "$commentsCount" },
        },
      },
    ]);

    const {
      totalPosts = 0,
      totalViews = 0,
      totalLikes = 0,
      totalComments = 0,
    } = result[0] || {};

    return res.status(200).json({
      success: true,
      message: "Dashboard stats fetched",
      data: {
        totalPosts,
        totalViews,
        totalLikes,
        totalComments,
      },
    });
  } catch (err) {
    next(err);
  }
};

// =====================================================
// GET MY RECENT ACTIVITY (for the Dashboard)
// =====================================================
// Backed by the same Notification collection used by the notification
// bell — this just reads it without touching "read" status, so opening
// the Dashboard never marks anything as read.

const getMyActivity = async (req, res, next) => {
  try {
    const items = await Notification.find({ recipient: req.user._id })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate("sender", "name profilePic")
      .populate("post", "title")
      .populate("comment", "text");

    const activity = items
      .filter((item) => item.sender) // skip if the sender account was deleted
      .map((item) => ({
        id: item._id,
        type: item.type,
        user: {
          _id: item.sender._id,
          name: item.sender.name,
          profilePic: item.sender.profilePic,
        },
        post: item.post
          ? {
              _id: item.post._id,
              title: item.post.title,
            }
          : null,
        text: item.comment?.text || null,
        createdAt: item.createdAt,
      }));

    return res.status(200).json({
      success: true,
      message: "Recent activity fetched",
      data: activity,
    });
  } catch (err) {
    next(err);
  }
};

// =====================================================
// EXPORTS
// =====================================================

module.exports = {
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
};