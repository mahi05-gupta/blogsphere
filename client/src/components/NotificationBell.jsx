import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, Check } from "lucide-react";

import {
  getNotifications,
  getUnreadCount,
  markAllNotificationsRead,
  markNotificationRead,
} from "../services/notificationService";
import { timeAgo } from "../utils/time";

const TYPE_EMOJI = {
  follow: "👤",
  like: "❤️",
  comment: "💬",
};

// Where clicking a notification should go.
export function notificationLink(notification) {
  if (notification.type === "follow") {
    return `/users/${notification.sender._id}`;
  }

  if (notification.type === "comment") {
    return `/posts/${notification.post?._id}#comments`;
  }

  // like
  return `/posts/${notification.post?._id}`;
}

// Poll for the unread count periodically so the badge stays roughly
// current without needing a websocket connection.
const POLL_INTERVAL_MS = 30000;

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);

  const panelRef = useRef(null);
  const navigate = useNavigate();

  // Unread count — on mount, and refreshed periodically.
  useEffect(() => {
    const loadUnreadCount = async () => {
      try {
        const data = await getUnreadCount();
        setUnreadCount(data?.count || 0);
      } catch (err) {
        console.error("UNREAD COUNT ERROR:", err);
      }
    };

    loadUnreadCount();
    const interval = setInterval(loadUnreadCount, POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, []);

  // Close on outside click.
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const data = await getNotifications({ limit: 10 });
      setNotifications(data?.notifications || []);
    } catch (err) {
      console.error("NOTIFICATIONS LOAD ERROR:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = () => {
    const next = !open;
    setOpen(next);
    if (next) loadNotifications();
  };

  const handleMarkAllRead = async () => {
    if (markingAll || unreadCount === 0) return;

    setMarkingAll(true);
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    setUnreadCount(0);

    try {
      await markAllNotificationsRead();
    } catch (err) {
      console.error("MARK ALL READ ERROR:", err);
    } finally {
      setMarkingAll(false);
    }
  };

  const handleNotificationClick = async (notification) => {
    setOpen(false);

    if (!notification.read) {
      setUnreadCount((prev) => Math.max(0, prev - 1));
      setNotifications((prev) =>
        prev.map((n) => (n._id === notification._id ? { ...n, read: true } : n))
      );

      markNotificationRead(notification._id).catch((err) =>
        console.error("MARK READ ERROR:", err)
      );
    }

    navigate(notificationLink(notification));
  };

  return (
    <div className="relative" ref={panelRef}>
      <button
        type="button"
        onClick={handleToggle}
        className="relative h-9 w-9 rounded-full flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
        aria-label="Notifications"
        aria-expanded={open}
      >
        <Bell size={19} className="text-ink-muted dark:text-ink-muted-dark" />

        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 max-h-[28rem] overflow-y-auto card p-0 z-50">
          <div className="sticky top-0 bg-white dark:bg-surface-dark flex items-center justify-between px-4 py-3 border-b border-surface-border dark:border-surface-border-dark">
            <h3 className="font-display font-bold text-ink dark:text-ink-dark">
              Notifications
            </h3>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                disabled={markingAll}
                className="flex items-center gap-1 text-xs font-semibold text-primary hover:underline disabled:opacity-60"
              >
                <Check size={13} />
                Mark all as read
              </button>
            )}
          </div>

          {loading ? (
            <div className="p-6 text-center text-sm text-ink-muted dark:text-ink-muted-dark">
              Loading...
            </div>
          ) : notifications.length === 0 ? (
            <div className="p-8 text-center">
              <Bell size={20} className="mx-auto text-ink-muted dark:text-ink-muted-dark" />
              <p className="text-sm text-ink-muted dark:text-ink-muted-dark mt-3">
                No notifications yet.
              </p>
            </div>
          ) : (
            <ul>
              {notifications.map((n) => (
                <li key={n._id}>
                  <button
                    type="button"
                    onClick={() => handleNotificationClick(n)}
                    className={`w-full text-left flex items-start gap-3 px-4 py-3 hover:bg-black/5 dark:hover:bg-white/5 transition-colors border-b border-surface-border dark:border-surface-border-dark last:border-b-0 ${
                      !n.read ? "bg-primary/5" : ""
                    }`}
                  >
                    <span className="text-lg leading-none shrink-0 mt-0.5">
                      {TYPE_EMOJI[n.type] || "🔔"}
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className="text-sm text-ink dark:text-ink-dark block">
                        {n.message}
                      </span>
                      <span className="text-xs text-ink-muted dark:text-ink-muted-dark">
                        {timeAgo(n.createdAt)}
                      </span>
                    </span>

                    {!n.read && (
                      <span className="h-2 w-2 rounded-full bg-primary shrink-0 mt-1.5" />
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="sticky bottom-0 bg-white dark:bg-surface-dark border-t border-surface-border dark:border-surface-border-dark">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                navigate("/notifications");
              }}
              className="w-full text-center py-3 text-sm font-semibold text-primary hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
            >
              View all notifications
            </button>
          </div>
        </div>
      )}
    </div>
  );
}