import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  Heart,
  MessageCircle,
  Send,
  ChevronRight,
  Bookmark,
  Edit,
  Trash2,
  Check,
  X,
} from "lucide-react";
import toast from "react-hot-toast";

import {
  getPostById,
  toggleLike,
  toggleBookmark,
} from "../services/postService";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { mediaUrl } from "../utils/media";

const PostDetails = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  // Prefer real browser-history back (wherever the user actually came
  // from — Explore, Search, Notifications, Profile, etc.) and only fall
  // back to Home if this post was opened directly (no in-app history,
  // e.g. a shared link opened in a new tab).
  const handleBack = () => {
    if (location.key !== "default") {
      navigate(-1);
    } else {
      navigate("/");
    }
  };
  const { user, isAuthenticated } = useAuth();

  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);

  const [loading, setLoading] = useState(true);
  const [loadingComments, setLoadingComments] = useState(true);

  const [commentText, setCommentText] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);

  // LIKE / BOOKMARK
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [bookmarked, setBookmarked] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);

  // COMMENT EDIT
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editingCommentText, setEditingCommentText] = useState("");
  const [savingComment, setSavingComment] = useState(false);

  // MEDIA
  const [mediaIndex, setMediaIndex] = useState(0);
  const videoRef = useRef(null);

  // --------------------------------------------------
  // RESET MEDIA WHEN POST CHANGES
  // --------------------------------------------------

  useEffect(() => {
    setMediaIndex(0);
  }, [id]);

  // --------------------------------------------------
  // FETCH POST
  // --------------------------------------------------

  useEffect(() => {
    const fetchPost = async () => {
      try {
        setLoading(true);

        const postData = await getPostById(id);
        const postResult = postData?.post || postData;

        console.log("POST DETAILS:", postResult);

        setPost(postResult);

        setLiked(Boolean(postResult?.isLikedByMe));
        setLikeCount(postResult?.likeCount || 0);
        setBookmarked(Boolean(postResult?.isBookmarkedByMe));
      } catch (error) {
        console.error("Failed to fetch post:", error);

        toast.error(
          error.response?.data?.message || "Failed to load post"
        );

        setPost(null);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchPost();
    }
  }, [id]);

  // --------------------------------------------------
  // FETCH COMMENTS
  // --------------------------------------------------

  useEffect(() => {
    const fetchComments = async () => {
      if (!id) return;

      try {
        setLoadingComments(true);

        const response = await api.get(`/posts/${id}/comments`);

        const commentsData =
          response.data?.data?.comments ||
          response.data?.comments ||
          response.data?.data ||
          [];

        setComments(
          Array.isArray(commentsData) ? commentsData : []
        );
      } catch (error) {
        console.error("Failed to fetch comments:", error);
        setComments([]);
      } finally {
        setLoadingComments(false);
      }
    };

    fetchComments();
  }, [id]);

  // --------------------------------------------------
  // PAGE SCROLL
  // --------------------------------------------------

  const initialScrollHandledRef = useRef(false);

  useEffect(() => {
    initialScrollHandledRef.current = false;
  }, [id]);

  useEffect(() => {
    if (loading || !post || initialScrollHandledRef.current) {
      return;
    }

    initialScrollHandledRef.current = true;

    // Opened from Home/Profile with #comments
    if (location.hash === "#comments") {
      const scrollToComments = () => {
        const commentsSection =
          document.getElementById("comments");

        if (commentsSection) {
          commentsSection.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }
      };

      const timer1 = setTimeout(scrollToComments, 100);
      const timer2 = setTimeout(scrollToComments, 500);
      const timer3 = setTimeout(scrollToComments, 900);

      return () => {
        clearTimeout(timer1);
        clearTimeout(timer2);
        clearTimeout(timer3);
      };
    }

    // Normal opening -> start at top
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "auto",
    });
  }, [id, loading, post, location.hash]);

  // --------------------------------------------------
  // CURRENT USER
  // --------------------------------------------------

  const currentUserId = user?._id || user?.id;

  // --------------------------------------------------
  // AUTHOR
  // --------------------------------------------------

  const getAuthorName = () => {
    if (!post) return "Unknown User";

    return (
      post.author?.name ||
      post.user?.name ||
      post.username ||
      post.authorName ||
      "Unknown User"
    );
  };

  // --------------------------------------------------
  // DATE
  // --------------------------------------------------

  const formatDate = (date) => {
    if (!date) return "";

    try {
      return new Date(date).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } catch {
      return "";
    }
  };

  // --------------------------------------------------
  // MEDIA
  // --------------------------------------------------

  const getMediaList = () => {
    if (!post) return [];

    if (Array.isArray(post.media)) {
      return post.media.filter(Boolean);
    }

    if (post.picture) {
      return [
        {
          url: post.picture,
          type: "image",
        },
      ];
    }

    if (post.image) {
      return [
        {
          url: post.image,
          type: "image",
        },
      ];
    }

    if (post.mediaUrl) {
      return [
        {
          url: post.mediaUrl,
          type: post.mediaType || "image",
        },
      ];
    }

    if (post.file) {
      return [
        {
          url: post.file,
          type: post.mediaType || "image",
        },
      ];
    }

    return [];
  };

  const mediaList = getMediaList();
  const currentMedia = mediaList[mediaIndex];

  // --------------------------------------------------
  // NEXT MEDIA
  // --------------------------------------------------

  const handleNextMedia = () => {
    if (mediaList.length <= 1) return;

    setMediaIndex((prev) =>
      prev === mediaList.length - 1 ? 0 : prev + 1
    );
  };

  // --------------------------------------------------
  // KEYBOARD MEDIA NAVIGATION
  // --------------------------------------------------

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (mediaList.length <= 1) return;

      const target = event.target;

      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable
      ) {
        return;
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();

        setMediaIndex((prev) =>
          prev === mediaList.length - 1 ? 0 : prev + 1
        );
      }

      if (event.key === "ArrowLeft") {
        event.preventDefault();

        setMediaIndex((prev) =>
          prev === 0 ? mediaList.length - 1 : prev - 1
        );
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mediaList.length]);

  // --------------------------------------------------
  // AUTOPLAY VIDEO
  // --------------------------------------------------

  useEffect(() => {
    if (!currentMedia) return;

    const mediaType =
      currentMedia?.type ||
      post?.mediaType ||
      "image";

    if (mediaType === "video" && videoRef.current) {
      videoRef.current.currentTime = 0;

      videoRef.current.play().catch(() => {
        console.log("Video autoplay was blocked by browser.");
      });
    }
  }, [mediaIndex, currentMedia, post]);

  // --------------------------------------------------
  // LIKE
  // --------------------------------------------------

  const handleLike = async () => {
    if (!isAuthenticated && !user) {
      toast.error("Log in to like posts.");
      return;
    }

    if (actionBusy) return;

    const previousLiked = liked;
    const previousCount = likeCount;

    setLiked(!previousLiked);

    setLikeCount((count) =>
      previousLiked ? Math.max(0, count - 1) : count + 1
    );

    setActionBusy(true);

    try {
      const updated = await toggleLike(post._id);

      // Do NOT update post here.
      // This prevents the page from scrolling to top.

      setLiked(Boolean(updated?.isLikedByMe));

      setLikeCount(
        typeof updated?.likeCount === "number"
          ? updated.likeCount
          : previousLiked
          ? Math.max(0, previousCount - 1)
          : previousCount + 1
      );
    } catch (error) {
      console.error("Failed to like post:", error);

      setLiked(previousLiked);
      setLikeCount(previousCount);

      toast.error(
        error.response?.data?.message ||
          "Couldn't update like. Try again."
      );
    } finally {
      setActionBusy(false);
    }
  };

  // --------------------------------------------------
  // BOOKMARK / SAVE
  // --------------------------------------------------

  const handleBookmark = async () => {
    if (!isAuthenticated && !user) {
      toast.error("Log in to bookmark posts.");
      return;
    }

    if (actionBusy) return;

    const previousBookmarked = bookmarked;

    setBookmarked(!previousBookmarked);
    setActionBusy(true);

    try {
      const updated = await toggleBookmark(post._id);

      // Do NOT update post here.
      // This prevents the page from scrolling to top.

      setBookmarked(Boolean(updated?.isBookmarkedByMe));
    } catch (error) {
      console.error("Failed to bookmark post:", error);

      setBookmarked(previousBookmarked);

      toast.error(
        error.response?.data?.message ||
          "Couldn't update bookmark. Try again."
      );
    } finally {
      setActionBusy(false);
    }
  };

  // --------------------------------------------------
  // GO TO COMMENTS
  // --------------------------------------------------

  const handleCommentsClick = () => {
    const commentsSection =
      document.getElementById("comments");

    if (commentsSection) {
      commentsSection.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });

      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${window.location.search}#comments`
      );
    }
  };

  // --------------------------------------------------
  // ADD COMMENT
  // --------------------------------------------------

  const handleCommentSubmit = async (e) => {
    e.preventDefault();

    const text = commentText.trim();

    if (!text) {
      toast.error("Please write a comment");
      return;
    }

    if (!user) {
      toast.error("Please login first");
      return;
    }

    try {
      setSubmittingComment(true);

      const response = await api.post(`/posts/${id}/comments`, {
        content: text,
        text,
        comment: text,
        name: user.name,
        email: user.email,
      });

      const newComment =
        response.data?.data?.comment ||
        response.data?.comment ||
        response.data?.data;

      if (newComment) {
        setComments((prev) => [...prev, newComment]);
      } else {
        const commentsResponse = await api.get(
          `/posts/${id}/comments`
        );

        const refreshedComments =
          commentsResponse.data?.data?.comments ||
          commentsResponse.data?.comments ||
          commentsResponse.data?.data ||
          [];

        setComments(
          Array.isArray(refreshedComments)
            ? refreshedComments
            : []
        );
      }

      setCommentText("");

      toast.success("Comment added");
    } catch (error) {
      console.error("Failed to add comment:", error);

      toast.error(
        error.response?.data?.message ||
          "Failed to add comment"
      );
    } finally {
      setSubmittingComment(false);
    }
  };

  // --------------------------------------------------
  // START EDIT COMMENT
  // --------------------------------------------------

  const handleStartEditComment = (comment) => {
    const existingText =
      comment.content ||
      comment.text ||
      comment.comment ||
      "";

    setEditingCommentId(comment._id);
    setEditingCommentText(existingText);
  };

  // --------------------------------------------------
  // CANCEL EDIT COMMENT
  // --------------------------------------------------

  const handleCancelEditComment = () => {
    setEditingCommentId(null);
    setEditingCommentText("");
  };

  // --------------------------------------------------
  // SAVE EDITED COMMENT
  // --------------------------------------------------

  const handleSaveComment = async (commentId) => {
    const text = editingCommentText.trim();

    if (!text) {
      toast.error("Comment cannot be empty");
      return;
    }

    if (!user) {
      toast.error("Please login first");
      return;
    }

    try {
      setSavingComment(true);

      const response = await api.put(
        `/comments/${commentId}`,
        {
          content: text,
          text,
          comment: text,
        }
      );

      const updatedComment =
        response.data?.data?.comment ||
        response.data?.comment ||
        response.data?.data;

      if (updatedComment) {
        setComments((prev) =>
          prev.map((comment) =>
            comment._id === commentId
              ? updatedComment
              : comment
          )
        );
      } else {
        setComments((prev) =>
          prev.map((comment) =>
            comment._id === commentId
              ? {
                  ...comment,
                  content: text,
                  text,
                  comment: text,
                }
              : comment
          )
        );
      }

      setEditingCommentId(null);
      setEditingCommentText("");

      toast.success("Comment updated");
    } catch (error) {
      console.error("Failed to update comment:", error);

      toast.error(
        error.response?.data?.message ||
          "Failed to update comment"
      );
    } finally {
      setSavingComment(false);
    }
  };

  // --------------------------------------------------
  // DELETE COMMENT
  // --------------------------------------------------

  const handleDeleteComment = async (commentId) => {
    if (!commentId) return;

    if (!user) {
      toast.error("Please login first");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to delete this comment?"
    );

    if (!confirmed) return;

    try {
      await api.delete(`/comments/${commentId}`);

      setComments((prev) =>
        prev.filter(
          (comment) => comment._id !== commentId
        )
      );

      toast.success("Comment deleted");
    } catch (error) {
      console.error("Failed to delete comment:", error);

      toast.error(
        error.response?.data?.message ||
          "Failed to delete comment"
      );
    }
  };

  // --------------------------------------------------
  // LOADING
  // --------------------------------------------------

  if (loading) {
    return (
      <main className="max-w-2xl mx-auto px-5 py-10">
        <div className="card p-10 text-center">
          <p className="text-ink-muted dark:text-ink-muted-dark">
            Loading post...
          </p>
        </div>
      </main>
    );
  }

  // --------------------------------------------------
  // NOT FOUND
  // --------------------------------------------------

  if (!post) {
    return (
      <main className="max-w-2xl mx-auto px-5 py-10">
        <div className="card p-10 text-center">
          <h1 className="text-2xl font-bold mb-3">
            Post not found
          </h1>

          <button
            type="button"
            onClick={handleBack}
            className="btn-primary inline-flex items-center gap-2"
          >
            <ArrowLeft size={18} />
            Back
          </button>
        </div>
      </main>
    );
  }

  // --------------------------------------------------
  // CATEGORIES
  // --------------------------------------------------

  const categories = Array.isArray(post.categories)
    ? post.categories
    : post.category
    ? [post.category]
    : [];

  // --------------------------------------------------
  // TAGS
  // --------------------------------------------------

  const tags = Array.isArray(post.tags)
    ? post.tags
    : typeof post.tags === "string"
    ? post.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean)
    : [];

  // --------------------------------------------------
  // PAGE
  // --------------------------------------------------

  return (
    <main className="max-w-2xl mx-auto px-5 py-10">
      {/* BACK */}

      <div className="mb-8">
        <button
          type="button"
          onClick={handleBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-ink-muted dark:text-ink-muted-dark hover:text-primary-600 dark:hover:text-primary-400 transition"
        >
          <ArrowLeft size={18} />
          Back
        </button>
      </div>

      {/* BLOG ARTICLE */}

      <article>
        {/* CATEGORY */}

        {categories.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-5">
            {categories.map((category) => (
              <span
                key={category}
                className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide bg-primary-100 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300"
              >
                {category}
              </span>
            ))}
          </div>
        )}

        {/* TITLE */}

        <h1 className="text-2xl sm:text-4xl font-display font-bold leading-tight text-ink dark:text-ink-dark">
          {post.title}
        </h1>

        {/* AUTHOR + DATE */}

        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 mt-5 text-sm text-ink-muted dark:text-ink-muted-dark">
          <span className="font-medium text-ink dark:text-ink-dark">
            By {getAuthorName()}
          </span>

          <span>•</span>

          <span className="inline-flex items-center gap-1.5">
            <Calendar size={15} />

            {formatDate(
              post.createdDate ||
                post.createdAt ||
                post.date
            )}
          </span>
        </div>

        {/* MEDIA */}

        {mediaList.length > 0 && currentMedia && (
          <div className="mt-8">
            <div className="relative w-full overflow-hidden rounded-2xl bg-surface-muted dark:bg-surface-dark border border-surface-border dark:border-surface-border-dark">
              {(
                currentMedia?.type ||
                post.mediaType ||
                "image"
              ) === "video" ? (
                <video
                  ref={videoRef}
                  key={mediaUrl(
                    currentMedia?.url || currentMedia
                  )}
                  src={mediaUrl(
                    currentMedia?.url || currentMedia
                  )}
                  controls
                  autoPlay
                  muted
                  playsInline
                  className="w-full h-[400px] object-contain"
                />
              ) : (
                <img
                  key={mediaUrl(
                    currentMedia?.url || currentMedia
                  )}
                  src={mediaUrl(
                    currentMedia?.url || currentMedia
                  )}
                  alt={post.title}
                  className="w-full h-[400px] object-contain"
                  onError={() => {
                    console.error(
                      "Image failed:",
                      mediaUrl(
                        currentMedia?.url || currentMedia
                      )
                    );
                  }}
                />
              )}

              {/* NEXT MEDIA */}

              {mediaList.length > 1 && (
                <button
                  type="button"
                  onClick={handleNextMedia}
                  aria-label="Next media"
                  className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center transition-all duration-200 shadow-lg z-10"
                >
                  <ChevronRight size={26} />
                </button>
              )}

              {/* MEDIA COUNTER */}

              {mediaList.length > 1 && (
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-full bg-black/70 text-white text-sm font-medium">
                  {mediaIndex + 1} / {mediaList.length}
                </div>
              )}
            </div>
          </div>
        )}

        {/* CONTENT */}

        {(post.content || post.description) && (
          <div className="mt-10">
            <div className="whitespace-pre-wrap break-words leading-7 text-base text-ink dark:text-ink-dark">
              {post.content || post.description}
            </div>
          </div>
        )}

        {/* TAGS */}

        {tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-10 pt-6 border-t border-surface-border dark:border-surface-border-dark">
            {tags.map((tag) => (
              <span
                key={tag}
                className="px-3 py-1 rounded-full text-sm bg-primary-50 text-primary-600 dark:bg-primary-950 dark:text-primary-300"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* ACTIONS */}

        <div className="flex flex-wrap items-center gap-6 mt-8 pt-6 border-t border-surface-border dark:border-surface-border-dark">
          {/* LIKE */}

          <button
            type="button"
            onClick={handleLike}
            disabled={actionBusy}
            className={`inline-flex items-center gap-2 text-sm font-medium transition ${
              liked
                ? "text-red-500"
                : "text-ink-muted dark:text-ink-muted-dark hover:text-red-500"
            }`}
          >
            <Heart
              size={21}
              fill={liked ? "currentColor" : "none"}
            />

            <span>
              {likeCount}{" "}
              {likeCount === 1 ? "Like" : "Likes"}
            </span>
          </button>

          {/* COMMENTS */}

          <button
            type="button"
            onClick={handleCommentsClick}
            className="inline-flex items-center gap-2 text-sm font-medium text-ink-muted dark:text-ink-muted-dark hover:text-primary transition"
          >
            <MessageCircle size={21} />

            <span>
              {comments.length}{" "}
              {comments.length === 1
                ? "Comment"
                : "Comments"}
            </span>
          </button>

          {/* SAVE */}

          <button
            type="button"
            onClick={handleBookmark}
            disabled={actionBusy}
            className={`inline-flex items-center gap-2 text-sm font-medium transition ${
              bookmarked
                ? "text-primary"
                : "text-ink-muted dark:text-ink-muted-dark hover:text-primary"
            }`}
            title={
              bookmarked
                ? "Remove from saved"
                : "Save post"
            }
          >
            <Bookmark
              size={21}
              fill={
                bookmarked
                  ? "currentColor"
                  : "none"
              }
            />

            <span>
              {bookmarked ? "Saved" : "Save"}
            </span>
          </button>
        </div>
      </article>

      {/* COMMENTS SECTION */}

      <section
        id="comments"
        className="mt-12 pt-8 border-t border-surface-border dark:border-surface-border-dark"
      >
        <h2 className="text-2xl font-display font-bold text-ink dark:text-ink-dark mb-6">
          Comments

          <span className="ml-2 text-base font-normal text-ink-muted dark:text-ink-muted-dark">
            ({comments.length})
          </span>
        </h2>

        {/* ADD COMMENT */}

        {user ? (
          <form
            onSubmit={handleCommentSubmit}
            className="mb-10"
          >
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={commentText}
                onChange={(e) =>
                  setCommentText(e.target.value)
                }
                placeholder="Write a comment..."
                className="input flex-1"
                disabled={submittingComment}
              />

              <button
                type="submit"
                disabled={submittingComment}
                className="btn-primary inline-flex items-center justify-center gap-2"
              >
                <Send size={17} />

                {submittingComment
                  ? "Posting..."
                  : "Post Comment"}
              </button>
            </div>
          </form>
        ) : (
          <div className="mb-10 p-4 rounded-lg bg-surface-muted dark:bg-surface-dark">
            <p className="text-sm text-ink-muted dark:text-ink-muted-dark">
              Please{" "}
              <Link
                to="/login"
                className="text-primary-600 font-medium hover:underline"
              >
                login
              </Link>{" "}
              to comment.
            </p>
          </div>
        )}

        {/* COMMENTS LIST */}

        {loadingComments ? (
          <p className="text-sm text-ink-muted dark:text-ink-muted-dark">
            Loading comments...
          </p>
        ) : comments.length === 0 ? (
          <p className="text-sm text-ink-muted dark:text-ink-muted-dark">
            No comments yet. Be the first to comment!
          </p>
        ) : (
          <div className="space-y-6">
            {comments.map((comment) => {
              const commentUserId =
                comment.user?._id ||
                comment.user?.id ||
                comment.user ||
                comment.userId ||
                comment.author?._id ||
                comment.author?.id ||
                comment.author;

              const commentOwner =
                currentUserId &&
                commentUserId &&
                String(currentUserId) ===
                  String(commentUserId);

              const commentContent =
                comment.content ||
                comment.text ||
                comment.comment ||
                "";

              const isEditing =
                editingCommentId === comment._id;

              return (
                <div
                  key={comment._id}
                  className="pb-6 border-b border-surface-border dark:border-surface-border-dark last:border-0"
                >
                  {/* COMMENT HEADER */}

                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-semibold text-sm text-ink dark:text-ink-dark">
                        {comment.user?.name ||
                          comment.author?.name ||
                          comment.name ||
                          comment.username ||
                          "User"}
                      </p>

                      <p className="text-xs text-ink-muted dark:text-ink-muted-dark mt-1">
                        {formatDate(
                          comment.updatedAt ||
                            comment.createdAt ||
                            comment.createdDate
                        )}
                      </p>
                    </div>

                    {/* COMMENT EDIT / DELETE */}

                    {commentOwner && !isEditing && (
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            handleStartEditComment(comment)
                          }
                          className="text-ink-muted dark:text-ink-muted-dark hover:text-primary transition"
                          title="Edit comment"
                        >
                          <Edit size={16} />
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            handleDeleteComment(
                              comment._id
                            )
                          }
                          className="text-red-500 hover:text-red-700 transition"
                          title="Delete comment"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* EDIT COMMENT */}

                  {isEditing ? (
                    <div className="mt-3">
                      <textarea
                        value={editingCommentText}
                        onChange={(e) =>
                          setEditingCommentText(
                            e.target.value
                          )
                        }
                        rows={3}
                        className="input w-full resize-none"
                        disabled={savingComment}
                      />

                      <div className="flex items-center gap-3 mt-3">
                        <button
                          type="button"
                          onClick={() =>
                            handleSaveComment(
                              comment._id
                            )
                          }
                          disabled={savingComment}
                          className="btn-primary inline-flex items-center gap-2"
                        >
                          <Check size={16} />

                          {savingComment
                            ? "Saving..."
                            : "Save"}
                        </button>

                        <button
                          type="button"
                          onClick={
                            handleCancelEditComment
                          }
                          disabled={savingComment}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-ink-muted dark:text-ink-muted-dark hover:bg-surface-muted dark:hover:bg-surface-dark transition"
                        >
                          <X size={16} />
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-3 text-sm sm:text-base leading-7 text-ink dark:text-ink-dark">
                      {commentContent}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
};

export default PostDetails;