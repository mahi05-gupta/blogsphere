const multer = require("multer");
const path = require("path");
const fs = require("fs");

const UPLOAD_DIR = path.join(__dirname, "..", "uploads");

if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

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

const MAX_IMAGE_SIZE = 8 * 1024 * 1024; // 8MB
const MAX_VIDEO_SIZE = 100 * 1024 * 1024; // 100MB

// =====================================================
// STORAGE
// =====================================================

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOAD_DIR);
  },

  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;

    cb(null, `post-${unique}${ext}`);
  },
});

// =====================================================
// POST MEDIA FILTER
// Allows images + videos
// =====================================================

const fileFilter = (req, file, cb) => {
  console.log("FILE RECEIVED:", file.originalname);
  console.log("MIME TYPE:", file.mimetype);

  const isImage = ALLOWED_IMAGE_TYPES.includes(file.mimetype);
  const isVideo = ALLOWED_VIDEO_TYPES.includes(file.mimetype);

  if (!isImage && !isVideo) {
    return cb(
      new Error(
        "Unsupported file type. Allowed: JPG, PNG, WEBP images or MP4, WEBM videos."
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
    // Maximum size allowed by multer.
    // Individual image/video limits are checked below.
    fileSize: MAX_VIDEO_SIZE,

    // Maximum number of files in one post
    files: 10,
  },
});

// =====================================================
// POST MEDIA MIDDLEWARE
// =====================================================

const uploadMedia = (req, res, next) => {
  upload.array("media", 10)(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message || "File upload failed.",
      });
    }

    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const isImage = ALLOWED_IMAGE_TYPES.includes(file.mimetype);

        const maxSize = isImage
          ? MAX_IMAGE_SIZE
          : MAX_VIDEO_SIZE;

        if (file.size > maxSize) {
          // Remove the oversized file
          fs.unlink(file.path, () => {});

          // Remove other files uploaded in this request
          for (const otherFile of req.files) {
            if (otherFile.path !== file.path) {
              fs.unlink(otherFile.path, () => {});
            }
          }

          return res.status(400).json({
            success: false,
            message: isImage
              ? "Image files must be under 8MB."
              : "Video files must be under 100MB.",
          });
        }
      }
    }

    next();
  });
};

// =====================================================
// PROFILE AVATAR UPLOAD
// Only JPG / JPEG / PNG / WEBP
// Maximum 8MB
// =====================================================

const uploadAvatar = multer({
  storage,

  fileFilter: (req, file, cb) => {
    console.log("PROFILE IMAGE RECEIVED:", file.originalname);
    console.log("PROFILE IMAGE MIME TYPE:", file.mimetype);

    if (!ALLOWED_IMAGE_TYPES.includes(file.mimetype)) {
      return cb(
        new Error(
          "Profile picture must be JPG, PNG, or WEBP."
        )
      );
    }

    cb(null, true);
  },

  limits: {
    fileSize: MAX_IMAGE_SIZE,
  },
});

// =====================================================
// EXPORTS
// =====================================================

module.exports = {
  uploadMedia,
  uploadAvatar,
  UPLOAD_DIR,
  ALLOWED_IMAGE_TYPES,
  ALLOWED_VIDEO_TYPES,
};