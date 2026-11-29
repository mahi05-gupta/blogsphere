import api from "./api";

// GET a user's public profile
export const getUserProfile = async (userId) => {
  const res = await api.get(`/users/${userId}`);
  return res.data.data;
};

// SEARCH USERS
export const searchUsers = async (query) => {
  const res = await api.get("/users/search", {
    params: {
      q: query,
    },
  });

  return res.data.data;
};

// PUT update the logged-in user's own profile
export const updateProfile = async ({
  name,
  bio,
  location,
  interests,
  avatarFile,
}) => {
  const formData = new FormData();

  formData.append("name", name || "");
  formData.append("bio", bio || "");
  formData.append("location", location || "");

  formData.append(
    "interests",
    JSON.stringify(interests || [])
  );

  if (avatarFile) {
    formData.append("avatar", avatarFile);
  }

  const res = await api.put("/users/profile", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return res.data.data;
};

// POST toggle following a user
export const toggleFollow = async (userId) => {
  const res = await api.post(`/users/${userId}/follow`);
  return res.data.data;
};

// GET the logged-in user's saved/bookmarked posts
export const getSavedPosts = async (params = {}) => {
  const res = await api.get("/users/me/bookmarks", {
    params,
  });

  return res.data.data;
};

// GET real external article recommendations
export const getRecommendations = async () => {
  const res = await api.get("/users/me/recommendations");

  return res.data.data;
};

// GET the logged-in user's dashboard stats (totals across ALL their posts)
export const getMyStats = async () => {
  const res = await api.get("/users/me/stats");

  return res.data.data;
};

// GET the logged-in user's recent activity (comments on their posts)
export const getMyActivity = async () => {
  const res = await api.get("/users/me/activity");

  return res.data.data;
};


// GET a user's followers
export const getFollowers = async (userId) => {
  const res = await api.get(`/users/${userId}/followers`);
  return res.data.data;
};

// GET users a person is following
export const getFollowing = async (userId) => {
  const res = await api.get(`/users/${userId}/following`);
  return res.data.data;
};
