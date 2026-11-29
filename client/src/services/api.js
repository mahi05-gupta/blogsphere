import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("blogsphere_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Only clear storage here — do NOT try to touch React state from inside
// an axios interceptor (it has no access to AuthContext). AuthContext's
// own bootstrap/request logic is what reacts to a missing token; this
// interceptor's job is just to stop sending a token the server has
// already rejected on subsequent requests within the same session.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("blogsphere_token");
      localStorage.removeItem("blogsphere_user");
    }
    return Promise.reject(error);
  }
);

export default api;