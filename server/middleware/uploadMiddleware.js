
const multer = require("multer");

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
];

const ALLOWED_VIDEO_TYPES = [
  "video/mp4",
  "video/webm",
];

const MAX_IMAGE_SIZE = 8 * 1024 * 1024;
const MAX_VIDEO_SIZE = 100 * 1024 * 1024;
const MAX_FILES = 10;

// Store uploads temporarily in memory.
// Cloudinary stores the permanent files.
const storage = multer.memoryStorage();

// =====================================================
// FILE FILTER
// =====================================================

const fileFilter = (req, file, cb) => {
  const isImage = ALLOWED_IMAGE_TYPES.includes(file.mimetype);
  const isVideo = ALLOWED_VIDEO_TYPES.includes(file.mimetype);

  if (!isImage && !isVideo) {
    return cb(
      new Error(
        "Unsupported file type. Allowed: JPG, PNG, WEBP, MP4, WEBM."
      )
    );
  }

  cb(null, true);
};

// =====================================================
// POST MEDIA UPLOAD
// =====================================================

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_VIDEO_SIZE,
    files: MAX_FILES,
  },
});

const uploadMedia = (req, res, next) => {
  upload.array("media", MAX_FILES)(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message || "File upload failed.",
      });
    }

    const files = req.files || [];

    const oversizedImage = files.find(
      (file) =>
        ALLOWED_IMAGE_TYPES.includes(file.mimetype) &&
        file.size > MAX_IMAGE_SIZE
    );

    if (oversizedImage) {
      return res.status(400).json({
        success: false,
        message: "Image files must be under 8MB.",
      });
    }

    next();
  });
};

// =====================================================
// PROFILE AVATAR UPLOAD
// =====================================================

const avatarUpload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_IMAGE_TYPES.includes(file.mimetype)) {
      return cb(
        new Error("Profile picture must be JPG, PNG, or WEBP.")
      );
    }

    cb(null, true);
  },
  limits: {
    fileSize: MAX_IMAGE_SIZE,
    files: 1,
  },
});

const uploadAvatar = (req, res, next) => {
  avatarUpload.single("avatar")(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message || "Profile picture upload failed.",
      });
    }

    next();
  });
};

// =====================================================
// EXPORTS
// =====================================================

module.exports = {
  uploadMedia,
  uploadAvatar,
  ALLOWED_IMAGE_TYPES,
  ALLOWED_VIDEO_TYPES,
};
