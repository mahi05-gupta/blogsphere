import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Search as SearchIcon,
  User as UserIcon,
  ArrowRight,
} from "lucide-react";

import { getPosts } from "../services/postService";
import { searchUsers } from "../services/userService";
import { mediaUrl } from "../utils/media";

import PostCard from "../components/PostCard";
import LoadingSkeleton from "../components/LoadingSkeleton";
import EmptyState from "../components/EmptyState";

export default function Search() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q") || "";

  const [posts, setPosts] = useState([]);
  const [users, setUsers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [usersLoading, setUsersLoading] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    const runSearch = async () => {
      const searchQuery = query.trim();

      if (!searchQuery) {
        setPosts([]);
        setUsers([]);
        setLoading(false);
        setUsersLoading(false);
        return;
      }

      setLoading(true);
      setUsersLoading(true);
      setError(false);

      try {
        const [postsResult, usersResult] =
          await Promise.allSettled([
            getPosts({
              search: searchQuery,
              limit: 30,
            }),

            searchUsers(searchQuery),
          ]);

        // Posts
        if (postsResult.status === "fulfilled") {
          setPosts(postsResult.value?.posts || []);
        } else {
          setPosts([]);
        }

        // Users
        if (usersResult.status === "fulfilled") {
          setUsers(usersResult.value || []);
        } else {
          setUsers([]);
        }

        // Only show the main error state if posts failed.
        if (postsResult.status === "rejected") {
          setError(true);
        }
      } catch (err) {
        console.error("Search error:", err);
        setError(true);
        setPosts([]);
        setUsers([]);
      } finally {
        setLoading(false);
        setUsersLoading(false);
      }
    };

    runSearch();
  }, [query]);

  return (
    <div className="max-w-6xl mx-auto px-5 py-10">
      {/* Header */}
      <div className="flex items-center gap-2 text-ink-muted dark:text-ink-muted-dark mb-1">
        <SearchIcon size={16} />
        <span className="text-sm">
          Search results
        </span>
      </div>

      <h1 className="font-display font-bold text-2xl">
        {query
          ? `"${query}"`
          : "Search BlogSphere"}
      </h1>

      <div className="mt-8">
        {/* Empty search */}
        {!query.trim() && (
          <EmptyState
            title="Search for something."
            message="Try a title, keyword, tag, or a creator's name."
          />
        )}

        {/* Loading */}
        {query.trim() && loading && (
          <LoadingSkeleton count={9} />
        )}

        {/* Error */}
        {query.trim() &&
          !loading &&
          error &&
          posts.length === 0 && (
            <EmptyState
              variant="error"
              message="Couldn't run that search right now."
            />
          )}

        {query.trim() &&
          !loading &&
          !error && (
            <>
              {/* CREATOR RESULTS */}
              {users.length > 0 && (
                <section className="mb-10">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h2 className="font-display font-bold text-xl">
                        Creators
                      </h2>

                      <p className="text-sm text-ink-muted dark:text-ink-muted-dark mt-1">
                        People matching your search
                      </p>
                    </div>

                    <span className="text-sm text-ink-muted dark:text-ink-muted-dark">
                      {users.length}{" "}
                      {users.length === 1
                        ? "creator"
                        : "creators"}
                    </span>
                  </div>

                  <div className="space-y-3">
                    {users.map((user) => (
                      <Link
                        key={user._id}
                        to={`/users/${user._id}`}
                        className="group flex items-center justify-between gap-4 rounded-2xl border border-black/5 dark:border-white/10 bg-white dark:bg-surface-dark p-4 transition hover:-translate-y-0.5 hover:shadow-md"
                      >
                        <div className="flex items-center gap-4 min-w-0">
                          {/* Avatar */}
                          <div className="w-12 h-12 rounded-full overflow-hidden bg-primary/10 flex items-center justify-center flex-shrink-0">
                            {user.profilePic ? (
                              <img
                                src={mediaUrl(
                                  user.profilePic
                                )}
                                alt={user.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <UserIcon
                                size={22}
                                className="text-primary"
                              />
                            )}
                          </div>

                          {/* User info */}
                          <div className="min-w-0">
                            <h3 className="font-semibold truncate">
                              {user.name}
                            </h3>

                            <p className="text-sm text-ink-muted dark:text-ink-muted-dark truncate">
                              {user.bio ||
                                "BlogSphere creator"}
                            </p>
                          </div>
                        </div>

                        {/* Profile link */}
                        <div className="flex items-center gap-1 text-primary font-semibold text-sm flex-shrink-0">
                          View profile
                          <ArrowRight
                            size={15}
                            className="transition-transform group-hover:translate-x-1"
                          />
                        </div>
                      </Link>
                    ))}
                  </div>
                </section>
              )}

              {/* USERS LOADING */}
              {usersLoading && (
                <div className="mb-8 text-sm text-ink-muted dark:text-ink-muted-dark">
                  Looking for creators...
                </div>
              )}

              {/* POSTS */}
              {posts.length > 0 && (
                <section>
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h2 className="font-display font-bold text-xl">
                        Posts
                      </h2>

                      <p className="text-sm text-ink-muted dark:text-ink-muted-dark mt-1">
                        Blog posts matching your search
                      </p>
                    </div>

                    <span className="text-sm text-ink-muted dark:text-ink-muted-dark">
                      {posts.length}{" "}
                      {posts.length === 1
                        ? "post"
                        : "posts"}
                    </span>
                  </div>

                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                    {posts.map((post) => (
                      <PostCard
                        key={post._id}
                        post={post}
                        fromSearch
                      />
                    ))}
                  </div>
                </section>
              )}

              {/* NOTHING FOUND */}
              {users.length === 0 &&
                posts.length === 0 && (
                  <EmptyState
                    title={`No results for "${query}".`}
                    message="Try a different keyword, tag, post title, or creator name."
                  />
                )}
            </>
          )}
      </div>
    </div>
  );
}