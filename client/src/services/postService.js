
import api from "./api";

// Builds multipart form data for create/update
const buildPostFormData = ({
  title,
  content,
  category,
  tags,
  files = [],
}) => {
  const formData = new FormData();

  formData.append("title", title);
  formData.append("content", content || "");
  formData.append("category", category);
  formData.append("tags", tags || "");

  files.forEach((file) => {
    formData.append("media", file);
  });

  return formData;
};

// CREATE POST
export const createPost = async (postData) => {
  const formData = buildPostFormData(postData);

  const res = await api.post("/posts", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return res.data.data;
};

// UPDATE POST
export const updatePost = async (id, postData) => {
  const formData = buildPostFormData(postData);

  // Each item is either:
  // { kind: "existing", url: "/uploads/..." }
  // { kind: "new", index: 0 }
  formData.append(
    "mediaOrder",
    JSON.stringify(postData.mediaOrder || [])
  );

  const res = await api.put(`/posts/${id}`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return res.data.data;
};

// GET ALL POSTS
export const getPosts = async (params = {}) => {
  const res = await api.get("/posts", {
    params,
  });

  return res.data.data;
};

// GET SINGLE POST
export const getPostById = async (id) => {
  const res = await api.get(`/posts/${id}`);
  return res.data.data;
};

// DELETE POST
export const deletePost = async (id) => {
  const res = await api.delete(`/posts/${id}`);
  return res.data.data;
};

// TOGGLE LIKE
export const toggleLike = async (id) => {
  const res = await api.post(`/posts/${id}/like`);
  return res.data.data;
};

// TOGGLE BOOKMARK
export const toggleBookmark = async (id) => {
  const res = await api.post(`/posts/${id}/bookmark`);
  return res.data.data;
};
