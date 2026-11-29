
import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { UploadCloud, X, ImageIcon, Video, GripVertical } from "lucide-react";
import { getPostById, updatePost } from "../services/postService";
import { useAuth } from "../context/AuthContext";
import { CATEGORIES } from "../utils/categories";
import { mediaUrl } from "../utils/media";
import LoadingSkeleton from "../components/LoadingSkeleton";
import EmptyState from "../components/EmptyState";

const ACCEPT =
  "image/jpeg,image/jpg,image/png,image/webp,video/mp4,video/webm";

export default function EditPost() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const dragIndexRef = useRef(null);

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [tags, setTags] = useState("");

  // One ordered list containing existing and newly selected media
  const [mediaItems, setMediaItems] = useState([]);

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;

    const load = async () => {
      setLoading(true);
      setLoadError(false);

      try {
        const data = await getPostById(id);

        if (!active) return;

        if (data.author?._id !== user?._id) {
          toast.error("You can only edit your own posts.");
          navigate(`/posts/${id}`);
          return;
        }

        setPost(data);
        setTitle(data.title || "");
        setContent(data.content || "");
        setCategory(data.category || CATEGORIES[0]);
        setTags((data.tags || []).join(", "));

        setMediaItems(
          (data.media || []).map((item, index) => ({
            id: `existing-${index}-${item.url}`,
            kind: "existing",
            type: item.type,
            url: item.url,
          }))
        );
      } catch (err) {
        if (active) setLoadError(true);
      } finally {
        if (active) setLoading(false);
      }
    };

    load();

    return () => {
      active = false;
    };
  }, [id, user?._id, navigate]);

  // Revoke temporary preview URLs when the page is closed
  useEffect(() => {
    return () => {
      mediaItems.forEach((item) => {
        if (item.kind === "new" && item.previewUrl) {
          URL.revokeObjectURL(item.previewUrl);
        }
      });
    };
  }, [mediaItems]);

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files || []);
    if (!selectedFiles.length) return;

    setError("");

    const acceptedItems = [];

    for (const file of selectedFiles) {
      const isImage = file.type.startsWith("image/");
      const isVideo = file.type.startsWith("video/");

      if (!isImage && !isVideo) {
        setError(`${file.name} is not a supported file type.`);
        continue;
      }

      if (isImage && file.size > 8 * 1024 * 1024) {
        setError(`${file.name} is too large. Images must be under 8MB.`);
        continue;
      }

      if (isVideo && file.size > 100 * 1024 * 1024) {
        setError(`${file.name} is too large. Videos must be under 100MB.`);
        continue;
      }

      acceptedItems.push({
        id: `new-${Date.now()}-${Math.random()}`,
        kind: "new",
        type: isImage ? "image" : "video",
        file,
        previewUrl: URL.createObjectURL(file),
      });
    }

    if (mediaItems.length + acceptedItems.length > 10) {
      acceptedItems.forEach((item) => URL.revokeObjectURL(item.previewUrl));
      setError("You can have a maximum of 10 media files in one post.");
      e.target.value = "";
      return;
    }

    setMediaItems((prev) => [...prev, ...acceptedItems]);
    e.target.value = "";
  };

  const removeMedia = (index) => {
    setMediaItems((prev) => {
      const item = prev[index];

      if (item?.kind === "new" && item.previewUrl) {
        URL.revokeObjectURL(item.previewUrl);
      }

      return prev.filter((_, i) => i !== index);
    });
  };

  const handleDragStart = (index) => {
    dragIndexRef.current = index;
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (targetIndex) => {
    const sourceIndex = dragIndexRef.current;
    dragIndexRef.current = null;

    if (
      sourceIndex === null ||
      sourceIndex === targetIndex
    ) {
      return;
    }

    setMediaItems((prev) => {
      const updated = [...prev];
      const [movedItem] = updated.splice(sourceIndex, 1);
      updated.splice(targetIndex, 0, movedItem);
      return updated;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!title.trim()) {
      setError("Give your post a title.");
      return;
    }

    if (!content.trim() && mediaItems.length === 0) {
      setError("Add some content or upload at least one image/video.");
      return;
    }

    setSubmitting(true);

    try {
      const newItems = mediaItems.filter(
        (item) => item.kind === "new"
      );

      const files = newItems.map((item) => item.file);

      const mediaOrder = mediaItems.map((item) => {
        if (item.kind === "existing") {
          return {
            kind: "existing",
            url: item.url,
            type: item.type,
          };
        }

        return {
          kind: "new",
          index: newItems.indexOf(item),
        };
      });

      const updated = await updatePost(id, {
        title,
        content,
        category,
        tags,
        files,
        mediaOrder,
      });

      toast.success("Post updated");
      navigate(`/posts/${updated._id}`);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-5 py-10">
        <LoadingSkeleton count={1} />
      </div>
    );
  }

  if (loadError || !post) {
    return (
      <div className="max-w-2xl mx-auto px-5 py-10">
        <EmptyState
          variant="error"
          title="Couldn't load this post."
        />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-5 py-10">
      <h1 className="font-display font-bold text-2xl">
        Edit post
      </h1>

      <p className="text-ink-muted dark:text-ink-muted-dark mt-1.5">
        Update your post details and manage its media.
      </p>

      <form
        onSubmit={handleSubmit}
        className="card p-6 mt-5 space-y-5"
      >
        {/* Title */}
        <div>
          <label className="label" htmlFor="title">
            Title
          </label>
          <input
            id="title"
            className="input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        {/* Content */}
        <div>
          <label className="label" htmlFor="content">
            Content / Description
          </label>
          <textarea
            id="content"
            rows={6}
            className="input resize-none"
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
        </div>

        {/* Media manager */}
        <div>
          <div className="flex items-center justify-between gap-3 mb-3">
            <label className="label mb-0">
              Manage media
            </label>
            <span className="text-xs text-ink-muted dark:text-ink-muted-dark">
              {mediaItems.length}/10 files
            </span>
          </div>

          {mediaItems.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
              {mediaItems.map((item, index) => {
                const src =
                  item.kind === "existing"
                    ? mediaUrl(item.url)
                    : item.previewUrl;

                return (
                  <div
                    key={item.id}
                    draggable
                    onDragStart={() => handleDragStart(index)}
                    onDragOver={handleDragOver}
                    onDrop={() => handleDrop(index)}
                    onDragEnd={() => {
                      dragIndexRef.current = null;
                    }}
                    className="relative group rounded-card overflow-hidden border border-surface-border dark:border-surface-border-dark bg-black cursor-grab active:cursor-grabbing"
                    title="Drag to reorder"
                  >
                    {item.type === "image" ? (
                      <img
                        src={src}
                        alt={`Media ${index + 1}`}
                        className="w-full h-36 object-cover pointer-events-none"
                      />
                    ) : (
                      <video
                        src={src}
                        controls
                        className="w-full h-36 object-cover"
                      />
                    )}

                    <div className="absolute bottom-2 left-2 flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-black/70 text-white">
                      {item.type === "image" ? (
                        <ImageIcon size={11} />
                      ) : (
                        <Video size={11} />
                      )}
                      {item.type === "image" ? "Image" : "Video"}
                    </div>

                    <div className="absolute top-2 left-2 flex items-center justify-center h-7 w-7 rounded-full bg-black/70 text-white">
                      <GripVertical size={15} />
                    </div>

                    <span className="absolute top-2 left-11 text-xs px-2 py-1 rounded-full bg-black/70 text-white">
                      {index + 1}
                    </span>

                    <button
                      type="button"
                      onClick={() => removeMedia(index)}
                      className="absolute top-2 right-2 h-8 w-8 rounded-full bg-black/75 text-white flex items-center justify-center hover:bg-red-600 transition-colors"
                      title="Remove media"
                      aria-label={`Remove media ${index + 1}`}
                    >
                      <X size={15} />
                    </button>

                    <div className="absolute bottom-2 right-2 text-[10px] px-2 py-1 rounded-full bg-black/70 text-white">
                      {item.kind === "existing" ? "Saved" : "New"}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={mediaItems.length >= 10}
            className="w-full border-2 border-dashed border-surface-border dark:border-surface-border-dark rounded-card py-8 flex flex-col items-center gap-2 text-ink-muted dark:text-ink-muted-dark hover:border-primary hover:text-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <UploadCloud size={24} />
            <span className="text-sm font-medium">
              Add photos or videos
            </span>
            <span className="text-xs">
              JPG, PNG, WEBP up to 8MB • MP4, WEBM up to 100MB
            </span>
            <span className="text-xs">
              Drag media to change its order
            </span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPT}
            multiple
            onChange={handleFileChange}
            className="hidden"
          />

          <p className="text-xs text-ink-muted dark:text-ink-muted-dark mt-2">
            Remove unwanted files with X. Drag and drop to arrange the final order. Your changes are saved when you click Save changes.
          </p>
        </div>

        {/* Category and tags */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="label" htmlFor="category">
              Category
            </label>
            <select
              id="category"
              className="input"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label" htmlFor="tags">
              Tags
            </label>
            <input
              id="tags"
              className="input"
              placeholder="react, travel, food"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
            />
          </div>
        </div>

        {error && <p className="error-text">{error}</p>}

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => navigate(-1)}
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary"
          >
            {submitting ? "Saving..." : "Save changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
