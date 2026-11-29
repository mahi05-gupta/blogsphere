import api from "./api";

// GET the logged-in user's notifications (paginated)
export const getNotifications = async (params = {}) => {
  const res = await api.get("/notifications", { params });
  return res.data.data;
};

// GET the unread notification count (for the bell badge)
export const getUnreadCount = async () => {
  const res = await api.get("/notifications/unread-count");
  return res.data.data;
};

// PUT mark every unread notification as read
export const markAllNotificationsRead = async () => {
  const res = await api.put("/notifications/mark-all-read");
  return res.data;
};

// PUT mark a single notification as read
export const markNotificationRead = async (notificationId) => {
  const res = await api.put(`/notifications/${notificationId}/read`);
  return res.data;
};