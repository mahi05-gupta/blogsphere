
const Post = require("../models/Post");
const CATEGORIES = require("../utils/categories");
const User = require("../models/User");
const Notification = require("../models/Notification");
const {
  ALLOWED_IMAGE_TYPES,
} = require("../middleware/uploadMiddleware");

const {
  uploadToCloudinary,
  deleteFromCloudinary,
} = require("../utils/cloudinaryUpload");

// Delete Cloudinary media safely.
// Old local /uploads URLs are ignored.
const removeFile = async (media) => {
  if (!media || !media.url) return;

  try {
    await deleteFromCloudinary(media.url, media.type);
  } catch (error) {
    console.error("MEDIA DELETE ERROR:", error.message);
  }
};

// Parse comma-separated tags
const parseTags = (tagsInput) => {
  if (!tagsInput) return [];

  if (Array.isArray(tagsInput)) {
    return tagsInput
      .map((tag) => String(tag).trim().toLowerCase().replace(/^#/, ""))
      .filter(Boolean);
  }

  return String(tagsInput)
    .split(",")
    .map((tag) => tag.trim().toLowerCase().replace(/^#/, ""))
    .filter(Boolean);
};

// Upload one file to Cloudinary and return the post media object.
const uploadPostMedia = async (file) => {
  const uploaded = await uploadToCloudinary(file);

  return {
    type: ALLOWED_IMAGE_TYPES.includes(file.mimetype)
      ? "image"
      : "video",
    url: uploaded.url,
  };
};

// @route POST /api/posts
// @desc Create a post with multiple images/videos
const createPost = async (req, res, next) => {
  const uploadedMedia = [];

  try {
    const { title, content, category, tags } = req.body;
    const files = req.files || [];

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: "Title is required.",
      });
    }

    if (files.length === 0 && (!content || !content.trim())) {
      return res.status(400).json({
        success: false,
        message: "Please add some content or upload media.",
      });
    }

    for (const file of files) {
      const mediaItem = await uploadPostMedia(file);
      uploadedMedia.push(mediaItem);
    }

    const mediaType = uploadedMedia.length > 0 ? "mixed" : "article";

    const post = await Post.create({
      title: title.trim(),
      content: content || "",
      mediaType,
      media: uploadedMedia,
      category: CATEGORIES.includes(category) ? category : "Other",
      tags: parseTags(tags),
      author: req.user._id,
    });

    await post.populate("author", "name profilePic");

    return res.status(201).json({
      success: true,
      message: "Post created successfully",
      data: post.toCardJSON(req.user._id),
    });
  } catch (err) {
    for (const media of uploadedMedia) {
      await removeFile(media);
    }

    next(err);
  }
};

// @route GET /api/posts
// Supports ?category=&tag=&search=&author=&page=&limit=
const getPosts = async (req, res, next) => {
  try {
    const {
      category,
      tag,
      search,
      author,
      page = 1,
      limit = 12,
    } = req.query;

    const filter = {};

    if (category) filter.category = category;
    if (tag) filter.tags = tag.toLowerCase();
    if (author) filter.author = author;

    if (search) {
      const regex = new RegExp(
        search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i"
      );

      const matchingAuthors = await User.find({
        name: regex,
      }).select("_id");

      filter.$or = [
        { title: regex },
        { content: regex },
        { tags: regex },
        {
          author: {
            $in: matchingAuthors.map((user) => user._id),
          },
        },
      ];
    }

    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.min(
      Math.max(parseInt(limit, 10) || 12, 1),
      50
    );

    const [posts, total] = await Promise.all([
      Post.find(filter)
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .populate("author", "name profilePic"),

      Post.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      message: "Posts fetched",
      data: {
        posts: posts.map((post) =>
          post.toCardJSON(req.user?._id)
        ),
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages: Math.ceil(total / limitNum),
        },
      },
    });
  } catch (err) {
    next(err);
  }
};

// @route GET /api/posts/:id
const getPostById = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id)
      .select("+image +video")
      .populate("author", "name profilePic bio");

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    let migrated = false;

    if (
      (!post.media || post.media.length === 0) &&
      post.mediaType === "video" &&
      post.video
    ) {
      post.media = [{ type: "video", url: post.video }];
      post.mediaType = "mixed";
      migrated = true;
    }

    if (
      (!post.media || post.media.length === 0) &&
      post.mediaType === "image" &&
      post.image
    ) {
      post.media = [{ type: "image", url: post.image }];
      post.mediaType = "mixed";
      migrated = true;
    }

    if (migrated) {
      await post.save();
    }

    post.views += 1;
    await post.save();

    return res.status(200).json({
      success: true,
      message: "Post fetched",
      data: post.toCardJSON(req.user?._id),
    });
  } catch (err) {
    next(err);
  }
};

// @route PUT /api/posts/:id
// @desc Update post and manage existing/new media order
const updatePost = async (req, res, next) => {
  const files = req.files || [];
  const uploadedMedia = [];

  // Upload each new file only once, even if referenced by mediaOrder.
  const uploadedFiles = new Array(files.length);

  const getUploadedFile = async (index) => {
    if (!uploadedFiles[index]) {
      const mediaItem = await uploadPostMedia(files[index]);
      uploadedFiles[index] = mediaItem;
      uploadedMedia.push(mediaItem);
    }

    return uploadedFiles[index];
  };

  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You can only edit your own posts.",
      });
    }

    const {
      title,
      content,
      category,
      tags,
      mediaOrder,
    } = req.body;

    if (title !== undefined) {
      if (!title.trim()) {
        return res.status(400).json({
          success: false,
          message: "Title is required.",
        });
      }

      post.title = title.trim();
    }

    if (content !== undefined) {
      post.content = content;
    }

    if (category && CATEGORIES.includes(category)) {
      post.category = category;
    }

    if (tags !== undefined) {
      post.tags = parseTags(tags);
    }

    const oldMedia = (post.media || []).map((item) => ({
      type: item.type,
      url: item.url,
    }));

    let finalMedia = [];

    // New frontend sends mediaOrder to preserve exact media order.
    if (mediaOrder !== undefined) {
      let parsedOrder;

      try {
        parsedOrder =
          typeof mediaOrder === "string"
            ? JSON.parse(mediaOrder)
            : mediaOrder;
      } catch (error) {
        return res.status(400).json({
          success: false,
          message: "Invalid media order data.",
        });
      }

      if (!Array.isArray(parsedOrder)) {
        return res.status(400).json({
          success: false,
          message: "Media order must be an array.",
        });
      }

      const usedExisting = new Set();
      const usedNewFiles = new Set();

      for (const item of parsedOrder) {
        if (!item || typeof item !== "object") {
          return res.status(400).json({
            success: false,
            message: "Invalid media order item.",
          });
        }

        if (item.kind === "existing") {
          const matchingMedia = oldMedia.find(
            (media) =>
              media.url === item.url &&
              media.type === item.type
          );

          if (!matchingMedia || usedExisting.has(item.url)) {
            return res.status(400).json({
              success: false,
              message: "Invalid or duplicate existing media item.",
            });
          }

          usedExisting.add(item.url);

          finalMedia.push({
            type: matchingMedia.type,
            url: matchingMedia.url,
          });
        } else if (item.kind === "new") {
          const index = Number(item.index);

          if (
            !Number.isInteger(index) ||
            index < 0 ||
            index >= files.length ||
            usedNewFiles.has(index)
          ) {
            return res.status(400).json({
              success: false,
              message: "Invalid or duplicate new media item.",
            });
          }

          usedNewFiles.add(index);

          const mediaItem = await getUploadedFile(index);
          finalMedia.push(mediaItem);
        } else {
          return res.status(400).json({
            success: false,
            message: "Unknown media item type.",
          });
        }
      }

      // Every uploaded file must appear in the final order.
      if (usedNewFiles.size !== files.length) {
        return res.status(400).json({
          success: false,
          message: "Some uploaded files are missing from the media order.",
        });
      }
    } else if (files.length > 0) {
      // Backward compatibility: replace media with uploaded files.
      for (let index = 0; index < files.length; index++) {
        const mediaItem = await getUploadedFile(index);
        finalMedia.push(mediaItem);
      }
    } else {
      // No media changes requested.
      finalMedia = oldMedia;
    }

    if (
      finalMedia.length === 0 &&
      (!post.content || !post.content.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Please add some content or keep at least one media item.",
      });
    }

    post.media = finalMedia;
    post.mediaType = finalMedia.length > 0 ? "mixed" : "article";

    // Save before deleting old media.
    await post.save();

    const retainedUrls = new Set(
      finalMedia.map((item) => item.url)
    );

    const removedMedia = oldMedia.filter(
      (item) => !retainedUrls.has(item.url)
    );

    // Delete removed media only if no other post uses it.
    for (const item of removedMedia) {
      const usedElsewhere = await Post.exists({
        _id: { $ne: post._id },
        "media.url": item.url,
      });

      if (!usedElsewhere) {
        await removeFile(item);
      }
    }

    await post.populate("author", "name profilePic");

    return res.status(200).json({
      success: true,
      message: "Post updated successfully",
      data: post.toCardJSON(req.user._id),
    });
  } catch (err) {
    // Clean up newly uploaded Cloudinary files if update fails.
    for (const media of uploadedMedia) {
      await removeFile(media);
    }

    next(err);
  }
};

// @route DELETE /api/posts/:id
const deletePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You can only delete your own posts.",
      });
    }

    const postMedia = (post.media || []).map((item) => ({
      type: item.type,
      url: item.url,
    }));

    await post.deleteOne();

    // Delete media only when no other post references it.
    for (const media of postMedia) {
      const usedElsewhere = await Post.exists({
        "media.url": media.url,
      });

      if (!usedElsewhere) {
        await removeFile(media);
      }
    }

    return res.status(200).json({
      success: true,
      message: "Post deleted successfully",
      data: {
        _id: req.params.id,
      },
    });
  } catch (err) {
    next(err);
  }
};

// @route POST /api/posts/:id/like
// @desc Toggle a like from the logged-in user on this post
const toggleLike = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    const userId = req.user._id.toString();

    const alreadyLiked = post.likes.some(
      (id) => id.toString() === userId
    );

    if (alreadyLiked) {
      post.likes = post.likes.filter(
        (id) => id.toString() !== userId
      );
    } else {
      post.likes.push(req.user._id);
    }

    await post.save();

    if (
      !alreadyLiked &&
      post.author.toString() !== userId
    ) {
      Notification.create({
        type: "like",
        sender: req.user._id,
        recipient: post.author,
        post: post._id,
        message: `${req.user.name} liked your post "${post.title}".`,
      }).catch((err) =>
        console.error("NOTIFICATION ERROR (like):", err)
      );
    }

    return res.status(200).json({
      success: true,
      message: alreadyLiked ? "Post unliked" : "Post liked",
      data: post.toCardJSON(req.user._id),
    });
  } catch (err) {
    next(err);
  }
};

// @route POST /api/posts/:id/bookmark
// @desc Toggle a bookmark from the logged-in user on this post
const toggleBookmark = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    const userId = req.user._id.toString();

    const alreadyBookmarked = post.bookmarks.some(
      (id) => id.toString() === userId
    );

    if (alreadyBookmarked) {
      post.bookmarks = post.bookmarks.filter(
        (id) => id.toString() !== userId
      );
    } else {
      post.bookmarks.push(req.user._id);
    }

    await post.save();

    return res.status(200).json({
      success: true,
      message: alreadyBookmarked
        ? "Bookmark removed"
        : "Post bookmarked",
      data: post.toCardJSON(req.user._id),
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createPost,
  getPosts,
  getPostById,
  updatePost,
  deletePost,
  toggleLike,
  toggleBookmark,
};
