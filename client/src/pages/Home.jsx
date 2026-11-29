
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import {
  Plus,
  ArrowRight,
  Heart,
  MessageCircle,
  Sparkles,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { getPosts } from "../services/postService";
import { CATEGORIES, CATEGORY_COLORS } from "../utils/categories";
import { mediaUrl } from "../utils/media";
import PostCard from "../components/PostCard";
import LoadingSkeleton from "../components/LoadingSkeleton";
import EmptyState from "../components/EmptyState";

export default function Home() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [posts, setPosts] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [selectedTag, setSelectedTag] = useState(searchParams.get("tag") || null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const loadPosts = async (pageToLoad = 1, filters = {}) => {
    const tag = "tag" in filters ? filters.tag : selectedTag;

    setLoading(true);
    setError(false);

    try {
      const data = await getPosts({
        page: pageToLoad,
        limit: 10,
        ...(tag ? { tag } : {}),
      });

      setPosts(data.posts);
      setPagination(data.pagination);
      setPage(pageToLoad);
    } catch (err) {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const tagFromUrl = searchParams.get("tag");

    loadPosts(1, { tag: tagFromUrl || null });

    if (tagFromUrl) setSelectedTag(tagFromUrl);

    if (tagFromUrl) {
      setTimeout(() => {
        document
          .getElementById("latest-posts")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const clearTagFilter = () => {
    setSelectedTag(null);
    setSearchParams({});
    loadPosts(1, { tag: null });
  };

  const isFiltered = Boolean(selectedTag);
  const showFeatured = !isFiltered && page === 1 && posts.length > 0;
  const featuredPost = showFeatured ? posts[0] : null;
  const gridPosts = showFeatured ? posts.slice(1) : posts;

  const activeFilterLabel = selectedTag ? `#${selectedTag}` : null;

  return (
    <div className="max-w-6xl mx-auto px-5 py-10 space-y-14">

      {/* Hero */}
      <section className="rounded-card bg-gradient-to-br from-primary-50 to-accent-50 dark:from-primary-900/30 dark:to-accent-900/20 border border-surface-border dark:border-surface-border-dark p-8 md:p-12 flex flex-col md:flex-row items-center gap-8">
        <div className="flex-1">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-primary-700 dark:text-primary-200 bg-white/70 dark:bg-black/30 px-3 py-1.5 rounded-full">
            <Sparkles size={13} /> Welcome back, {user?.name?.split(" ")[0]}
          </span>

          <h1 className="mt-4 font-display font-extrabold text-3xl md:text-4xl leading-tight">
            Share your story.
            <br />
            Inspire the <span className="text-primary">world</span>.
          </h1>

          <p className="mt-3 text-ink-muted dark:text-ink-muted-dark max-w-md">
            Publish articles, images and video, and see what the BlogSphere
            community is reading right now.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/create" className="btn-primary text-base px-6 py-3">
              <Plus size={17} /> Write a post
            </Link>

            <a href="#latest-posts" className="btn-secondary text-base px-6 py-3">
              Explore posts
            </a>
          </div>
        </div>

        {/* Quick stats */}
        <div className="grid grid-cols-2 gap-3 w-full md:w-auto">
          <button
            onClick={() => {
              if (selectedTag) clearTagFilter();

              document
                .getElementById("latest-posts")
                ?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
            className="card px-6 py-5 text-center min-w-[9rem] hover:border-primary-200 dark:hover:border-primary-800 transition-colors"
          >
            <p className="font-display font-bold text-2xl text-primary">
              {pagination?.total ?? "—"}
            </p>
            <p className="text-xs text-ink-muted dark:text-ink-muted-dark mt-1">
              Posts published
            </p>
          </button>

          <Link
            to="/categories"
            className="card px-6 py-5 text-center min-w-[9rem] hover:border-accent-200 dark:hover:border-accent-800 transition-colors"
          >
            <p className="font-display font-bold text-2xl text-accent-600">
              {CATEGORIES.length}
            </p>
            <p className="text-xs text-ink-muted dark:text-ink-muted-dark mt-1">
              Categories
            </p>
          </Link>
        </div>
      </section>

      {loading && <LoadingSkeleton count={9} />}

      {!loading && error && (
        <EmptyState
          variant="error"
          message="Couldn't load the feed right now."
          onAction={() => loadPosts(page)}
        />
      )}

      {!loading && !error && posts.length === 0 && !isFiltered && (
        <EmptyState
          title="No posts yet."
          message="Be the first to publish something on BlogSphere."
          actionLabel="Create a post"
          onAction={() => (window.location.href = "/create")}
        />
      )}

      {!loading && !error && (posts.length > 0 || isFiltered) && (
        <>
          {/* Featured post */}
          {featuredPost && (
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display font-bold text-xl">
                  Featured post
                </h2>
              </div>

              <Link
                to={`/posts/${featuredPost._id}`}
                className="card overflow-hidden flex flex-col md:flex-row md:h-[360px] hover:shadow-lg transition-shadow"
              >
                {/* Featured image */}
                <div className="w-full h-56 md:w-1/2 md:h-full bg-black shrink-0">
                  {featuredPost.media?.[0] ? (
                    featuredPost.media[0].type === "image" ? (
                      <img
                        src={mediaUrl(featuredPost.media[0].url)}
                        alt={featuredPost.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <video
                        src={mediaUrl(featuredPost.media[0].url)}
                        className="w-full h-full object-cover"
                        muted
                      />
                    )
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-primary-100 to-accent-100 dark:from-primary-900/40 dark:to-accent-900/40" />
                  )}
                </div>

                {/* Featured content */}
                <div className="p-5 md:p-7 flex flex-col justify-center md:w-1/2 min-w-0">
                  {featuredPost.category && (
                    <span
                      className="text-xs font-medium uppercase tracking-wide"
                      style={{
                        color:
                          CATEGORY_COLORS[featuredPost.category] ||
                          CATEGORY_COLORS.Other,
                      }}
                    >
                      {featuredPost.category}
                    </span>
                  )}

                  <h3 className="font-display font-bold text-xl md:text-2xl mt-1.5 leading-snug line-clamp-2">
                    {featuredPost.title}
                  </h3>

                  {featuredPost.content && (
                    <p className="text-sm text-ink-muted dark:text-ink-muted-dark mt-2 line-clamp-2">
                      {featuredPost.content}
                    </p>
                  )}

                  <div className="flex items-center gap-4 mt-4 text-sm text-ink-muted dark:text-ink-muted-dark flex-wrap">
                    <span className="flex items-center gap-2 min-w-0">
                      <span className="h-7 w-7 shrink-0 rounded-full bg-primary-100 dark:bg-primary-800 text-primary-700 dark:text-primary-200 flex items-center justify-center text-xs font-semibold overflow-hidden">
                        {featuredPost.author?.profilePic ? (
                          <img
                            src={mediaUrl(featuredPost.author.profilePic)}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          featuredPost.author?.name?.[0]?.toUpperCase() || "U"
                        )}
                      </span>

                      <span className="truncate">
                        {featuredPost.author?.name}
                      </span>
                    </span>

                    <span className="flex items-center gap-1">
                      <Heart size={14} /> {featuredPost.likeCount || 0}
                    </span>

                    <span className="flex items-center gap-1">
                      <MessageCircle size={14} /> {featuredPost.commentsCount || 0}
                    </span>
                  </div>
                </div>
              </Link>
            </section>
          )}

          {/* Latest posts */}
          <section id="latest-posts" className="scroll-mt-20">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-bold text-xl">
                {activeFilterLabel ? `${activeFilterLabel} posts` : "Latest posts"}
              </h2>

              {activeFilterLabel && (
                <button
                  onClick={clearTagFilter}
                  className="flex items-center gap-1 text-sm text-primary hover:underline"
                >
                  Clear filter <ArrowRight size={14} />
                </button>
              )}
            </div>

            {gridPosts.length === 0 ? (
              <EmptyState
                title={
                  activeFilterLabel
                    ? `No posts tagged ${activeFilterLabel} yet.`
                    : "No posts found."
                }
                message="Try another tag, or check back soon."
              />
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {gridPosts.map((post) => (
                  <PostCard key={post._id} post={post} />
                ))}
              </div>
            )}

            {pagination && pagination.totalPages > 1 && (
              <div className="flex justify-center gap-2 mt-8">
                <button
                  className="btn-secondary"
                  disabled={page <= 1}
                  onClick={() => loadPosts(page - 1)}
                >
                  Previous
                </button>

                <span className="flex items-center px-3 text-sm text-ink-muted dark:text-ink-muted-dark">
                  Page {pagination.page} of {pagination.totalPages}
                </span>

                <button
                  className="btn-secondary"
                  disabled={page >= pagination.totalPages}
                  onClick={() => loadPosts(page + 1)}
                >
                  Next
                </button>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
