
const cloudinary = require("../config/cloudinary");
const { Readable } = require("stream");

const uploadToCloudinary = (file) => {
  return new Promise((resolve, reject) => {
    if (!file || !file.buffer || !file.mimetype) {
      return reject(new Error("Invalid upload file."));
    }

    const isVideo = file.mimetype.startsWith("video/");

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "blogsphere",
        resource_type: isVideo ? "video" : "image",
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }

        if (!result || !result.secure_url) {
          return reject(new Error("Cloudinary upload failed."));
        }

        resolve({
          url: result.secure_url,
          publicId: result.public_id,
          resourceType: result.resource_type,
        });
      }
    );

    Readable.from(file.buffer).pipe(uploadStream);
  });
};

const deleteFromCloudinary = async (url, type = "image") => {
  if (!url || !url.includes("res.cloudinary.com")) {
    return;
  }

  try {
    const match = url.match(
      /\/(?:image|video)\/upload\/(?:[^/]+\/)*?(?:v\d+\/)?(.+)$/
    );

    if (!match) {
      return;
    }

    const publicId = match[1].replace(/\.[^/.]+$/, "");

    await cloudinary.uploader.destroy(publicId, {
      resource_type: type === "video" ? "video" : "image",
    });
  } catch (error) {
    console.error("CLOUDINARY DELETE ERROR:", error.message);
  }
};

module.exports = {
  uploadToCloudinary,
  deleteFromCloudinary,
};
