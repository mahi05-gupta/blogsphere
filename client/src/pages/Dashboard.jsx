import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import {
  Plus,
  FileText,
  Eye,
  Heart,
  Users,
  MessageCircle,
  ArrowRight,
  MoreVertical,
  Pencil,
  Trash2,
  ImageIcon,
  Compass,
  LayoutGrid,
  UserCircle,
  UserPlus,
  RefreshCw,
  AlertTriangle,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import {
  getUserProfile,
  getMyStats,
  getMyActivity,
} from "../services/userService";
import { getPosts, deletePost } from "../services/postService";
import { CATEGORY_COLORS } from "../utils/categories";
import { mediaUrl } from "../utils/media";
import LoadingSkeleton from "../components/LoadingSkeleton";

// --------------------------------------------------------------------
// Greeting — purely presentational, based on the visitor's local clock.
// --------------------------------------------------------------------
function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

// --------------------------------------------------------------------
// Tiny relative-time formatter (no new dependency).
// --------------------------------------------------------------------
function timeAgo(dateString) {
  const seconds = Math.floor((Date.now() - new Date(dateString).getTime()) / 1000);

  if (seconds < 60) return "just now";

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;

  return new Date(dateString).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

// --------------------------------------------------------------------
// Content Performance chart data prep
// --------------------------------------------------------------------
// IMPORTANT: BlogSphere does not currently store day-by-day historical
// analytics (e.g. "this post had 40 views on March 3rd, 55 by March 4th").
// Each post only has a single running total for views/likes/comments.
// Until a real time-series endpoint exists (something like
// GET /api/users/me/analytics returning daily snapshots), this chart
// approximates "performance over time" by plotting each of the user's
// posts' CURRENT totals against its publish date, filtered to the
// selected range. When real historical analytics are added, only this
// one function needs to change — the chart UI just renders whatever
// { label, views, likes, comments } array it's given.
const RANGE_MS = {
  "7": 7 * 24 * 60 * 60 * 1000,
  "30": 30 * 24 * 60 * 60 * 1000,
  all: Infinity,
};

function buildChartData(posts, range) {
  const cutoff = RANGE_MS[range] ?? Infinity;
  const now = Date.now();

  return posts
    .filter((post) => {
      if (cutoff === Infinity) return true;
      return now - new Date(post.createdAt).getTime() <= cutoff;
    })
    .slice()
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
    .map((post) => ({
      id: post._id,
      title: post.title,
      label: new Date(post.createdAt).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
      }),
      views: post.views || 0,
      likes: post.likeCount || 0,
      comments: post.commentsCount || 0,
    }));
}

const METRICS = [
  { key: "views", label: "Views", color: "#3B82F6" },
  { key: "likes", label: "Likes", color: "#EF4444" },
  { key: "comments", label: "Comments", color: "#8B5CF6" },
];

const RANGES = [
  { key: "7", label: "7 Days" },
  { key: "30", label: "30 Days" },
  { key: "all", label: "All Time" },
];

const QUICK_ACTIONS = [
  { label: "Create Post", to: "/create", icon: Plus },
  { label: "View Profile", to: "/profile", icon: UserCircle },
  { label: "Explore", to: "/explore", icon: Compass },
  { label: "Categories", to: "/categories", icon: LayoutGrid },
];

// --------------------------------------------------------------------
// One row in the "Your Posts" list, with its own View/Edit/Delete menu.
// --------------------------------------------------------------------
function DashboardPostRow({ post, onDeleted }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    // Only listen while the menu is actually open — with up to 8 rows on
    // the Dashboard, an unconditional listener per row meant every click
    // anywhere on the page triggered a DOM check in every row's effect,
    // even when nothing was open. This keeps that cost at (at most) one
    // active listener at a time.
    if (!menuOpen) return;

    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuOpen]);

  const handleDelete = async () => {
    setMenuOpen(false);

    const confirmed = window.confirm(
      "Are you sure you want to delete this post? This action cannot be undone."
    );
    if (!confirmed) return;

    try {
      setDeleting(true);
      await deletePost(post._id);
      toast.success("Post deleted successfully.");
      onDeleted(post._id);
    } catch (err) {
      console.error("DELETE POST ERROR:", err);
      toast.error("Couldn't delete the post. Try again.");
      setDeleting(false);
    }
  };

  const thumbnail = post.media?.[0];
  const categoryColor = CATEGORY_COLORS[post.category] || CATEGORY_COLORS.Other;

  return (
    <div
      className={`flex flex-wrap sm:flex-nowrap items-center gap-4 py-4 ${
        deleting ? "opacity-40 pointer-events-none" : ""
      }`}
    >
      {/* Thumbnail */}
      <Link
        to={`/posts/${post._id}`}
        className="h-16 w-16 shrink-0 rounded-xl overflow-hidden bg-surface dark:bg-surface-dark flex items-center justify-center"
      >
        {thumbnail ? (
          thumbnail.type === "video" ? (
            <video src={mediaUrl(thumbnail.url)} className="h-full w-full object-cover" muted />
          ) : (
            <img
              src={mediaUrl(thumbnail.url)}
              alt={post.title}
              className="h-full w-full object-cover"
            />
          )
        ) : (
          <ImageIcon size={20} className="text-ink-muted dark:text-ink-muted-dark" />
        )}
      </Link>

      {/* Title / category / date */}
      <div className="min-w-0 flex-1 order-1 sm:order-none basis-full sm:basis-auto">
        <Link to={`/posts/${post._id}`}>
          <h3 className="font-semibold text-ink dark:text-ink-dark line-clamp-1 hover:text-primary transition-colors">
            {post.title}
          </h3>
        </Link>

        <div className="flex items-center gap-2 mt-1 text-xs text-ink-muted dark:text-ink-muted-dark">
          <span
            className="font-semibold uppercase tracking-wide"
            style={{ color: categoryColor }}
          >
            {post.category}
          </span>
          <span>·</span>
          <span>
            {new Date(post.createdAt).toLocaleDateString(undefined, {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </span>
        </div>
      </div>

      {/* Stats — views / likes (required), comments as a bonus, hidden on
          the smallest screens to keep the row from wrapping awkwardly. */}
      <div className="hidden sm:flex items-center gap-4 text-sm text-ink-muted dark:text-ink-muted-dark shrink-0">
        <span className="flex items-center gap-1.5" title="Views">
          <Eye size={15} />
          {(post.views || 0).toLocaleString()}
        </span>
        <span className="flex items-center gap-1.5" title="Likes">
          <Heart size={15} />
          {post.likeCount || 0}
        </span>
        <span className="flex items-center gap-1.5" title="Comments">
          <MessageCircle size={15} />
          {post.commentsCount || 0}
        </span>
      </div>

      {/* Compact stats for mobile only */}
      <div className="flex sm:hidden items-center gap-3 text-xs text-ink-muted dark:text-ink-muted-dark shrink-0">
        <span className="flex items-center gap-1">
          <Eye size={13} />
          {post.views || 0}
        </span>
        <span className="flex items-center gap-1">
          <Heart size={13} />
          {post.likeCount || 0}
        </span>
      </div>

      {/* Three-dot menu */}
      <div className="relative shrink-0" ref={menuRef}>
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="p-2 rounded-full text-ink-muted dark:text-ink-muted-dark hover:bg-black/5 dark:hover:bg-white/10 hover:text-ink transition-colors"
          aria-label="Post options"
          aria-expanded={menuOpen}
        >
          <MoreVertical size={18} />
        </button>

        {menuOpen && (
          <div className="absolute right-0 top-10 z-50 w-40 rounded-xl border border-surface-border dark:border-surface-border-dark bg-white dark:bg-surface-dark shadow-lg py-1">
            <Link
              to={`/posts/${post._id}`}
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-3 px-4 py-2.5 text-sm text-ink dark:text-ink-dark hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
            >
              <Eye size={15} />
              View
            </Link>

            <Link
              to={`/posts/${post._id}/edit`}
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-3 px-4 py-2.5 text-sm text-ink dark:text-ink-dark hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
            >
              <Pencil size={15} />
              Edit
            </Link>

            <button
              type="button"
              onClick={handleDelete}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
            >
              <Trash2 size={15} />
              Delete
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// --------------------------------------------------------------------
// Content Performance chart — plain CSS bar chart, no charting library.
// --------------------------------------------------------------------
function PerformanceChart({ posts }) {
  const [metric, setMetric] = useState("views");
  const [range, setRange] = useState("30");

  const data = useMemo(() => buildChartData(posts, range), [posts, range]);
  // Cap how many bars render at once so the chart stays readable — show
  // the most recent ones within the selected range.
  const visibleData = data.slice(-14);
  const max = Math.max(1, ...visibleData.map((d) => d[metric]));
  const activeMetric = METRICS.find((m) => m.key === metric);

  return (
    <section className="rounded-2xl border border-surface-border dark:border-surface-border-dark bg-white dark:bg-surface-dark p-5 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-lg text-ink dark:text-ink-dark">
            Content Performance
          </h2>
          <p className="text-sm text-ink-muted dark:text-ink-muted-dark mt-0.5">
            {activeMetric.label} per post, by publish date.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-4">
          {/* Metric tabs */}
          <div className="flex items-center gap-1 rounded-full bg-surface dark:bg-black/30 p-1">
            {METRICS.map((m) => (
              <button
                key={m.key}
                onClick={() => setMetric(m.key)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                  metric === m.key
                    ? "bg-white dark:bg-surface-dark text-ink dark:text-ink-dark shadow-sm"
                    : "text-ink-muted dark:text-ink-muted-dark"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {/* Range filter */}
          <div className="flex items-center gap-1 rounded-full bg-surface dark:bg-black/30 p-1">
            {RANGES.map((r) => (
              <button
                key={r.key}
                onClick={() => setRange(r.key)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                  range === r.key
                    ? "bg-white dark:bg-surface-dark text-ink dark:text-ink-dark shadow-sm"
                    : "text-ink-muted dark:text-ink-muted-dark"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {visibleData.length === 0 ? (
        <div className="h-48 flex items-center justify-center text-sm text-ink-muted dark:text-ink-muted-dark text-center px-4">
          No posts published in this range yet.
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto">
          <div className="h-48 flex items-end gap-2 min-w-[420px] sm:min-w-0">
            {visibleData.map((d) => (
              <div
                key={d.id}
                className="flex-1 min-w-0 flex flex-col items-center gap-2 group"
                title={`${d.title}: ${d[metric].toLocaleString()} ${activeMetric.label.toLowerCase()}`}
              >
                <div className="w-full h-40 flex items-end">
                  <div
                    className="w-full rounded-t-md transition-all group-hover:opacity-80"
                    style={{
                      height: `${Math.max(4, (d[metric] / max) * 100)}%`,
                      backgroundColor: activeMetric.color,
                    }}
                  />
                </div>
                <span className="text-[10px] text-ink-muted dark:text-ink-muted-dark whitespace-nowrap">
                  {d.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

// --------------------------------------------------------------------
// Quick Actions — shortcuts into pages that already exist.
// --------------------------------------------------------------------
function QuickActions() {
  return (
    <section className="rounded-2xl border border-surface-border dark:border-surface-border-dark bg-white dark:bg-surface-dark p-5 sm:p-6">
      <h2 className="font-display font-bold text-lg text-ink dark:text-ink-dark mb-4">
        Quick Actions
      </h2>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {QUICK_ACTIONS.map(({ label, to, icon: Icon }) => (
          <Link
            key={label}
            to={to}
            className="flex flex-col items-center justify-center gap-2 rounded-xl border border-surface-border dark:border-surface-border-dark p-4 text-center hover:border-primary-200 dark:hover:border-primary-800 hover:bg-primary/5 transition-colors"
          >
            <span className="h-9 w-9 rounded-full bg-primary/10 text-primary flex items-center justify-center">
              <Icon size={17} />
            </span>
            <span className="text-xs font-medium text-ink dark:text-ink-dark">{label}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

// --------------------------------------------------------------------
// Recent Activity — real likes, comments, and follows on the user's
// posts/profile, backed by the Notification collection.
// --------------------------------------------------------------------
const ACTIVITY_ICONS = {
  like: { icon: Heart, className: "bg-red-100 dark:bg-red-900/30 text-red-500" },
  comment: {
    icon: MessageCircle,
    className: "bg-purple-100 dark:bg-purple-900/30 text-purple-500",
  },
  follow: {
    icon: UserPlus,
    className: "bg-primary/10 text-primary",
  },
};

function ActivityLine({ item }) {
  if (item.type === "follow") {
    return (
      <p className="text-sm text-ink dark:text-ink-dark">
        <span className="font-semibold">{item.user?.name || "Someone"}</span>{" "}
        started following you.
      </p>
    );
  }

  if (item.type === "like") {
    return (
      <p className="text-sm text-ink dark:text-ink-dark">
        <span className="font-semibold">{item.user?.name || "Someone"}</span>{" "}
        liked{" "}
        <Link
          to={`/posts/${item.post?._id}`}
          className="font-semibold text-primary hover:underline"
        >
          {item.post?.title || "your post"}
        </Link>
      </p>
    );
  }

  // comment
  return (
    <p className="text-sm text-ink dark:text-ink-dark">
      <span className="font-semibold">{item.user?.name || "Someone"}</span>{" "}
      commented on{" "}
      <Link
        to={`/posts/${item.post?._id}`}
        className="font-semibold text-primary hover:underline"
      >
        {item.post?.title || "your post"}
      </Link>
    </p>
  );
}

function RecentActivity({ activity }) {
  return (
    <section className="rounded-2xl border border-surface-border dark:border-surface-border-dark bg-white dark:bg-surface-dark p-5 sm:p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display font-bold text-lg text-ink dark:text-ink-dark">
          Recent Activity
        </h2>

        {activity.length > 0 && (
          <Link
            to="/notifications"
            className="text-xs font-semibold text-primary flex items-center gap-1 shrink-0"
          >
            View all
            <ArrowRight size={12} />
          </Link>
        )}
      </div>

      {activity.length === 0 ? (
        <p className="text-sm text-ink-muted dark:text-ink-muted-dark">
          No activity yet. Once someone likes, comments, or follows you, it'll show up here.
        </p>
      ) : (
        <ul className="space-y-4">
          {activity.map((item) => {
            const { icon: Icon, className } =
              ACTIVITY_ICONS[item.type] || ACTIVITY_ICONS.comment;

            return (
              <li key={item.id} className="flex items-start gap-3">
                <div
                  className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${className}`}
                >
                  <Icon size={14} />
                </div>

                <div className="min-w-0 flex-1">
                  <ActivityLine item={item} />
                </div>

                <span className="text-xs text-ink-muted dark:text-ink-muted-dark shrink-0 whitespace-nowrap">
                  {timeAgo(item.createdAt)}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function Dashboard() {
  const { user } = useAuth();

  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState(null);
  const [posts, setPosts] = useState([]);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const loadDashboard = useCallback(async () => {
    if (!user?._id) return;

    try {
      setLoading(true);
      setError(false);

      const [profileData, statsData, postsData, activityData] = await Promise.all([
        getUserProfile(user._id),
        getMyStats(),
        getPosts({ author: user._id, limit: 50 }),
        getMyActivity(),
      ]);

      setProfile(profileData);
      setStats(statsData);
      setPosts(postsData?.posts || []);
      setActivity(activityData || []);
    } catch (err) {
      console.error("DASHBOARD ERROR:", err);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [user?._id]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handlePostDeleted = (deletedId) => {
    const deletedPost = posts.find((p) => p._id === deletedId);
    setPosts((prev) => prev.filter((p) => p._id !== deletedId));

    // Keep the headline stat cards in sync without a full refetch.
    if (deletedPost && stats) {
      setStats((prev) => ({
        totalPosts: Math.max(0, (prev.totalPosts || 0) - 1),
        totalViews: Math.max(0, (prev.totalViews || 0) - (deletedPost.views || 0)),
        totalLikes: Math.max(0, (prev.totalLikes || 0) - (deletedPost.likeCount || 0)),
        totalComments: Math.max(
          0,
          (prev.totalComments || 0) - (deletedPost.commentsCount || 0)
        ),
      }));
    }
  };

  // --------------------------------------------------
  // Loading state
  // --------------------------------------------------
  if (loading) {
    return (
      <main className="max-w-6xl mx-auto px-5 py-10">
        <LoadingSkeleton count={6} />
      </main>
    );
  }

  // --------------------------------------------------
  // Error state
  // --------------------------------------------------
  if (error) {
    return (
      <main className="max-w-6xl mx-auto px-5 py-10">
        <div className="rounded-2xl border border-red-200 dark:border-red-900/40 bg-red-50 dark:bg-red-900/10 p-10 text-center">
          <AlertTriangle size={28} className="mx-auto text-red-500" />
          <h2 className="mt-4 font-display font-bold text-lg text-ink dark:text-ink-dark">
            Couldn't load your dashboard
          </h2>
          <p className="mt-2 text-sm text-ink-muted dark:text-ink-muted-dark">
            Something went wrong while fetching your stats. Check your connection and try again.
          </p>
          <button
            onClick={loadDashboard}
            className="btn-primary inline-flex items-center gap-2 mt-5"
          >
            <RefreshCw size={16} />
            Retry
          </button>
        </div>
      </main>
    );
  }

  const statCards = [
    {
      label: "Total Posts",
      value: stats?.totalPosts || 0,
      icon: FileText,
    },
    {
      label: "Total Views",
      value: stats?.totalViews || 0,
      icon: Eye,
    },
    {
      label: "Total Likes",
      value: stats?.totalLikes || 0,
      icon: Heart,
    },
    {
      label: "Followers",
      value: profile?.followersCount || 0,
      icon: Users,
    },
  ];

  return (
    <main className="max-w-6xl mx-auto px-5 py-8 sm:py-10 pb-20 space-y-8 sm:space-y-10">
      {/* HEADER */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-ink dark:text-ink-dark">
            {getGreeting()}, {profile?.name || user?.name?.split(" ")[0]} 👋
          </h1>
          <p className="text-sm text-ink-muted dark:text-ink-muted-dark mt-1.5">
            Here's how your content is performing.
          </p>
        </div>

        <Link
          to="/create"
          className="btn-primary inline-flex items-center justify-center gap-2 shrink-0"
        >
          <Plus size={17} />
          Create Post
        </Link>
      </section>

      {/* STATS */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {statCards.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="rounded-2xl border border-surface-border dark:border-surface-border-dark bg-white dark:bg-surface-dark p-4 sm:p-5"
          >
            <Icon size={20} className="text-primary" />
            <p className="text-xl sm:text-2xl font-bold mt-3 sm:mt-4 text-ink dark:text-ink-dark">
              {value.toLocaleString()}
            </p>
            <p className="text-xs sm:text-sm text-ink-muted dark:text-ink-muted-dark">{label}</p>
          </div>
        ))}
      </section>

      {/* CONTENT PERFORMANCE */}
      <PerformanceChart posts={posts} />

      {/* QUICK ACTIONS + RECENT ACTIVITY */}
      <section className="grid lg:grid-cols-2 gap-6">
        <QuickActions />
        <RecentActivity activity={activity} />
      </section>

      {/* YOUR POSTS */}
      <section>
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-xl sm:text-2xl font-display font-bold text-ink dark:text-ink-dark">
            Your Posts
          </h2>

          <Link
            to="/profile"
            className="text-sm text-primary font-semibold flex items-center gap-1"
          >
            View all
            <ArrowRight size={14} />
          </Link>
        </div>

        {posts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-surface-border dark:border-surface-border-dark p-10 text-center">
            <FileText size={25} className="mx-auto text-primary" />
            <h3 className="mt-4 font-semibold text-ink dark:text-ink-dark">No posts yet</h3>
            <p className="mt-2 text-sm text-ink-muted dark:text-ink-muted-dark">
              Create your first blog post to get started.
            </p>
            <Link to="/create" className="btn-primary inline-flex mt-5">
              Create Post
            </Link>
          </div>
        ) : (
          <div className="rounded-2xl border border-surface-border dark:border-surface-border-dark bg-white dark:bg-surface-dark px-4 sm:px-5 divide-y divide-surface-border dark:divide-surface-border-dark">
            {posts.slice(0, 8).map((post) => (
              <DashboardPostRow key={post._id} post={post} onDeleted={handlePostDeleted} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default Dashboard;