import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Search,
  Compass,
  ArrowRight,
  User,
  X,
} from "lucide-react";

import { getPosts } from "../services/postService";
import { mediaUrl } from "../utils/media";
import LoadingSkeleton from "../components/LoadingSkeleton";
import EmptyState from "../components/EmptyState";

function Explore() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = searchParams.get("category") || null;

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const loadPosts = async () => {
      try {
        setLoading(true);

        const data = await getPosts({
          limit: 50,
          ...(activeCategory ? { category: activeCategory } : {}),
        });

        setPosts(data?.posts || []);
      } catch (err) {
        console.error("EXPLORE POSTS ERROR:", err);
        setPosts([]);
      } finally {
        setLoading(false);
      }
    };

    loadPosts();
    // Re-fetch whenever the ?category= in the URL changes (e.g. arriving
    // here from the Categories page).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCategory]);

  const clearCategory = () => {
    setSearchParams({});
  };

  const filteredPosts = posts.filter((post) => {
    const value = search.trim().toLowerCase();

    if (!value) return true;

    return (
      post.title?.toLowerCase().includes(value) ||
      post.description?.toLowerCase().includes(value) ||
      post.content?.toLowerCase().includes(value) ||
      post.author?.name?.toLowerCase().includes(value) ||
      post.username?.toLowerCase().includes(value)
    );
  });

  return (
    <main className="max-w-6xl mx-auto px-5 py-10 pb-20">

      {/* HEADER */}
      <section className="rounded-3xl border border-surface-border dark:border-surface-border-dark bg-white dark:bg-surface-dark p-7 sm:p-10">

        <div className="flex items-center gap-3">

          <div className="h-11 w-11 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
            <Compass size={22} />
          </div>

          <div>
            <h1 className="text-3xl font-display font-bold text-ink dark:text-ink-dark">
              Explore
            </h1>

            <p className="text-sm text-ink-muted dark:text-ink-muted-dark mt-1">
              Discover new stories, creators and ideas.
            </p>
          </div>

        </div>

        {/* SEARCH */}
        <div className="relative mt-7 max-w-xl">

          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-muted dark:text-ink-muted-dark"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search posts or creators..."
            className="input !pl-11"
          />

        </div>

        {/* ACTIVE CATEGORY FILTER */}
        {activeCategory && (
          <button
            onClick={clearCategory}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary/10 text-primary px-4 py-1.5 text-sm font-semibold"
          >
            {activeCategory}
            <X size={14} />
          </button>
        )}

      </section>

      {/* POSTS */}
      <section className="mt-10">

        <div className="flex items-end justify-between mb-5">

          <div>
            <h2 className="text-2xl font-display font-bold text-ink dark:text-ink-dark">
              Discover Posts
            </h2>

            <p className="text-sm text-ink-muted dark:text-ink-muted-dark mt-1">
              Explore content from the BlogSphere community.
            </p>
          </div>

          <span className="text-sm text-ink-muted dark:text-ink-muted-dark">
            {filteredPosts.length} posts
          </span>

        </div>

        {loading ? (

          <LoadingSkeleton count={6} />

        ) : filteredPosts.length === 0 ? (

          <EmptyState
            title={
              search
                ? "No posts found."
                : activeCategory
                ? `No posts in "${activeCategory}" yet.`
                : "No posts available yet."
            }
          />

        ) : (

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">

            {filteredPosts.map((post) => (

              <article
                key={post._id}
                className="group overflow-hidden rounded-2xl border border-surface-border dark:border-surface-border-dark bg-white dark:bg-surface-dark hover:-translate-y-1 transition-all h-full flex flex-col"
              >

                {post.media?.[0] && (
                  <Link to={`/posts/${post._id}`}>
                    <div className="h-48 overflow-hidden bg-surface dark:bg-surface-dark">

                      {post.media[0].type === "video" ? (
                        <video
                          src={mediaUrl(post.media[0].url)}
                          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                          muted
                          preload="none"
                        />
                      ) : (
                        <img
                          src={mediaUrl(post.media[0].url)}
                          alt={post.title}
                          loading="lazy"
                          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      )}

                    </div>
                  </Link>
                )}

                <div className="p-5 flex flex-col flex-1">

                  {post.category && (
                    <div className="flex flex-wrap gap-2 mb-3">

                      <span className="text-xs font-semibold text-primary uppercase">
                        {post.category}
                      </span>

                    </div>
                  )}

                  <Link to={`/posts/${post._id}`}>

                    <h3 className="text-lg font-display font-bold text-ink dark:text-ink-dark line-clamp-2 group-hover:text-primary transition-colors">
                      {post.title}
                    </h3>

                  </Link>

                  {(post.description || post.content) && (
                    <p className="mt-3 text-sm leading-6 text-ink-muted dark:text-ink-muted-dark line-clamp-3">
                      {post.description || post.content}
                    </p>
                  )}

                  <Link
                    to={`/users/${post.author?._id}`}
                    className="mt-auto pt-4 border-t border-surface-border dark:border-surface-border-dark flex items-center justify-between hover:text-primary"
                  >

                    <div className="flex items-center gap-2 text-sm text-ink-muted dark:text-ink-muted-dark">

                      <User size={15} />

                      <span>
                        {post.author?.name ||
                          post.username ||
                          "Creator"}
                      </span>

                    </div>

                    <ArrowRight
                      size={17}
                      className="text-primary"
                    />

                  </Link>

                </div>

              </article>

            ))}

          </div>

        )}

      </section>

    </main>
  );
}

export default Explore;