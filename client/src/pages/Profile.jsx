
import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  Mail,
  MapPin,
  FileText,
  UserPlus,
  Camera,
  X,
  Pencil,
  Bookmark,
  Sparkles,
  ArrowRight,
  Plus,
  Users,
  UserCheck,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import {
  getUserProfile,
  updateProfile,
  toggleFollow,
  getSavedPosts,
  getRecommendations,
  getFollowers,
  getFollowing,
} from "../services/userService";
import { getPosts } from "../services/postService";
import { mediaUrl } from "../utils/media";
import PostCard from "../components/PostCard";
import LoadingSkeleton from "../components/LoadingSkeleton";
import EmptyState from "../components/EmptyState";

const INTERESTS = [
  { id: "tech", label: "Technology", emoji: "💻" },
  { id: "food", label: "Food", emoji: "🍕" },
  { id: "travel", label: "Travel", emoji: "✈️" },
  { id: "sports", label: "Sports", emoji: "⚽" },
  { id: "lifestyle", label: "Lifestyle", emoji: "🌱" },
  { id: "education", label: "Education", emoji: "📚" },
  { id: "entertainment", label: "Entertainment", emoji: "🎬" },
  { id: "business", label: "Business", emoji: "💼" },
];

function Profile() {
  const { id: paramId } = useParams();

  const {
    user: currentUser,
    setUser: setAuthUser,
    isAuthenticated,
  } = useAuth();

  const navigate = useNavigate();

  const fileInputRef = useRef(null);
  const postsSectionRef = useRef(null);

  const profileId = paramId || currentUser?._id;

  const [profile, setProfile] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [profileError, setProfileError] = useState(false);

  const [activeTab, setActiveTab] = useState("posts");
  const [posts, setPosts] = useState([]);
  const [loadingPosts, setLoadingPosts] = useState(true);

  const [followBusy, setFollowBusy] = useState(false);

  const [editing, setEditing] = useState(false);

  const [editName, setEditName] = useState("");
  const [editBio, setEditBio] = useState("");
  const [editLocation, setEditLocation] = useState("");
  const [editInterests, setEditInterests] = useState([]);

  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState("");
  const [savingAvatar, setSavingAvatar] = useState(false);

  const [showBioInput, setShowBioInput] = useState(false);
  const [showLocationInput, setShowLocationInput] = useState(false);
  const [showInterestPicker, setShowInterestPicker] = useState(false);

  const [saving, setSaving] = useState(false);

  const [recommendations, setRecommendations] = useState([]);
  const [loadingRecommendations, setLoadingRecommendations] =
    useState(false);
  const [recommendationsError, setRecommendationsError] =
    useState(null);

  // Followers / Following modal
  const [connectionType, setConnectionType] = useState(null);
  const [connectionUsers, setConnectionUsers] = useState([]);
  const [loadingConnections, setLoadingConnections] = useState(false);
  const [connectionFollowBusy, setConnectionFollowBusy] = useState({});

  const isOwnProfile =
    isAuthenticated &&
    profile &&
    currentUser &&
    String(profile._id) === String(currentUser._id);

  // =====================================================
  // OPEN FILE PICKER
  // =====================================================

  const openFilePicker = () => {
    if (!fileInputRef.current) return;

    fileInputRef.current.value = "";
    fileInputRef.current.click();
  };

  // =====================================================
  // LOAD PROFILE
  // =====================================================

  const loadProfile = async () => {
    if (!profileId) {
      setLoadingProfile(false);
      return;
    }

    setLoadingProfile(true);
    setProfileError(false);

    try {
      const data = await getUserProfile(profileId);

      setProfile(data);

      setEditName(data.name || "");
      setEditBio(data.bio || "");
      setEditLocation(data.location || "");
      setEditInterests(data.interests || []);

      setAvatarFile(null);

      if (avatarPreview) {
        URL.revokeObjectURL(avatarPreview);
      }

      setAvatarPreview("");

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (err) {
      console.error("PROFILE LOAD ERROR:", err);
      console.error("PROFILE ERROR RESPONSE:", err.response?.data);

      setProfileError(true);
      setProfile(null);
    } finally {
      setLoadingProfile(false);
    }
  };

  useEffect(() => {
    setActiveTab("posts");
    setPosts([]);
    setConnectionType(null);
    loadProfile();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profileId]);

  // =====================================================
  // LOAD POSTS
  // =====================================================

  useEffect(() => {
    const loadTabContent = async () => {
      if (!profile?._id) {
        setPosts([]);
        setLoadingPosts(false);
        return;
      }

      setLoadingPosts(true);

      try {
        if (activeTab === "saved" && isOwnProfile) {
          const data = await getSavedPosts();
          setPosts(data?.posts || []);
          return;
        }

        const data = await getPosts({
          author: String(profile._id),
          limit: 50,
        });

        setPosts(data?.posts || []);
      } catch (err) {
        console.error("FAILED TO LOAD PROFILE POSTS:", err);
        console.error("POSTS ERROR RESPONSE:", err.response?.data);
        setPosts([]);
      } finally {
        setLoadingPosts(false);
      }
    };

    loadTabContent();
  }, [profile?._id, profileId, activeTab, isOwnProfile]);

  // =====================================================
  // RECOMMENDATIONS
  // =====================================================

  const loadRecommendations = async () => {
    if (!isOwnProfile) {
      setRecommendations([]);
      setRecommendationsError(null);
      return;
    }

    const interests = profile?.interests || [];

    if (!interests.length) {
      setRecommendations([]);
      setRecommendationsError(null);
      return;
    }

    setLoadingRecommendations(true);
    setRecommendationsError(null);

    try {
      const data = await getRecommendations();
      setRecommendations(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Recommendation error:", err);
      setRecommendations([]);
      setRecommendationsError(
        err.response?.data?.message ||
        "Couldn't load recommendations right now."
      );
    } finally {
      setLoadingRecommendations(false);
    }
  };

  useEffect(() => {
    if (!profile) return;

    loadRecommendations();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile, isOwnProfile]);

  // =====================================================
  // FOLLOW PROFILE
  // =====================================================

  const handleFollow = async () => {
    if (!isAuthenticated) {
      toast.error("Log in to follow creators.");
      return;
    }

    if (followBusy) return;

    const wasFollowing = profile.isFollowedByMe;

    setProfile((p) => ({
      ...p,
      isFollowedByMe: !wasFollowing,
      followersCount: wasFollowing
        ? Math.max(0, (p.followersCount || 0) - 1)
        : (p.followersCount || 0) + 1,
    }));

    setFollowBusy(true);

    try {
      const updated = await toggleFollow(profile._id);

      setProfile((p) => ({
        ...p,
        ...updated,
      }));
    } catch (err) {
      setProfile((p) => ({
        ...p,
        isFollowedByMe: wasFollowing,
        followersCount: wasFollowing
          ? (p.followersCount || 0) + 1
          : Math.max(0, (p.followersCount || 0) - 1),
      }));

      toast.error(
        err.response?.data?.message ||
        "Couldn't update follow status."
      );
    } finally {
      setFollowBusy(false);
    }
  };

  // =====================================================
  // LOAD FOLLOWERS / FOLLOWING
  // =====================================================

  const openConnections = async (type) => {
    if (!profile?._id) return;

    setConnectionType(type);
    setConnectionUsers([]);
    setLoadingConnections(true);

    try {
      const response =
        type === "followers"
          ? await getFollowers(profile._id)
          : await getFollowing(profile._id);

      // Supports either an array response or an object
      // containing followers / following / users.
      const users = Array.isArray(response)
        ? response
        : response?.[type] ||
        response?.users ||
        response?.data ||
        [];

      setConnectionUsers(Array.isArray(users) ? users : []);
    } catch (err) {
      console.error(`FAILED TO LOAD ${type}:`, err);
      toast.error(
        err.response?.data?.message ||
        `Couldn't load ${type}.`
      );
      setConnectionUsers([]);
    } finally {
      setLoadingConnections(false);
    }
  };

  const closeConnections = () => {
    setConnectionType(null);
    setConnectionUsers([]);
    setConnectionFollowBusy({});
  };

  // =====================================================
  // FOLLOW / UNFOLLOW FROM CONNECTION LIST
  // =====================================================

  const handleConnectionFollow = async (userId) => {
    if (!isAuthenticated) {
      toast.error("Log in to follow creators.");
      return;
    }

    if (String(userId) === String(currentUser?._id)) return;
    if (connectionFollowBusy[userId]) return;

    const selectedUser = connectionUsers.find(
      (user) => String(user._id) === String(userId)
    );

    if (!selectedUser) return;

    const wasFollowing = Boolean(selectedUser.isFollowedByMe);

    setConnectionFollowBusy((prev) => ({
      ...prev,
      [userId]: true,
    }));

    // Immediately update the button.
    setConnectionUsers((prev) =>
      prev.map((user) =>
        String(user._id) === String(userId)
          ? { ...user, isFollowedByMe: !wasFollowing }
          : user
      )
    );

    // Immediately update Following count on own profile.
    if (isOwnProfile) {
      setProfile((prev) => ({
        ...prev,
        followingCount: Math.max(
          0,
          (prev.followingCount || 0) + (wasFollowing ? -1 : 1)
        ),
      }));
    }

    try {
      const updated = await toggleFollow(userId);

      if (updated && typeof updated === "object") {
        setConnectionUsers((prev) =>
          prev.map((user) =>
            String(user._id) === String(userId)
              ? { ...user, ...updated, isFollowedByMe: !wasFollowing }
              : user
          )
        );
      }
    } catch (err) {
      // Restore button if request fails.
      setConnectionUsers((prev) =>
        prev.map((user) =>
          String(user._id) === String(userId)
            ? { ...user, isFollowedByMe: wasFollowing }
            : user
        )
      );

      // Restore Following count.
      if (isOwnProfile) {
        setProfile((prev) => ({
          ...prev,
          followingCount: Math.max(
            0,
            (prev.followingCount || 0) + (wasFollowing ? 1 : -1)
          ),
        }));
      }

      toast.error(
        err.response?.data?.message ||
        "Couldn't update follow status."
      );
    } finally {
      setConnectionFollowBusy((prev) => ({
        ...prev,
        [userId]: false,
      }));
    }
  };


  // =====================================================
  // GO TO POSTS
  // =====================================================

  const goToPosts = () => {
    setActiveTab("posts");

    setTimeout(() => {
      postsSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 100);
  };

  // =====================================================
  // START EDITING
  // =====================================================

  const startEditing = () => {
    setEditName(profile.name || "");
    setEditBio(profile.bio || "");
    setEditLocation(profile.location || "");
    setEditInterests(profile.interests || []);

    setAvatarFile(null);

    if (avatarPreview) {
      URL.revokeObjectURL(avatarPreview);
    }

    setAvatarPreview("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    setShowBioInput(Boolean(profile.bio));
    setShowLocationInput(Boolean(profile.location));
    setShowInterestPicker(Boolean(profile.interests?.length));

    setEditing(true);
  };

  // =====================================================
  // CANCEL EDITING
  // =====================================================

  const cancelEditing = () => {
    setEditing(false);
    setAvatarFile(null);

    if (avatarPreview) {
      URL.revokeObjectURL(avatarPreview);
    }

    setAvatarPreview("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    setShowBioInput(false);
    setShowLocationInput(false);
    setShowInterestPicker(false);
  };

  // =====================================================
  // SELECT AVATAR
  // =====================================================

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file.");
      e.target.value = "";
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      toast.error("Profile picture must be under 8MB.");
      e.target.value = "";
      return;
    }

    if (avatarPreview) {
      URL.revokeObjectURL(avatarPreview);
    }

    const previewUrl = URL.createObjectURL(file);

    setAvatarFile(file);
    setAvatarPreview(previewUrl);
  };

  // =====================================================
  // CLEAN PREVIEW URL
  // =====================================================

  useEffect(() => {
    return () => {
      if (avatarPreview) {
        URL.revokeObjectURL(avatarPreview);
      }
    };
  }, [avatarPreview]);

  // =====================================================
  // SAVE PHOTO
  // =====================================================

  const handleSaveAvatar = async () => {
    if (!avatarFile) {
      toast.error("Please select a photo first.");
      return;
    }

    if (savingAvatar) return;

    setSavingAvatar(true);

    try {
      const updated = await updateProfile({
        name: profile.name || "",
        bio: profile.bio || "",
        location: profile.location || "",
        interests: profile.interests || [],
        avatarFile,
      });

      setProfile((p) => ({
        ...p,
        ...updated,
      }));

      setAuthUser((u) => ({
        ...u,
        ...updated,
      }));

      setAvatarFile(null);

      if (avatarPreview) {
        URL.revokeObjectURL(avatarPreview);
      }

      setAvatarPreview("");

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      toast.success("Profile photo saved successfully.");
    } catch (err) {
      console.error("PROFILE PHOTO SAVE ERROR:", err);
      console.error("PROFILE PHOTO SAVE RESPONSE:", err.response?.data);

      toast.error(
        err.response?.data?.message ||
        "Couldn't save profile photo."
      );
    } finally {
      setSavingAvatar(false);
    }
  };

  // =====================================================
  // INTERESTS
  // =====================================================

  const toggleInterest = (interestId) => {
    setEditInterests((prev) =>
      prev.includes(interestId)
        ? prev.filter((item) => item !== interestId)
        : [...prev, interestId]
    );
  };

  // =====================================================
  // SAVE FULL PROFILE
  // =====================================================

  const handleSaveProfile = async (e) => {
    e.preventDefault();

    if (saving) return;

    if (!editName.trim()) {
      toast.error("Name is required.");
      return;
    }

    setSaving(true);

    try {
      const updated = await updateProfile({
        name: editName.trim(),
        bio: editBio.trim(),
        location: editLocation.trim(),
        interests: editInterests,
        avatarFile,
      });

      setProfile((p) => ({
        ...p,
        ...updated,
      }));

      setAuthUser((u) => ({
        ...u,
        ...updated,
      }));

      setEditing(false);
      setAvatarFile(null);

      if (avatarPreview) {
        URL.revokeObjectURL(avatarPreview);
      }

      setAvatarPreview("");

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      setShowBioInput(false);
      setShowLocationInput(false);
      setShowInterestPicker(false);

      toast.success("Profile updated successfully.");
    } catch (err) {
      console.error("PROFILE UPDATE ERROR:", err);
      console.error("PROFILE UPDATE RESPONSE:", err.response?.data);

      toast.error(
        err.response?.data?.message ||
        "Couldn't update your profile."
      );
    } finally {
      setSaving(false);
    }
  };

  // =====================================================
  // LOADING
  // =====================================================

  if (loadingProfile) {
    return (
      <main className="max-w-5xl mx-auto px-5 py-10">
        <div className="animate-pulse space-y-6">
          <div className="h-64 rounded-3xl bg-surface dark:bg-surface-dark" />
          <div className="h-10 w-48 rounded-xl bg-surface dark:bg-surface-dark" />
          <div className="h-64 rounded-3xl bg-surface dark:bg-surface-dark" />
        </div>
      </main>
    );
  }

  // =====================================================
  // ERROR
  // =====================================================

  if (profileError || !profile) {
    return (
      <main className="max-w-5xl mx-auto px-5 py-10">
        <EmptyState
          variant="error"
          title="Couldn't load this profile."
          onAction={loadProfile}
        />
      </main>
    );
  }

  // =====================================================
  // MAIN UI
  // =====================================================

  return (
    <main className="max-w-5xl mx-auto px-5 py-10 pb-20">

      {/* PROFILE HEADER */}

      <section className="relative overflow-hidden rounded-3xl border border-surface-border dark:border-surface-border-dark bg-white dark:bg-surface-dark">
        <div className="h-28 bg-gradient-to-r from-primary/20 via-primary/10 to-transparent dark:from-primary/30 dark:via-primary/10" />

        <div className="px-6 sm:px-10 pb-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 -mt-14">
            <div className="relative">
              <div className="relative h-28 w-28 sm:h-32 sm:w-32">
                <div className="h-full w-full rounded-full border-4 border-white dark:border-surface-dark bg-primary-100 dark:bg-primary-800 text-primary-700 dark:text-primary-200 flex items-center justify-center overflow-hidden text-4xl font-bold shadow-lg">
                  {avatarPreview ? (
                    <img
                      src={avatarPreview}
                      alt={profile.name}
                      className="h-full w-full object-cover"
                    />
                  ) : profile.profilePic ? (
                    <img
                      src={mediaUrl(profile.profilePic)}
                      alt={profile.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    profile.name?.[0]?.toUpperCase() || "U"
                  )}
                </div>

                {isOwnProfile && (
                  <button
                    type="button"
                    onClick={openFilePicker}
                    disabled={savingAvatar}
                    className="absolute bottom-1 right-1 h-9 w-9 rounded-full bg-primary text-white flex items-center justify-center shadow-lg border-2 border-white dark:border-surface-dark hover:scale-105 transition-transform disabled:opacity-60"
                    aria-label="Add profile photo"
                  >
                    <Plus size={18} />
                  </button>
                )}
              </div>

              {isOwnProfile && avatarFile && (
                <div className="mt-4 flex justify-center">
                  <button
                    type="button"
                    onClick={handleSaveAvatar}
                    disabled={savingAvatar}
                    className="btn-primary flex items-center justify-center gap-2 px-5 py-2.5"
                  >
                    {savingAvatar ? "Saving..." : "Save Photo"}
                  </button>
                </div>
              )}
            </div>

            <div className="flex gap-3">
              {isOwnProfile ? (
                <button
                  type="button"
                  onClick={startEditing}
                  className="btn-secondary flex items-center gap-2"
                >
                  <Pencil size={16} />
                  Edit Profile
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleFollow}
                  disabled={followBusy}
                  className={
                    profile.isFollowedByMe
                      ? "btn-secondary flex items-center gap-2"
                      : "btn-primary flex items-center gap-2"
                  }
                >
                  <UserPlus size={16} />
                  {followBusy
                    ? "Please wait..."
                    : profile.isFollowedByMe
                      ? "Following"
                      : "Follow"}
                </button>
              )}
            </div>
          </div>

          {/* PROFILE INFO */}

          <div className="mt-5">
            <h1 className="text-3xl font-display font-bold text-ink dark:text-ink-dark">
              {profile.name}
            </h1>

            {profile.email && (
              <div className="flex items-center gap-2 mt-2 text-sm text-ink-muted dark:text-ink-muted-dark">
                <Mail size={15} />
                {profile.email}
              </div>
            )}

            {profile.bio && (
              <p className="mt-4 max-w-2xl text-sm leading-7 text-ink-muted dark:text-ink-muted-dark">
                {profile.bio}
              </p>
            )}

            {profile.location && (
              <div className="flex items-center gap-2 mt-3 text-sm text-ink-muted dark:text-ink-muted-dark">
                <MapPin size={16} />
                {profile.location}
              </div>
            )}
          </div>

          {/* CLICKABLE STATS */}

          <div className="flex flex-wrap gap-x-10 gap-y-5 mt-7 pt-6 border-t border-surface-border dark:border-surface-border-dark">
            <button
              type="button"
              onClick={goToPosts}
              className="text-left group"
            >
              <p className="text-xl font-bold text-ink dark:text-ink-dark group-hover:text-primary transition-colors">
                {profile.postsCount ?? 0}
              </p>
              <p className="text-sm text-ink-muted dark:text-ink-muted-dark group-hover:text-primary transition-colors">
                Posts
              </p>
            </button>

            <button
              type="button"
              onClick={() => openConnections("followers")}
              className="text-left group"
            >
              <p className="text-xl font-bold text-ink dark:text-ink-dark group-hover:text-primary transition-colors">
                {profile.followersCount ?? 0}
              </p>
              <p className="text-sm text-ink-muted dark:text-ink-muted-dark group-hover:text-primary transition-colors">
                Followers
              </p>
            </button>

            <button
              type="button"
              onClick={() => openConnections("following")}
              className="text-left group"
            >
              <p className="text-xl font-bold text-ink dark:text-ink-dark group-hover:text-primary transition-colors">
                {profile.followingCount ?? 0}
              </p>
              <p className="text-sm text-ink-muted dark:text-ink-muted-dark group-hover:text-primary transition-colors">
                Following
              </p>
            </button>
          </div>
        </div>
      </section>

      {/* INTERESTS */}

      {profile.interests?.length > 0 && (
        <section className="mt-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-display font-bold text-ink dark:text-ink-dark">
                {isOwnProfile
                  ? "My Interests"
                  : `${profile.name}'s Interests`}
              </h2>

              <p className="text-sm text-ink-muted dark:text-ink-muted-dark mt-1">
                {isOwnProfile
                  ? "Topics you're interested in"
                  : "Topics they're interested in"}
              </p>
            </div>

            {isOwnProfile && (
              <button
                type="button"
                onClick={startEditing}
                className="text-sm text-primary font-medium hover:underline"
              >
                Edit
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-3">
            {profile.interests.map((interest) => {
              const item = INTERESTS.find(
                (i) => i.id === interest
              );

              return (
                <span
                  key={interest}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium"
                >
                  {item?.emoji}
                  {item?.label || interest}
                </span>
              );
            })}
          </div>
        </section>
      )}

      {/* RECOMMENDATIONS */}

      {isOwnProfile && (
        <section className="mt-10">
          <div className="flex items-end justify-between mb-5">
            <div>
              <div className="flex items-center gap-2">
                <div className="h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                  <Sparkles size={18} />
                </div>

                <h2 className="text-2xl font-display font-bold text-ink dark:text-ink-dark">
                  Recommended For You
                </h2>
              </div>

              <p className="text-sm text-ink-muted dark:text-ink-muted-dark mt-2">
                Real articles from around the web based on your interests
              </p>
            </div>
          </div>

          {!profile.interests?.length ? (
            <div className="rounded-2xl border border-dashed border-surface-border dark:border-surface-border-dark p-10 text-center">
              <Sparkles size={22} className="mx-auto text-primary" />

              <h3 className="mt-4 font-semibold text-ink dark:text-ink-dark">
                Add your interests
              </h3>

              <p className="mt-2 text-sm text-ink-muted dark:text-ink-muted-dark">
                Add interests to get real articles recommended for you.
              </p>

              <button
                type="button"
                onClick={startEditing}
                className="mt-5 btn-primary"
              >
                Add Interests
              </button>
            </div>
          ) : loadingRecommendations ? (
            <div className="flex gap-5 overflow-x-auto pb-4">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="flex-none w-[280px] sm:w-[320px] h-64 rounded-2xl bg-surface dark:bg-surface-dark animate-pulse"
                />
              ))}
            </div>
          ) : recommendationsError ? (
            <div className="rounded-2xl border border-dashed border-red-300 dark:border-red-800 p-10 text-center">
              <Sparkles size={22} className="mx-auto text-red-500" />

              <h3 className="mt-4 font-semibold text-ink dark:text-ink-dark">
                Couldn't load recommendations
              </h3>

              <p className="mt-2 text-sm text-ink-muted dark:text-ink-muted-dark">
                {recommendationsError}
              </p>

              <button
                type="button"
                onClick={loadRecommendations}
                className="mt-5 btn-secondary"
              >
                Try again
              </button>
            </div>
          ) : recommendations.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-surface-border dark:border-surface-border-dark p-10 text-center">
              <Sparkles size={22} className="mx-auto text-primary" />

              <h3 className="mt-4 font-semibold text-ink dark:text-ink-dark">
                No recommendations found
              </h3>

              <p className="mt-2 text-sm text-ink-muted dark:text-ink-muted-dark">
                Try adding a few more interests, or check back later.
              </p>
            </div>
          ) : (
            <div className="flex gap-5 overflow-x-auto pb-5 snap-x snap-mandatory scroll-smooth">
              {recommendations.map((article, index) => (
                <article
                  key={article.url || index}
                  className="group flex-none w-[280px] sm:w-[320px] min-h-[250px] snap-start flex flex-col rounded-2xl border border-surface-border dark:border-surface-border-dark bg-white dark:bg-surface-dark p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 hover:shadow-xl hover:shadow-primary/5"
                >
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-primary" />

                    <span className="text-xs font-bold text-primary uppercase tracking-wider line-clamp-1">
                      {article.source || "Web"}
                    </span>
                  </div>

                  <h3 className="mt-5 text-lg font-display font-bold leading-7 text-ink dark:text-ink-dark line-clamp-3">
                    {article.title}
                  </h3>

                  <div className="mt-auto pt-6">
                    <a
                      href={article.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-primary font-semibold text-sm group-hover:gap-3 transition-all"
                    >
                      Read Article
                      <ArrowRight size={16} />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* CONTENT */}

      <section
        ref={postsSectionRef}
        className="mt-12 scroll-mt-24"
      >
        <div className="mb-5">
          <h2 className="text-2xl font-display font-bold text-ink dark:text-ink-dark">
            {isOwnProfile
              ? "Your Content"
              : `${profile.name}'s Posts`}
          </h2>

          <p className="text-sm text-ink-muted dark:text-ink-muted-dark mt-1">
            {isOwnProfile
              ? "Manage your posts and saved blogs"
              : "Blogs published by this author"}
          </p>
        </div>

        <div className="flex gap-2 border-b border-surface-border dark:border-surface-border-dark">
          <button
            type="button"
            onClick={() => setActiveTab("posts")}
            className={`px-5 py-3 text-sm font-semibold border-b-2 transition-colors ${activeTab === "posts"
                ? "border-primary text-primary"
                : "border-transparent text-ink-muted dark:text-ink-muted-dark hover:text-ink dark:hover:text-ink-dark"
              }`}
          >
            <span className="flex items-center gap-2">
              <FileText size={16} />
              {isOwnProfile ? "My Posts" : "Posts"}
            </span>
          </button>

          {isOwnProfile && (
            <button
              type="button"
              onClick={() => setActiveTab("saved")}
              className={`px-5 py-3 text-sm font-semibold border-b-2 transition-colors ${activeTab === "saved"
                  ? "border-primary text-primary"
                  : "border-transparent text-ink-muted dark:text-ink-muted-dark hover:text-ink dark:hover:text-ink-dark"
                }`}
            >
              <span className="flex items-center gap-2">
                <Bookmark size={16} />
                Saved
              </span>
            </button>
          )}
        </div>

        <div className="mt-7">
          {loadingPosts ? (
            <LoadingSkeleton count={6} />
          ) : posts.length === 0 ? (
            <EmptyState
              title={
                activeTab === "saved"
                  ? "You haven't saved any blogs yet."
                  : isOwnProfile
                    ? "You haven't created any posts yet."
                    : "No posts yet."
              }
              actionLabel={
                activeTab === "posts" && isOwnProfile
                  ? "Create your first post"
                  : undefined
              }
              onAction={
                activeTab === "posts" && isOwnProfile
                  ? () => navigate("/create")
                  : undefined
              }
            />
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {posts.map((post) => (
                <PostCard key={post._id} post={post} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* FOLLOWERS / FOLLOWING MODAL */}

      {connectionType && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={closeConnections}
        >
          <div
            className="w-full max-w-md max-h-[80vh] overflow-hidden rounded-3xl bg-white dark:bg-surface-dark shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-5 border-b border-surface-border dark:border-surface-border-dark">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  {connectionType === "followers" ? (
                    <Users size={19} />
                  ) : (
                    <UserCheck size={19} />
                  )}
                </div>

                <div>
                  <h2 className="text-xl font-display font-bold text-ink dark:text-ink-dark capitalize">
                    {connectionType}
                  </h2>
                  <p className="text-xs text-ink-muted dark:text-ink-muted-dark">
                    {connectionUsers.length} people
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeConnections}
                className="h-9 w-9 rounded-full hover:bg-black/5 dark:hover:bg-white/5 flex items-center justify-center"
                aria-label="Close list"
              >
                <X size={20} />
              </button>
            </div>

            <div className="overflow-y-auto max-h-[calc(80vh-85px)] p-4">
              {loadingConnections ? (
                <div className="space-y-4 p-2">
                  {[1, 2, 3, 4].map((item) => (
                    <div
                      key={item}
                      className="flex items-center gap-3 animate-pulse"
                    >
                      <div className="h-12 w-12 rounded-full bg-surface dark:bg-surface-dark" />
                      <div className="flex-1 space-y-2">
                        <div className="h-3 w-28 rounded bg-surface dark:bg-surface-dark" />
                        <div className="h-3 w-20 rounded bg-surface dark:bg-surface-dark" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : connectionUsers.length === 0 ? (
                <div className="py-12 text-center">
                  <Users
                    size={30}
                    className="mx-auto text-ink-muted dark:text-ink-muted-dark"
                  />
                  <p className="mt-3 font-semibold text-ink dark:text-ink-dark">
                    No {connectionType} yet
                  </p>
                  <p className="mt-1 text-sm text-ink-muted dark:text-ink-muted-dark">
                    This list is currently empty.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {connectionUsers.map((person) => {
                    const personId = person._id;
                    const isCurrentUser =
                      String(personId) === String(currentUser?._id);

                    const isFollowing = Boolean(
                      person.isFollowedByMe
                    );

                    return (
                      <div
                        key={personId}
                        className="flex items-center gap-3 p-3 rounded-2xl hover:bg-surface dark:hover:bg-white/5 transition-colors"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            closeConnections();
                            navigate(`/profile/${personId}`);
                          }}
                          className="h-12 w-12 flex-none rounded-full overflow-hidden bg-primary/10 text-primary flex items-center justify-center font-bold text-lg"
                        >
                          {person.profilePic ? (
                            <img
                              src={mediaUrl(person.profilePic)}
                              alt={person.name || "User"}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            person.name?.[0]?.toUpperCase() || "U"
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            closeConnections();
                            navigate(`/profile/${personId}`);
                          }}
                          className="min-w-0 flex-1 text-left"
                        >
                          <p className="font-semibold text-sm text-ink dark:text-ink-dark truncate">
                            {person.name || "User"}
                          </p>
                          {person.bio && (
                            <p className="text-xs text-ink-muted dark:text-ink-muted-dark truncate mt-1">
                              {person.bio}
                            </p>
                          )}
                        </button>

                        {isAuthenticated && !isCurrentUser && (
                          <button
                            type="button"
                            onClick={() =>
                              handleConnectionFollow(personId)
                            }
                            disabled={Boolean(
                              connectionFollowBusy[personId]
                            )}
                            className={
                              isFollowing
                                ? "btn-secondary !px-3 !py-2 text-xs"
                                : "btn-primary !px-3 !py-2 text-xs"
                            }
                          >
                            {connectionFollowBusy[personId]
                              ? "..."
                              : isFollowing
                                ? "Following"
                                : "Follow"}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* EDIT PROFILE MODAL */}

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white dark:bg-surface-dark shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-5 border-b border-surface-border dark:border-surface-border-dark bg-white dark:bg-surface-dark">
              <div>
                <h2 className="text-xl font-display font-bold text-ink dark:text-ink-dark">
                  Edit Profile
                </h2>
                <p className="text-sm text-ink-muted dark:text-ink-muted-dark mt-1">
                  Update your profile information
                </p>
              </div>

              <button
                type="button"
                onClick={cancelEditing}
                className="h-9 w-9 rounded-full hover:bg-black/5 dark:hover:bg-white/5 flex items-center justify-center"
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={handleSaveProfile}
              className="p-6 space-y-7"
            >
              {/* PROFILE PHOTO */}

              <div className="flex justify-center">
                <div className="relative">
                  <div className="h-28 w-28 rounded-full bg-primary-100 dark:bg-primary-800 text-primary-700 dark:text-primary-200 flex items-center justify-center overflow-hidden text-4xl font-bold">
                    {avatarPreview ? (
                      <img
                        src={avatarPreview}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : profile.profilePic ? (
                      <img
                        src={mediaUrl(profile.profilePic)}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <button
                        type="button"
                        onClick={openFilePicker}
                        className="h-full w-full flex flex-col items-center justify-center text-primary hover:bg-primary/5 transition-colors"
                      >
                        <Plus size={28} />
                        <span className="text-xs font-semibold mt-1">
                          Add Photo
                        </span>
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={openFilePicker}
                    className="absolute bottom-0 right-0 h-9 w-9 rounded-full bg-primary text-white flex items-center justify-center shadow-lg hover:scale-105 transition-transform"
                    aria-label="Change profile photo"
                  >
                    <Camera size={17} />
                  </button>
                </div>
              </div>

              {/* NAME */}

              <div>
                <label className="label" htmlFor="edit-name">
                  Name
                </label>

                <input
                  id="edit-name"
                  className="input mt-2"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  maxLength={80}
                />
              </div>

              {/* BIO */}

              <div>
                <div className="flex items-center justify-between">
                  <label className="label">Bio</label>

                  {editBio && (
                    <button
                      type="button"
                      onClick={() => setShowBioInput(true)}
                      className="text-xs text-primary font-medium hover:underline"
                    >
                      Edit
                    </button>
                  )}
                </div>

                {!editBio && !showBioInput ? (
                  <button
                    type="button"
                    onClick={() => setShowBioInput(true)}
                    className="mt-3 w-full flex items-center gap-2 px-4 py-3 rounded-xl border border-dashed border-primary/40 text-primary hover:bg-primary/5 transition-colors text-sm font-medium"
                  >
                    <Plus size={17} />
                    Add Bio
                  </button>
                ) : (
                  <>
                    <textarea
                      id="edit-bio"
                      rows={4}
                      maxLength={300}
                      className="input resize-none mt-2"
                      placeholder="Tell people a little about yourself..."
                      value={editBio}
                      onChange={(e) => setEditBio(e.target.value)}
                    />

                    <p className="text-xs text-right mt-1 text-ink-muted">
                      {editBio.length}/300
                    </p>
                  </>
                )}
              </div>

              {/* LOCATION */}

              <div>
                <div className="flex items-center justify-between">
                  <label className="label">Location</label>

                  {editLocation && (
                    <button
                      type="button"
                      onClick={() => setShowLocationInput(true)}
                      className="text-xs text-primary font-medium hover:underline"
                    >
                      Edit
                    </button>
                  )}
                </div>

                {!editLocation && !showLocationInput ? (
                  <button
                    type="button"
                    onClick={() => setShowLocationInput(true)}
                    className="mt-3 w-full flex items-center gap-2 px-4 py-3 rounded-xl border border-dashed border-primary/40 text-primary hover:bg-primary/5 transition-colors text-sm font-medium"
                  >
                    <Plus size={17} />
                    Add Location
                  </button>
                ) : (
                  <div className="relative mt-2">
                    <MapPin
                      size={17}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted"
                    />

                    <input
                      id="edit-location"
                      className="input pl-10"
                      placeholder="e.g. Greater Noida"
                      value={editLocation}
                      onChange={(e) =>
                        setEditLocation(e.target.value)
                      }
                      maxLength={100}
                    />
                  </div>
                )}
              </div>

              {/* INTERESTS */}

              <div>
                <div className="flex items-center justify-between">
                  <div>
                    <label className="label">Your Interests</label>
                    <p className="text-xs text-ink-muted dark:text-ink-muted-dark mt-1">
                      Select topics you enjoy reading about.
                    </p>
                  </div>

                  {editInterests.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowInterestPicker(true)}
                      className="text-xs text-primary font-medium hover:underline"
                    >
                      Edit
                    </button>
                  )}
                </div>

                {editInterests.length === 0 &&
                  !showInterestPicker ? (
                  <button
                    type="button"
                    onClick={() => setShowInterestPicker(true)}
                    className="mt-3 w-full flex items-center gap-2 px-4 py-3 rounded-xl border border-dashed border-primary/40 text-primary hover:bg-primary/5 transition-colors text-sm font-medium"
                  >
                    <Plus size={17} />
                    Add Interests
                  </button>
                ) : (
                  <>
                    <div className="flex items-center justify-end mt-3">
                      <span className="text-xs text-primary font-medium">
                        {editInterests.length} selected
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3">
                      {INTERESTS.map((interest) => {
                        const selected = editInterests.includes(
                          interest.id
                        );

                        return (
                          <button
                            key={interest.id}
                            type="button"
                            onClick={() =>
                              toggleInterest(interest.id)
                            }
                            className={`p-3 rounded-xl border text-sm font-medium transition-all ${selected
                                ? "border-primary bg-primary/10 text-primary"
                                : "border-surface-border dark:border-surface-border-dark text-ink-muted dark:text-ink-muted-dark hover:border-primary/50"
                              }`}
                          >
                            <div className="text-xl mb-1">
                              {interest.emoji}
                            </div>
                            {interest.label}
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>

              {/* FORM BUTTONS */}

              <div className="flex justify-end gap-3 pt-3 border-t border-surface-border dark:border-surface-border-dark">
                <button
                  type="button"
                  onClick={cancelEditing}
                  className="btn-secondary"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="btn-primary"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SINGLE GLOBAL FILE INPUT */}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleAvatarChange}
        className="hidden"
      />
    </main>
  );
}

export default Profile;
