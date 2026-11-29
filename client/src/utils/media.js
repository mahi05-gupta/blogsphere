// Post.image/video are stored as "/uploads/xyz.jpg" relative paths from the
// API. This resolves them against the API's origin (not VITE_API_URL, which
// includes the /api suffix) so <img>/<video> src attributes work.
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const API_ORIGIN = API_URL.replace(/\/api\/?$/, "");

export const mediaUrl = (path) => {
  if (!path) return "";
  if (path.startsWith("http")) return path;
  return `${API_ORIGIN}${path}`;
};