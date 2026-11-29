import api from "./api";

// GET all comments for a post, newest first
export const getComments = async (postId) => {
  const res = await api.get(`/posts/${postId}/comments`);

  return res.data.data;
};

// ADD a comment to a post
export const addComment = async (postId, text) => {
  const res = await api.post(`/posts/${postId}/comments`, { text });

  return res.data.data;
};

// EDIT a comment (only the comment's own author — enforced on the backend)
export const updateComment = async (commentId, text) => {
  const res = await api.put(`/comments/${commentId}`, { text });

  return res.data.data;
};

// DELETE a comment (only the comment's own author can do this — enforced
// on the backend too)
export const deleteComment = async (commentId) => {
  const res = await api.delete(`/comments/${commentId}`);

  return res.data.data;
};