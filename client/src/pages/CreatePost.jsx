
import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  FileText,
  ImageIcon,
  Video,
  X,
  UploadCloud,
  Sparkles,
  Wand2,
  Lightbulb,
  ListChecks,
  LoaderCircle,
  Check,
} from "lucide-react";

import { createPost } from "../services/postService";
import { generateArticleIdeas } from "../services/aiService";
import { CATEGORIES } from "../utils/categories";

const ACCEPT =
  "image/jpeg,image/jpg,image/png,image/webp,video/mp4,video/webm";

export default function CreatePost() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [tags, setTags] = useState("");

  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // AI assistant state
  const [topic, setTopic] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState(null);

  // ---------------------------------------
  // Generate article ideas using AI
  // ---------------------------------------

  const handleGenerateAI = async () => {
    if (!topic.trim()) {
      toast.error("Please enter a topic first.");
      return;
    }

    setAiLoading(true);
    setAiResult(null);

    try {
      const result = await generateArticleIdeas({
        topic: topic.trim(),
        category,
      });

      setAiResult(result);

      toast.success("Your article ideas are ready!");
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          "AI generation failed. Please try again."
      );
    } finally {
      setAiLoading(false);
    }
  };

  // ---------------------------------------
  // Apply AI suggestions
  // ---------------------------------------

  const useTitle = (suggestedTitle) => {
    setTitle(suggestedTitle);
    toast.success("Title added!");
  };

  const useDescription = () => {
    setContent(aiResult.description);
    toast.success("Description added!");
  };

  const useTags = () => {
    setTags(aiResult.tags.join(", "));
    toast.success("Tags added!");
  };

  const useOutline = () => {
    setContent(
      aiResult.outline
        .map((point, index) => `${index + 1}. ${point}`)
        .join("\n\n")
    );

    toast.success("Article outline added!");
  };

  const useDraft = () => {
    setContent(aiResult.draft);
    toast.success("Complete article added to editor!");
  };

  // ---------------------------------------
  // Handle file selection
  // ---------------------------------------

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files || []);

    if (selectedFiles.length === 0) return;

    setError("");

    const newFiles = [];
    const newPreviews = [];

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

      newFiles.push(file);

      newPreviews.push({
        file,
        url: URL.createObjectURL(file),
        type: isImage ? "image" : "video",
      });
    }

    if (files.length + newFiles.length > 10) {
      newPreviews.forEach((preview) =>
        URL.revokeObjectURL(preview.url)
      );

      setError("You can upload a maximum of 10 files per post.");
      return;
    }

    setFiles((prev) => [...prev, ...newFiles]);
    setPreviews((prev) => [...prev, ...newPreviews]);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // ---------------------------------------
  // Remove selected file
  // ---------------------------------------

  const removeSelectedFile = (index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));

    setPreviews((prev) => {
      const removed = prev[index];

      if (removed?.url) {
        URL.revokeObjectURL(removed.url);
      }

      return prev.filter((_, i) => i !== index);
    });
  };

  // ---------------------------------------
  // Submit post
  // ---------------------------------------

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!title.trim()) {
      setError("Give your post a title.");
      return;
    }

    if (files.length === 0 && !content.trim()) {
      setError("Add some content or upload at least one image/video.");
      return;
    }

    setSubmitting(true);

    try {
      const post = await createPost({
        title,
        content,
        category,
        tags,
        files,
      });

      toast.success("Post published!");

      navigate(`/posts/${post._id}`);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-5 py-10">
      <h1 className="font-display font-bold text-2xl">
        Create a post
      </h1>

      <p className="text-ink-muted dark:text-ink-muted-dark mt-1.5">
        Share an article, photos, videos, or a combination of them
        with the BlogSphere community.
      </p>

      <form
        onSubmit={handleSubmit}
        className="card p-6 mt-6 space-y-6"
      >
        {/* AI WRITING ASSISTANT */}

        <div className="rounded-card border border-primary-200 dark:border-primary-800 bg-primary-50/50 dark:bg-primary-900/10 p-5 space-y-4">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-control bg-primary-100 dark:bg-primary-900/50 text-primary-700 dark:text-primary-300 flex items-center justify-center">
              <Sparkles size={22} />
            </div>

            <div>
              <h2 className="font-display font-semibold">
                AI Writing Assistant
              </h2>

              <p className="text-xs text-ink-muted dark:text-ink-muted-dark">
                Turn your ideas into engaging articles.
              </p>
            </div>
          </div>

          <div>
            <label className="label" htmlFor="ai-topic">
              What would you like to write about?
            </label>

            <textarea
              id="ai-topic"
              rows={3}
              maxLength={500}
              className="input resize-none"
              placeholder="Example: Today's business trends, how AI is changing education, my Manali travel experience..."
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
            />

            <p className="text-xs text-ink-muted dark:text-ink-muted-dark text-right mt-1">
              {topic.length}/500
            </p>
          </div>

          <button
            type="button"
            onClick={handleGenerateAI}
            disabled={aiLoading || !topic.trim()}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            {aiLoading ? (
              <>
                <LoaderCircle size={17} className="animate-spin" />
                Generating your ideas...
              </>
            ) : (
              <>
                <Wand2 size={17} />
                Generate article ideas
              </>
            )}
          </button>

          {/* AI RESULTS */}

          {aiResult && (
            <div className="space-y-5 pt-4 border-t border-primary-200 dark:border-primary-800">
              {/* Titles */}

              <div>
                <h3 className="font-semibold text-sm flex items-center gap-2 mb-3">
                  <Lightbulb size={17} />
                  Suggested titles
                </h3>

                <div className="space-y-2">
                  {aiResult.titleSuggestions.map((item, index) => (
                    <div
                      key={`${item}-${index}`}
                      className="flex items-center justify-between gap-3 rounded-control border border-surface-border dark:border-surface-border-dark bg-white dark:bg-surface-dark p-3"
                    >
                      <p className="text-sm font-medium">
                        {item}
                      </p>

                      <button
                        type="button"
                        onClick={() => useTitle(item)}
                        className="text-xs font-semibold text-primary-600 dark:text-primary-300 hover:underline shrink-0"
                      >
                        Use title
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Description */}

              <div>
                <h3 className="font-semibold text-sm mb-2">
                  Suggested description
                </h3>

                <div className="rounded-control bg-white dark:bg-surface-dark border border-surface-border dark:border-surface-border-dark p-3">
                  <p className="text-sm text-ink-muted dark:text-ink-muted-dark">
                    {aiResult.description}
                  </p>

                  <button
                    type="button"
                    onClick={useDescription}
                    className="mt-3 text-xs font-semibold text-primary-600 dark:text-primary-300 hover:underline"
                  >
                    Use description
                  </button>
                </div>
              </div>

              {/* Category and tags */}

              <div>
                <h3 className="font-semibold text-sm mb-2">
                  Recommended category
                </h3>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs px-3 py-1.5 rounded-full bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-200">
                    {aiResult.category}
                  </span>

                  {CATEGORIES.includes(aiResult.category) && (
                    <button
                      type="button"
                      onClick={() => {
                        setCategory(aiResult.category);
                        toast.success("Category updated!");
                      }}
                      className="text-xs font-semibold text-primary-600 dark:text-primary-300 hover:underline"
                    >
                      Use category
                    </button>
                  )}
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-sm mb-2">
                  Suggested tags
                </h3>

                <div className="flex flex-wrap gap-2">
                  {aiResult.tags.map((tag, index) => (
                    <span
                      key={`${tag}-${index}`}
                      className="text-xs px-3 py-1.5 rounded-full bg-surface dark:bg-surface-dark border border-surface-border dark:border-surface-border-dark"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={useTags}
                  className="mt-3 text-xs font-semibold text-primary-600 dark:text-primary-300 hover:underline"
                >
                  Use all tags
                </button>
              </div>

              {/* Outline */}

              <div>
                <h3 className="font-semibold text-sm flex items-center gap-2 mb-2">
                  <ListChecks size={17} />
                  Article outline
                </h3>

                <ol className="list-decimal pl-5 space-y-2 text-sm text-ink-muted dark:text-ink-muted-dark">
                  {aiResult.outline.map((point, index) => (
                    <li key={`${point}-${index}`}>
                      {point}
                    </li>
                  ))}
                </ol>

                <button
                  type="button"
                  onClick={useOutline}
                  className="mt-3 text-xs font-semibold text-primary-600 dark:text-primary-300 hover:underline"
                >
                  Use outline
                </button>
              </div>

              {/* Complete draft */}

              {aiResult.draft && (
                <div className="rounded-control border border-primary-200 dark:border-primary-800 p-4 bg-white dark:bg-surface-dark">
                  <div className="flex items-center gap-2 font-semibold text-sm">
                    <FileText size={17} />
                    Complete article draft
                  </div>

                  <p className="text-xs text-ink-muted dark:text-ink-muted-dark mt-2">
                    Your AI-generated article is ready. You can add it
                    to the editor and make your own changes.
                  </p>

                  <button
                    type="button"
                    onClick={useDraft}
                    className="btn-primary w-full mt-4 flex items-center justify-center gap-2"
                  >
                    <Check size={16} />
                    Use complete draft
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* TITLE */}

        <div>
          <label className="label" htmlFor="title">
            Title
          </label>

          <input
            id="title"
            className="input"
            placeholder="Give your post a clear, engaging title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        {/* CONTENT */}

        <div>
          <label className="label" htmlFor="content">
            Content / Description
          </label>

          <textarea
            id="content"
            rows={10}
            className="input resize-y"
            placeholder="Write something about your post..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
        </div>

        {/* MEDIA UPLOAD */}

        <div>
          <label className="label">
            Photos & Videos
          </label>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full border-2 border-dashed border-surface-border dark:border-surface-border-dark rounded-card py-10 flex flex-col items-center gap-2 text-ink-muted dark:text-ink-muted-dark hover:border-primary hover:text-primary transition-colors"
          >
            <UploadCloud size={24} />

            <span className="text-sm font-medium">
              Click to upload photos or videos
            </span>

            <span className="text-xs">
              JPG, PNG, WEBP up to 8MB • MP4, WEBM up to 100MB
            </span>

            <span className="text-xs">
              Maximum 10 files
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

          {previews.length > 0 && (
            <div className="grid grid-cols-2 gap-3 mt-4">
              {previews.map((preview, index) => (
                <div
                  key={`${preview.file.name}-${index}`}
                  className="relative rounded-card overflow-hidden border border-surface-border dark:border-surface-border-dark bg-black"
                >
                  {preview.type === "image" && (
                    <img
                      src={preview.url}
                      alt={preview.file.name}
                      className="w-full h-40 object-cover"
                    />
                  )}

                  {preview.type === "video" && (
                    <video
                      src={preview.url}
                      controls
                      className="w-full h-40 object-cover"
                    />
                  )}

                  <span className="absolute left-2 bottom-2 flex items-center gap-1 text-[10px] px-2 py-1 rounded-full bg-black/60 text-white">
                    {preview.type === "image" ? (
                      <>
                        <ImageIcon size={11} />
                        Image
                      </>
                    ) : (
                      <>
                        <Video size={11} />
                        Video
                      </>
                    )}
                  </span>

                  <button
                    type="button"
                    onClick={() => removeSelectedFile(index)}
                    className="absolute top-2 right-2 h-8 w-8 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-black"
                    title="Remove"
                  >
                    <X size={15} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {files.length > 0 && (
            <p className="text-xs text-ink-muted dark:text-ink-muted-dark mt-2">
              {files.length} file{files.length !== 1 ? "s" : ""} selected
            </p>
          )}
        </div>

        {/* CATEGORY + TAGS */}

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
              placeholder="travel, manali, mountains"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
            />
          </div>
        </div>

        {/* ERROR */}

        {error && (
          <p className="error-text">
            {error}
          </p>
        )}

        {/* BUTTONS */}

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
            {submitting ? "Publishing..." : "Publish post"}
          </button>
        </div>
      </form>
    </div>
  );
}
