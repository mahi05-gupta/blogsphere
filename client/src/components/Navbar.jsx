import { useEffect, useRef, useState } from "react";
import {
  Link,
  useNavigate,
  useLocation,
} from "react-router-dom";
import toast from "react-hot-toast";

import {
  Sparkles,
  ChevronDown,
  LogOut,
  User as UserIcon,
  Plus,
  Search,
  Users,
  UserPlus,
  Check,
  X,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { mediaUrl } from "../utils/media";
import ThemeToggle from "./ThemeToggle";
import NotificationBell from "./NotificationBell";

const NAV_LINKS = [
  { label: "Home", to: "/" },
  { label: "Explore", to: "/explore" },
  { label: "Trending", to: "/trending" },
  { label: "Categories", to: "/categories" },
];

export default function Navbar() {
  const {
    user,
    isAuthenticated,
    logout,
    getAccounts,
    switchAccount,
  } = useAuth();

  const [menuOpen, setMenuOpen] = useState(false);
  const [switcherOpen, setSwitcherOpen] =
    useState(false);
  const [searchValue, setSearchValue] =
    useState("");

  const [savedAccounts, setSavedAccounts] =
    useState([]);

  // While a specific saved account is being validated against the
  // server, so its row in the switcher can show a spinner and the
  // others stay disabled to prevent double-clicks.
  const [switchingId, setSwitchingId] = useState(null);

  const menuRef = useRef(null);

  const navigate = useNavigate();
  const location = useLocation();

  /*
   * Close profile menu when clicking outside.
   */
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    };

    document.addEventListener(
      "mousedown",
      handleClickOutside
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );
    };
  }, []);

  /*
   * Load saved accounts whenever the switcher opens.
   */
  useEffect(() => {
    if (switcherOpen) {
      const accounts = getAccounts();
      setSavedAccounts(accounts);
    }
  }, [switcherOpen, getAccounts]);

  /*
   * Logout current account.
   *
   * Other accounts remain saved.
   */
  const handleLogout = () => {
    logout();

    setMenuOpen(false);
    setSwitcherOpen(false);

    navigate("/");
  };

  /*
   * Open account switcher.
   */
  const handleOpenSwitcher = () => {
    setMenuOpen(false);

    const accounts = getAccounts();

    setSavedAccounts(accounts);
    setSwitcherOpen(true);
  };

  /*
   * Switch to a saved account.
   *
   * switchAccount() now actually validates the target account's token
   * against the server before committing to it — if that account's
   * session has expired, this shows an error and removes it from the
   * list instead of silently "succeeding" and only breaking on the
   * next refresh.
   */
  const handleSwitchAccount = async (account) => {
    const accountId = account?.user?._id || account?.user?.id;

    setSwitchingId(accountId);

    const result = await switchAccount(account);

    setSwitchingId(null);

    if (!result.success) {
      if (result.reason === "expired") {
        toast.error(
          "That account's session has expired — please log in again."
        );
        // Refresh the list so the now-removed dead account disappears.
        setSavedAccounts(getAccounts());
      } else {
        toast.error("Couldn't switch to that account.");
      }
      return;
    }

    setSwitcherOpen(false);
    setMenuOpen(false);

    /*
     * Go home after switching so the newly active
     * account starts from its own home experience.
     */
    navigate("/");
  };

  /*
   * Add another account.
   *
   * We deliberately do NOT logout first.
   * This keeps the current account saved.
   */
  const handleAddAccount = () => {
    setSwitcherOpen(false);
    setMenuOpen(false);

    navigate("/login?addAccount=true");
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();

    if (!searchValue.trim()) return;

    navigate(
      `/search?q=${encodeURIComponent(
        searchValue.trim()
      )}`
    );
  };

  return (
    <>
      <header className="sticky top-0 z-40 backdrop-blur bg-surface-light/80 dark:bg-surface-dark/80 border-b border-surface-border dark:border-surface-border-dark">
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between gap-4">

          {/* LOGO + NAVIGATION */}

          <div className="flex items-center gap-8 shrink-0">

            <Link
              to="/"
              className="flex items-center gap-2 font-display font-bold text-lg shrink-0"
            >
              <span className="h-8 w-8 rounded-control bg-primary flex items-center justify-center text-white">
                <Sparkles size={16} />
              </span>

              BlogSphere
            </Link>

            <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-ink-muted dark:text-ink-muted-dark">

              {NAV_LINKS.map((link) => {
                const isActive =
                  link.to === "/"
                    ? location.pathname === "/"
                    : location.pathname.startsWith(
                        link.to
                      );

                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    className={`transition-colors whitespace-nowrap ${
                      isActive
                        ? "text-ink dark:text-ink-dark font-semibold"
                        : "hover:text-ink dark:hover:text-ink-dark"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}

              {isAuthenticated && (
                <Link
                  to="/dashboard"
                  className={`transition-colors whitespace-nowrap ${
                    location.pathname.startsWith(
                      "/dashboard"
                    )
                      ? "text-ink dark:text-ink-dark font-semibold"
                      : "hover:text-ink dark:hover:text-ink-dark"
                  }`}
                >
                  Dashboard
                </Link>
              )}

            </nav>

          </div>

          {/* SEARCH */}

          <form
            onSubmit={handleSearchSubmit}
            className="hidden lg:block flex-1 max-w-xs"
          >
            <div className="relative">

              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted dark:text-ink-muted-dark"
              />

              <input
                type="text"
                value={searchValue}
                onChange={(e) =>
                  setSearchValue(e.target.value)
                }
                placeholder="Search posts, tags, creators..."
                className="input !pl-9 !py-2 text-sm"
              />

            </div>
          </form>

          {/* RIGHT SIDE */}

          <div className="flex items-center gap-3 shrink-0">

            <ThemeToggle />

            {isAuthenticated && (
              <NotificationBell />
            )}

            {isAuthenticated && (
              <Link
                to="/create"
                className="btn-primary hidden sm:inline-flex"
              >
                <Plus size={15} />
                Create
              </Link>
            )}

            {/* PROFILE */}

            {isAuthenticated ? (
              <div
                ref={menuRef}
                className="relative"
              >

                <button
                  type="button"
                  onClick={() =>
                    setMenuOpen(
                      (open) => !open
                    )
                  }
                  className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-control hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                  aria-label="Open profile menu"
                  aria-expanded={menuOpen}
                >

                  <span className="h-8 w-8 rounded-full bg-primary-100 dark:bg-primary-800 text-primary-700 dark:text-primary-200 flex items-center justify-center text-sm font-semibold overflow-hidden">

                    {user?.profilePic ? (
                      <img
                        src={mediaUrl(
                          user.profilePic
                        )}
                        alt={user.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      user?.name?.[0]?.toUpperCase() ||
                      "U"
                    )}

                  </span>

                  <ChevronDown
                    size={15}
                    className={`text-ink-muted dark:text-ink-muted-dark transition-transform ${
                      menuOpen
                        ? "rotate-180"
                        : ""
                    }`}
                  />

                </button>

                {menuOpen && (
                  <div className="absolute right-0 mt-2 w-52 card p-1.5 text-sm z-50">

                    {/* CURRENT ACCOUNT */}

                    <div className="px-3 py-2 border-b border-surface-border dark:border-surface-border-dark mb-1">

                      <p className="font-medium text-ink dark:text-ink-dark truncate">
                        {user?.name || "User"}
                      </p>

                      <p className="text-xs text-ink-muted dark:text-ink-muted-dark truncate mt-0.5">
                        {user?.email}
                      </p>

                    </div>

                    {/* PROFILE */}

                    <Link
                      to="/profile"
                      onClick={() =>
                        setMenuOpen(false)
                      }
                      className="flex items-center gap-2 px-3 py-2 rounded-control hover:bg-black/5 dark:hover:bg-white/5"
                    >
                      <UserIcon size={15} />
                      Profile
                    </Link>

                    {/* SWITCH PROFILE */}

                    <button
                      type="button"
                      onClick={
                        handleOpenSwitcher
                      }
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-control hover:bg-black/5 dark:hover:bg-white/5 text-left"
                    >
                      <Users size={15} />
                      Switch Profile
                    </button>

                    {/* ADD ACCOUNT */}

                    <button
                      type="button"
                      onClick={
                        handleAddAccount
                      }
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-control hover:bg-black/5 dark:hover:bg-white/5 text-left"
                    >
                      <UserPlus size={15} />
                      Add another account
                    </button>

                    <div className="my-1 border-t border-surface-border dark:border-surface-border-dark" />

                    {/* LOGOUT */}

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-control text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30"
                    >
                      <LogOut size={15} />
                      Logout
                    </button>

                  </div>
                )}

              </div>
            ) : (
              <div className="flex items-center gap-2">

                <Link
                  to="/login"
                  className="btn-secondary"
                >
                  Log in
                </Link>

                <Link
                  to="/register"
                  className="btn-primary"
                >
                  Sign up
                </Link>

              </div>
            )}

          </div>

        </div>
      </header>

      {/* SWITCH PROFILE MODAL */}

      {switcherOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center px-4 bg-black/40 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (
              e.target === e.currentTarget
            ) {
              setSwitcherOpen(false);
            }
          }}
        >

          <div className="w-full max-w-md card p-5 shadow-xl">

            {/* HEADER */}

            <div className="flex items-center justify-between mb-5">

              <div>
                <h2 className="text-lg font-semibold text-ink dark:text-ink-dark">
                  Switch Profile
                </h2>

                <p className="text-sm text-ink-muted dark:text-ink-muted-dark mt-1">
                  Choose an account to continue
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setSwitcherOpen(false)
                }
                className="h-8 w-8 rounded-full flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/5"
                aria-label="Close"
              >
                <X size={18} />
              </button>

            </div>

            {/* ACCOUNTS */}

            <div className="space-y-2">

              {savedAccounts.length === 0 ? (
                <div className="py-6 text-center text-sm text-ink-muted dark:text-ink-muted-dark">
                  No saved accounts yet.
                </div>
              ) : (
                savedAccounts.map(
                  (account, index) => {
                    const accountUser =
                      account?.user;

                    const accountId =
                      accountUser?._id ||
                      accountUser?.id;

                    const currentId =
                      user?._id ||
                      user?.id;

                    const isCurrent =
                      String(accountId) ===
                      String(currentId);

                    const isSwitching =
                      switchingId &&
                      String(switchingId) ===
                        String(accountId);

                    return (
                      <button
                        key={
                          accountId ||
                          accountUser?.email ||
                          index
                        }
                        type="button"
                        onClick={() =>
                          handleSwitchAccount(
                            account
                          )
                        }
                        disabled={Boolean(switchingId)}
                        className="w-full flex items-center gap-3 p-3 rounded-control hover:bg-black/5 dark:hover:bg-white/5 transition-colors text-left disabled:opacity-50"
                      >

                        {/* PROFILE PHOTO */}

                        <span className="h-11 w-11 shrink-0 rounded-full bg-primary-100 dark:bg-primary-800 text-primary-700 dark:text-primary-200 flex items-center justify-center font-semibold overflow-hidden">

                          {accountUser?.profilePic ? (
                            <img
                              src={mediaUrl(
                                accountUser.profilePic
                              )}
                              alt={
                                accountUser.name ||
                                "User"
                              }
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            accountUser?.name?.[0]?.toUpperCase() ||
                            "U"
                          )}

                        </span>

                        {/* ACCOUNT INFO */}

                        <span className="flex-1 min-w-0">

                          <span className="block font-medium text-ink dark:text-ink-dark truncate">
                            {accountUser?.name ||
                              "User"}
                          </span>

                          <span className="block text-xs text-ink-muted dark:text-ink-muted-dark truncate">
                            {accountUser?.email}
                          </span>

                        </span>

                        {/* CURRENT CHECK / SWITCHING SPINNER */}

                        {isSwitching ? (
                          <span className="h-4 w-4 shrink-0 rounded-full border-2 border-primary border-t-transparent animate-spin" />
                        ) : (
                          isCurrent && (
                            <Check
                              size={18}
                              className="text-primary shrink-0"
                            />
                          )
                        )}

                      </button>
                    );
                  }
                )
              )}

            </div>

            {/* ADD ACCOUNT */}

            <button
              type="button"
              onClick={handleAddAccount}
              className="w-full mt-4 flex items-center gap-3 p-3 rounded-control border border-dashed border-surface-border dark:border-surface-border-dark hover:bg-black/5 dark:hover:bg-white/5 transition-colors text-left"
            >

              <span className="h-10 w-10 rounded-full bg-primary-100 dark:bg-primary-800 text-primary-700 dark:text-primary-200 flex items-center justify-center">
                <Plus size={18} />
              </span>

              <span>
                <span className="block font-medium text-ink dark:text-ink-dark">
                  Add another account
                </span>

                <span className="block text-xs text-ink-muted dark:text-ink-muted-dark mt-0.5">
                  Sign in with another BlogSphere account
                </span>
              </span>

            </button>

          </div>

        </div>
      )}

    </>
  );
} 