import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Heart,
  MessageCircle,
  Bookmark,
  ImageIcon,
  Video,
  MoreVertical,
  Pencil,
  Trash2,
  Share2,
  Flag,
  EyeOff,
} from "lucide-react";
import { mediaUrl } from "../utils/media";
import {
  toggleLike,
  toggleBookmark,
  deletePost,
} from "../services/postService";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

export default function PostCard({ post }) {
  const { isAuthenticated, user } = useAuth();

  const [expanded, setExpanded] = useState(false);

  // Three-dot menu
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  // Local optimistic copy of the like/bookmark state
  const [liked, setLiked] = useState(post.isLikedByMe);
  const [likeCount, setLikeCount] = useState(post.likeCount || 0);
  const [bookmarked, setBookmarked] = useState(post.isBookmarkedByMe);
  const [busy, setBusy] = useState(false);

  const media = post.media || [];

  const firstImage = media.find((item) => item.type === "image");
  const firstVideo = media.find((item) => item.type === "video");
  const hasMedia = media.length > 0;

  // --------------------------------------------------
  // Check whether this post belongs to the logged-in user
  // --------------------------------------------------

  const currentUserId = user?._id || user?.id;

  const postUserId =
    post?.user?._id ||
    post?.user?.id ||
    post?.author?._id ||
    post?.author?.id ||
    post?.userId ||
    post?.authorId;

  const isOwner =
    (currentUserId &&
      postUserId &&
      String(currentUserId) === String(postUserId)) ||
    (user?.username &&
      post?.username &&
      user.username === post.username) ||
    (user?.email &&
      post?.email &&
      user.email === post.email);

  // --------------------------------------------------
  // Close menu when clicking outside
  // --------------------------------------------------

  useEffect(() => {
    // Only listen while the menu is actually open — with many PostCards
    // on one page (Home/Search/Profile can render dozens), an unconditional
    // listener per card meant every click anywhere on the page triggered a
    // DOM check in every single card, even when no menu was open. This
    // keeps that cost at (at most) one active listener at a time.
    if (!menuOpen) return;

    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [menuOpen]);

  // --------------------------------------------------
  // Like
  // --------------------------------------------------

  const handleLike = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      toast.error("Log in to like posts.");
      return;
    }

    if (busy) return;

    const wasLiked = liked;

    setLiked(!wasLiked);
    setLikeCount((c) => (wasLiked ? c - 1 : c + 1));
    setBusy(true);

    try {
      const updated = await toggleLike(post._id);

      setLiked(updated.isLikedByMe);
      setLikeCount(updated.likeCount);
    } catch (err) {
      setLiked(wasLiked);
      setLikeCount((c) => (wasLiked ? c + 1 : c - 1));

      toast.error("Couldn't update like. Try again.");
    } finally {
      setBusy(false);
    }
  };

  // --------------------------------------------------
  // Bookmark
  // --------------------------------------------------

  const handleBookmark = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      toast.error("Log in to bookmark posts.");
      return;
    }

    if (busy) return;

    const wasBookmarked = bookmarked;

    setBookmarked(!wasBookmarked);
    setBusy(true);

    try {
      const updated = await toggleBookmark(post._id);

      setBookmarked(updated.isBookmarkedByMe);
    } catch (err) {
      setBookmarked(wasBookmarked);

      toast.error("Couldn't update bookmark. Try again.");
    } finally {
      setBusy(false);
    }
  };

  // --------------------------------------------------
  // Share
  // --------------------------------------------------

  const handleShare = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    setMenuOpen(false);

    const postUrl = `${window.location.origin}/posts/${post._id}`;

    try {
      if (navigator.share) {
        await navigator.share({
          title: post.title,
          text: `Check out this post: ${post.title}`,
          url: postUrl,
        });
      } else {
        await navigator.clipboard.writeText(postUrl);
        toast.success("Post link copied!");
      }
    } catch (err) {
      if (err?.name !== "AbortError") {
        toast.error("Couldn't share the post.");
      }
    }
  };

  // --------------------------------------------------
  // Delete
  // --------------------------------------------------

  const handleDelete = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    setMenuOpen(false);

    const confirmed = window.confirm(
      "Are you sure you want to delete this post? This action cannot be undone."
    );

    if (!confirmed) return;

    try {
      await deletePost(post._id);

      toast.success("Post deleted successfully.");

      window.location.reload();
    } catch (err) {
      console.error(err);
      toast.error("Couldn't delete the post. Try again.");
    }
  };

  // --------------------------------------------------
  // Edit
  // --------------------------------------------------

  const handleEdit = (e) => {
    // IMPORTANT:
    // Do NOT use preventDefault here.
    // It would cancel the React Router Link navigation.
    e.stopPropagation();

    setMenuOpen(false);
  };

  // --------------------------------------------------
  // Report
  // --------------------------------------------------

  const handleReport = (e) => {
    e.preventDefault();
    e.stopPropagation();

    setMenuOpen(false);

    toast.success("Thanks. We'll review this post.");
  };

  // --------------------------------------------------
  // Not interested
  // --------------------------------------------------

  const handleNotInterested = (e) => {
    e.preventDefault();
    e.stopPropagation();

    setMenuOpen(false);

    toast.success("You won't see this post again.");
  };

  return (
    <article className="card overflow-hidden h-full flex flex-col">
      {/* -------------------------------- */}
      {/* Media preview */}
      {/* -------------------------------- */}

      {hasMedia && (
        <Link to={`/posts/${post._id}`}>
          <div className="relative bg-black">
            {firstImage ? (
              <img
                src={mediaUrl(firstImage.url)}
                alt={post.title}
                loading="lazy"
                className="w-full h-56 object-cover"
              />
            ) : firstVideo ? (
              <video
                src={mediaUrl(firstVideo.url)}
                className="w-full h-56 object-cover"
                controls
                preload="none"
              />
            ) : null}

            {media.length > 1 && (
              <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-black/70 text-white text-xs flex items-center gap-1.5">
                <ImageIcon size={12} />
                {media.length} media
              </div>
            )}

            {firstVideo && !firstImage && (
              <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/70 text-white text-xs flex items-center gap-1.5">
                <Video size={12} />
                Video
              </div>
            )}
          </div>
        </Link>
      )}

      {/* -------------------------------- */}
      {/* Post content */}
      {/* -------------------------------- */}

      <div className="p-5 flex flex-col flex-1">
        {/* Category + Three dot menu */}

        <div className="flex items-start justify-between gap-3">
          {post.category ? (
            <span className="text-xs font-medium text-primary uppercase tracking-wide">
              {post.category}
            </span>
          ) : (
            <span />
          )}

          {/* Three dot menu */}

          <div className="relative -mt-2 -mr-2" ref={menuRef}>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setMenuOpen((prev) => !prev);
              }}
              className="p-2 rounded-full text-ink-muted dark:text-ink-muted-dark hover:bg-black/5 dark:hover:bg-white/10 hover:text-ink transition-colors"
              aria-label="Post options"
              aria-expanded={menuOpen}
            >
              <MoreVertical size={20} />
            </button>

            {menuOpen && (
              <div className="absolute right-0 top-10 z-50 w-48 rounded-xl border border-surface-border dark:border-surface-border-dark bg-white dark:bg-surface-dark shadow-lg py-1">
                {isOwner ? (
                  <>
                    {/* Edit */}

                    <Link
                      to={`/posts/${post._id}/edit`}
                      onClick={handleEdit}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-ink dark:text-ink-dark hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                    >
                      <Pencil size={16} />
                      Edit post
                    </Link>

                    {/* Delete */}

                    <button
                      type="button"
                      onClick={handleDelete}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                    >
                      <Trash2 size={16} />
                      Delete post
                    </button>

                    {/* Share */}

                    <button
                      type="button"
                      onClick={handleShare}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-ink dark:text-ink-dark hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                    >
                      <Share2 size={16} />
                      Share post
                    </button>
                  </>
                ) : (
                  <>
                    {/* Share */}

                    <button
                      type="button"
                      onClick={handleShare}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-ink dark:text-ink-dark hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                    >
                      <Share2 size={16} />
                      Share post
                    </button>

                    {/* Report */}

                    <button
                      type="button"
                      onClick={handleReport}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-ink dark:text-ink-dark hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                    >
                      <Flag size={16} />
                      Report post
                    </button>

                    {/* Not interested */}

                    <button
                      type="button"
                      onClick={handleNotInterested}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-ink dark:text-ink-dark hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                    >
                      <EyeOff size={16} />
                      Not interested
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Title */}

        <Link to={`/posts/${post._id}`}>
          <h2 className="font-display font-bold text-xl mt-1.5 leading-snug line-clamp-2 hover:text-primary transition-colors">
            {post.title}
          </h2>
        </Link>

        {/* Description */}

        {post.content && (
          <p className="text-sm text-ink-muted dark:text-ink-muted-dark mt-2 leading-6">
            {expanded || post.content.length <= 150
              ? post.content
              : `${post.content.slice(0, 150).trim()}...`}

            {post.content.length > 150 && (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setExpanded((prev) => !prev);
                }}
                className="text-primary font-semibold hover:underline ml-1"
              >
                {expanded ? "Show less" : "Read more"}
              </button>
            )}
          </p>
        )}

        {/* Tags */}

        {post.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3 mb-5">
            {post.tags.map((tag) => (
              <Link
                key={tag}
                to={`/?tag=${encodeURIComponent(tag)}`}
                onClick={(e) => e.stopPropagation()}
                className="text-xs px-2 py-1 rounded-full bg-black/5 dark:bg-white/5 text-ink-muted dark:text-ink-muted-dark hover:bg-primary-50 dark:hover:bg-primary-900/30 hover:text-primary transition-colors"
              >
                #{tag}
              </Link>
            ))}
          </div>
        )}

        {/* -------------------------------- */}
        {/* Actions */}
        {/* -------------------------------- */}

        <div className="flex items-center gap-5 mt-auto pt-3 border-t border-surface-border dark:border-surface-border-dark">
          {/* Like */}

          <button
            type="button"
            onClick={handleLike}
            className={`flex items-center gap-1.5 text-sm transition-colors ${
              liked
                ? "text-red-500"
                : "text-ink-muted dark:text-ink-muted-dark hover:text-red-500"
            }`}
          >
            <Heart size={17} fill={liked ? "currentColor" : "none"} />
            {likeCount}
          </button>

          {/* Comments */}

          <Link
            to={`/posts/${post._id}#comments`}
            onClick={(e) => e.stopPropagation()}
            className="flex items-center gap-1.5 text-sm text-ink-muted dark:text-ink-muted-dark hover:text-primary transition-colors"
          >
            <MessageCircle size={17} />
            {post.commentsCount || post.comments?.length || 0}
          </Link>

          {/* Bookmark */}

          <button
            type="button"
            onClick={handleBookmark}
            className={`flex items-center gap-1.5 text-sm transition-colors ${
              bookmarked
                ? "text-primary"
                : "text-ink-muted dark:text-ink-muted-dark hover:text-primary"
            }`}
          >
            <Bookmark size={17} fill={bookmarked ? "currentColor" : "none"} />
          </button>
        </div>
      </div>
    </article>
  );
}