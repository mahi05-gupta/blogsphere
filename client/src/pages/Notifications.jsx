import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, Check } from "lucide-react";

import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "../services/notificationService";
import { notificationLink } from "../components/NotificationBell";
import { timeAgo } from "../utils/time";
import LoadingSkeleton from "../components/LoadingSkeleton";
import EmptyState from "../components/EmptyState";

const TYPE_EMOJI = {
  follow: "👤",
  like: "❤️",
  comment: "💬",
};

function Notifications() {
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);

  const loadNotifications = async (pageToLoad = 1) => {
    try {
      setLoading(true);
      setError(false);

      const data = await getNotifications({ page: pageToLoad, limit: 20 });

      setNotifications(data?.notifications || []);
      setPagination(data?.pagination || null);
      setPage(pageToLoad);
    } catch (err) {
      console.error("NOTIFICATIONS PAGE ERROR:", err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications(1);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleMarkAllRead = async () => {
    if (markingAll || unreadCount === 0) return;

    setMarkingAll(true);
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));

    try {
      await markAllNotificationsRead();
    } catch (err) {
      console.error("MARK ALL READ ERROR:", err);
    } finally {
      setMarkingAll(false);
    }
  };

  const handleClick = async (notification) => {
    if (!notification.read) {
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
    <main className="max-w-3xl mx-auto px-5 py-10 pb-20">
      {/* HEADER */}
      <section className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
            <Bell size={20} />
          </div>

          <div>
            <h1 className="text-2xl font-display font-bold text-ink dark:text-ink-dark">
              Notifications
            </h1>
            <p className="text-sm text-ink-muted dark:text-ink-muted-dark mt-0.5">
              Likes, comments, and new followers.
            </p>
          </div>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={handleMarkAllRead}
            disabled={markingAll}
            className="flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline disabled:opacity-60 shrink-0"
          >
            <Check size={15} />
            Mark all as read
          </button>
        )}
      </section>

      {/* LIST */}
      <section className="mt-8">
        {loading ? (
          <LoadingSkeleton count={6} />
        ) : error ? (
          <EmptyState
            variant="error"
            title="Couldn't load notifications."
            onAction={() => loadNotifications(page)}
          />
        ) : notifications.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-surface-border dark:border-surface-border-dark p-12 text-center">
            <Bell size={24} className="mx-auto text-ink-muted dark:text-ink-muted-dark" />
            <h3 className="mt-4 font-semibold text-ink dark:text-ink-dark">
              No notifications yet
            </h3>
            <p className="mt-2 text-sm text-ink-muted dark:text-ink-muted-dark">
              When someone follows you, likes, or comments on your posts, it'll show up here.
            </p>
          </div>
        ) : (
          <div className="rounded-2xl border border-surface-border dark:border-surface-border-dark bg-white dark:bg-surface-dark divide-y divide-surface-border dark:divide-surface-border-dark overflow-hidden">
            {notifications.map((n) => (
              <button
                key={n._id}
                type="button"
                onClick={() => handleClick(n)}
                className={`w-full text-left flex items-start gap-3 px-5 py-4 hover:bg-black/5 dark:hover:bg-white/5 transition-colors ${
                  !n.read ? "bg-primary/5" : ""
                }`}
              >
                <span className="text-xl leading-none shrink-0 mt-0.5">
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
            ))}
          </div>
        )}

        {pagination && pagination.totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-8">
            <button
              className="btn-secondary"
              disabled={page <= 1}
              onClick={() => loadNotifications(page - 1)}
            >
              Previous
            </button>
            <span className="flex items-center px-3 text-sm text-ink-muted dark:text-ink-muted-dark">
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <button
              className="btn-secondary"
              disabled={page >= pagination.totalPages}
              onClick={() => loadNotifications(page + 1)}
            >
              Next
            </button>
          </div>
        )}
      </section>
    </main>
  );
}

export default Notifications;