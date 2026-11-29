import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Flame,
  Heart,
  MessageCircle,
  ArrowRight,
} from "lucide-react";

import { getPosts } from "../services/postService";
import { mediaUrl } from "../utils/media";
import LoadingSkeleton from "../components/LoadingSkeleton";
import EmptyState from "../components/EmptyState";

function Trending() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadTrending = async () => {
      try {
        setLoading(true);

        const data = await getPosts({
          limit: 50,
        });

        const allPosts = data?.posts || [];

        const sortedPosts = [...allPosts].sort((a, b) => {
          const aLikes =
            a.likeCount ??
            a.likes?.length ??
            0;

          const bLikes =
            b.likeCount ??
            b.likes?.length ??
            0;

          const aComments =
            a.commentsCount ??
            a.comments?.length ??
            0;

          const bComments =
            b.commentsCount ??
            b.comments?.length ??
            0;

          const aScore =
            aLikes * 3 + aComments * 2;

          const bScore =
            bLikes * 3 + bComments * 2;

          return bScore - aScore;
        });

        setPosts(sortedPosts);
      } catch (err) {
        console.error(
          "TRENDING POSTS ERROR:",
          err
        );

        setPosts([]);
      } finally {
        setLoading(false);
      }
    };

    loadTrending();
  }, []);

  return (
    <main className="max-w-6xl mx-auto px-5 py-10 pb-20">

      {/* HEADER */}
      <section className="rounded-3xl border border-surface-border dark:border-surface-border-dark bg-white dark:bg-surface-dark p-7 sm:p-10">

        <div className="flex items-center gap-3">

          <div className="h-11 w-11 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
            <Flame size={22} />
          </div>

          <div>

            <h1 className="text-3xl font-display font-bold text-ink dark:text-ink-dark">
              Trending
            </h1>

            <p className="text-sm text-ink-muted dark:text-ink-muted-dark mt-1">
              See what the BlogSphere community is enjoying.
            </p>

          </div>

        </div>

      </section>

      {/* TRENDING POSTS */}
      <section className="mt-10">

        <div className="mb-5">

          <h2 className="text-2xl font-display font-bold text-ink dark:text-ink-dark">
            What's Trending
          </h2>

          <p className="text-sm text-ink-muted dark:text-ink-muted-dark mt-1">
            Popular posts based on community engagement.
          </p>

        </div>

        {loading ? (

          <LoadingSkeleton count={6} />

        ) : posts.length === 0 ? (

          <EmptyState title="No trending posts yet." />

        ) : (

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">

            {posts.slice(0, 12).map((post, index) => {

              const likes =
                post.likeCount ??
                post.likes?.length ??
                0;

              const comments =
                post.commentsCount ??
                post.comments?.length ??
                0;

              return (
                <article
                  key={post._id}
                  className="group overflow-hidden rounded-2xl border border-surface-border dark:border-surface-border-dark bg-white dark:bg-surface-dark h-full flex flex-col"
                >

                  {/* IMAGE */}
                  {post.media?.[0] && (
                    <Link to={`/posts/${post._id}`}>

                      <div className="relative h-48 overflow-hidden">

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

                        <span className="absolute top-3 left-3 h-8 w-8 rounded-full bg-white/90 dark:bg-black/70 flex items-center justify-center font-bold text-sm">
                          #{index + 1}
                        </span>

                      </div>

                    </Link>
                  )}

                  <div className="p-5 flex flex-col flex-1">

                    {!post.media?.[0] && (
                      <div className="mb-4 font-bold text-primary">
                        #{index + 1}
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
                      to={`/posts/${post._id}`}
                      className="flex items-center gap-5 mt-auto pt-5 text-sm text-ink-muted dark:text-ink-muted-dark"
                    >

                      <span className="flex items-center gap-1.5">
                        <Heart size={15} />
                        {likes}
                      </span>

                      <span className="flex items-center gap-1.5">
                        <MessageCircle size={15} />
                        {comments}
                      </span>

                      <ArrowRight
                        size={16}
                        className="ml-auto text-primary"
                      />

                    </Link>

                  </div>

                </article>
              );
            })}

          </div>

        )}

      </section>

    </main>
  );
}

export default Trending;