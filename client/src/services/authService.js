import api from "./api";

export const registerUser = async ({ name, email, password }) => {
  const res = await api.post("/auth/register", { name, email, password });
  return res.data.data; // { token, user }
};

export const loginUser = async ({ email, password }) => {
  const res = await api.post("/auth/login", { email, password });
  return res.data.data; // { token, user }
};

export const fetchCurrentUser = async () => {
  const res = await api.get("/auth/me");
  return res.data.data.user;
};
