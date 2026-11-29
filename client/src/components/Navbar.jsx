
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
  Menu,
  Compass,
  LayoutDashboard,
  Grid2X2,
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
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [savedAccounts, setSavedAccounts] = useState([]);
  const [switchingId, setSwitchingId] = useState(null);

  const menuRef = useRef(null);

  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (switcherOpen) {
      setSavedAccounts(getAccounts());
    }
  }, [switcherOpen, getAccounts]);

  // Close mobile menus after navigation.
  useEffect(() => {
    setMobileNavOpen(false);
    setMobileSearchOpen(false);
    setMenuOpen(false);
  }, [location.pathname, location.search]);

  // Close the mobile navigation using Escape.
  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setMobileNavOpen(false);
        setMobileSearchOpen(false);
        setMenuOpen(false);
      }
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    setSwitcherOpen(false);
    navigate("/");
  };

  const handleOpenSwitcher = () => {
    setMenuOpen(false);

    const accounts = getAccounts();
    setSavedAccounts(accounts);
    setSwitcherOpen(true);
  };

  const handleSwitchAccount = async (account) => {
    const accountId =
      account?.user?._id || account?.user?.id;

    setSwitchingId(accountId);

    const result = await switchAccount(account);

    setSwitchingId(null);

    if (!result.success) {
      if (result.reason === "expired") {
        toast.error(
          "That account's session has expired — please log in again."
        );
        setSavedAccounts(getAccounts());
      } else {
        toast.error("Couldn't switch to that account.");
      }
      return;
    }

    setSwitcherOpen(false);
    setMenuOpen(false);
    navigate("/");
  };

  const handleAddAccount = () => {
    setSwitcherOpen(false);
    setMenuOpen(false);
    navigate("/login?addAccount=true");
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();

    if (!searchValue.trim()) return;

    navigate(
      `/search?q=${encodeURIComponent(searchValue.trim())}`
    );

    setMobileSearchOpen(false);
  };

  const isActive = (to) =>
    to === "/"
      ? location.pathname === "/"
      : location.pathname.startsWith(to);

  return (
    <>
      <header className="sticky top-0 z-40 backdrop-blur bg-surface-light/80 dark:bg-surface-dark/80 border-b border-surface-border dark:border-surface-border-dark">
        <div className="max-w-6xl mx-auto px-4 md:px-5 h-16 flex items-center justify-between gap-2 md:gap-4">

          {/* MOBILE HAMBURGER */}

          <button
            type="button"
            onClick={() => {
              setMobileNavOpen((open) => !open);
              setMobileSearchOpen(false);
            }}
            className="md:hidden h-9 w-9 shrink-0 flex items-center justify-center rounded-control hover:bg-black/5 dark:hover:bg-white/5"
            aria-label="Open navigation menu"
            aria-expanded={mobileNavOpen}
          >
            {mobileNavOpen ? (
              <X size={21} />
            ) : (
              <Menu size={22} />
            )}
          </button>

          {/* LOGO + DESKTOP NAVIGATION */}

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
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`transition-colors whitespace-nowrap ${
                    isActive(link.to)
                      ? "text-ink dark:text-ink-dark font-semibold"
                      : "hover:text-ink dark:hover:text-ink-dark"
                  }`}
                >
                  {link.label}
                </Link>
              ))}

              {isAuthenticated && (
                <Link
                  to="/dashboard"
                  className={`transition-colors whitespace-nowrap ${
                    location.pathname.startsWith("/dashboard")
                      ? "text-ink dark:text-ink-dark font-semibold"
                      : "hover:text-ink dark:hover:text-ink-dark"
                  }`}
                >
                  Dashboard
                </Link>
              )}
            </nav>
          </div>

          {/* DESKTOP SEARCH */}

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
                onChange={(e) => setSearchValue(e.target.value)}
                placeholder="Search posts, tags, creators..."
                className="input !pl-9 !py-2 text-sm"
              />
            </div>
          </form>

          {/* RIGHT SIDE */}

          <div className="flex items-center gap-2 md:gap-3 shrink-0">

            {/* DESKTOP THEME */}

            <div className="hidden md:block">
              <ThemeToggle />
            </div>

            {/* MOBILE SEARCH */}

            <button
              type="button"
              onClick={() => {
                setMobileSearchOpen((open) => !open);
                setMobileNavOpen(false);
              }}
              className="lg:hidden h-9 w-9 flex items-center justify-center rounded-control hover:bg-black/5 dark:hover:bg-white/5"
              aria-label="Search"
              aria-expanded={mobileSearchOpen}
            >
              {mobileSearchOpen ? (
                <X size={19} />
              ) : (
                <Search size={19} />
              )}
            </button>

            {/* NOTIFICATIONS */}

            {isAuthenticated && <NotificationBell />}

            {/* CREATE */}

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
              <div ref={menuRef} className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen((open) => !open);
                    setMobileNavOpen(false);
                    setMobileSearchOpen(false);
                  }}
                  className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-control hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                  aria-label="Open profile menu"
                  aria-expanded={menuOpen}
                >
                  <span className="h-8 w-8 rounded-full bg-primary-100 dark:bg-primary-800 text-primary-700 dark:text-primary-200 flex items-center justify-center text-sm font-semibold overflow-hidden">
                    {user?.profilePic ? (
                      <img
                        src={mediaUrl(user.profilePic)}
                        alt={user.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      user?.name?.[0]?.toUpperCase() || "U"
                    )}
                  </span>

                  <ChevronDown
                    size={15}
                    className={`text-ink-muted dark:text-ink-muted-dark transition-transform ${
                      menuOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {menuOpen && (
                  <div className="absolute right-0 mt-2 w-56 card p-1.5 text-sm z-50">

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
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 rounded-control hover:bg-black/5 dark:hover:bg-white/5"
                    >
                      <UserIcon size={15} />
                      Profile
                    </Link>

                    {/* SWITCH PROFILE */}

                    <button
                      type="button"
                      onClick={handleOpenSwitcher}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-control hover:bg-black/5 dark:hover:bg-white/5 text-left"
                    >
                      <Users size={15} />
                      Switch Profile
                    </button>

                    {/* MOBILE THEME OPTION */}

                    <div className="md:hidden px-3 py-2 flex items-center justify-between gap-3">
                      <span className="text-sm text-ink dark:text-ink-dark">
                        Appearance
                      </span>
                      <ThemeToggle />
                    </div>

                    {/* ADD ACCOUNT */}

                    <button
                      type="button"
                      onClick={handleAddAccount}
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
                <Link to="/login" className="btn-secondary">
                  Log in
                </Link>

                <Link to="/register" className="btn-primary">
                  Sign up
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* MOBILE SEARCH BAR */}

        {mobileSearchOpen && (
          <div className="lg:hidden px-4 pb-3">
            <form onSubmit={handleSearchSubmit}>
              <div className="relative">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted dark:text-ink-muted-dark"
                />

                <input
                  autoFocus
                  type="text"
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  placeholder="Search posts, tags, creators..."
                  className="input !pl-10 !py-2.5 text-sm w-full"
                />
              </div>
            </form>
          </div>
        )}
      </header>

      {/* MOBILE LEFT SLIDE-OUT MENU */}

      {mobileNavOpen && (
        <div
          className="md:hidden fixed inset-0 z-[60] bg-black/40"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setMobileNavOpen(false);
            }
          }}
        >
          <aside className="absolute left-0 top-0 h-full w-[min(80vw,300px)] bg-surface-light dark:bg-surface-dark shadow-2xl border-r border-surface-border dark:border-surface-border-dark animate-in slide-in-from-left duration-200">
            <div className="h-16 px-4 flex items-center justify-between border-b border-surface-border dark:border-surface-border-dark">
              <Link
                to="/"
                onClick={() => setMobileNavOpen(false)}
                className="flex items-center gap-2 font-display font-bold text-lg"
              >
                <span className="h-8 w-8 rounded-control bg-primary flex items-center justify-center text-white">
                  <Sparkles size={16} />
                </span>
                BlogSphere
              </Link>

              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                className="h-9 w-9 flex items-center justify-center rounded-control hover:bg-black/5 dark:hover:bg-white/5"
                aria-label="Close navigation"
              >
                <X size={20} />
              </button>
            </div>

            <nav className="p-4 space-y-2">
              <Link
                to="/explore"
                onClick={() => setMobileNavOpen(false)}
                className={`flex items-center gap-3 px-3 py-3 rounded-control ${
                  isActive("/explore")
                    ? "bg-primary/10 text-primary font-semibold"
                    : "hover:bg-black/5 dark:hover:bg-white/5"
                }`}
              >
                <Compass size={19} />
                Explore
              </Link>

              {isAuthenticated && (
                <Link
                  to="/dashboard"
                  onClick={() => setMobileNavOpen(false)}
                  className={`flex items-center gap-3 px-3 py-3 rounded-control ${
                    isActive("/dashboard")
                      ? "bg-primary/10 text-primary font-semibold"
                      : "hover:bg-black/5 dark:hover:bg-white/5"
                  }`}
                >
                  <LayoutDashboard size={19} />
                  Dashboard
                </Link>
              )}

              <Link
                to="/categories"
                onClick={() => setMobileNavOpen(false)}
                className={`flex items-center gap-3 px-3 py-3 rounded-control ${
                  isActive("/categories")
                    ? "bg-primary/10 text-primary font-semibold"
                    : "hover:bg-black/5 dark:hover:bg-white/5"
                }`}
              >
                <Grid2X2 size={19} />
                Categories
              </Link>
            </nav>
          </aside>
        </div>
      )}

      {/* SWITCH PROFILE MODAL */}

      {switcherOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center px-4 bg-black/40 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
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
                onClick={() => setSwitcherOpen(false)}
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
                savedAccounts.map((account, index) => {
                  const accountUser = account?.user;

                  const accountId =
                    accountUser?._id || accountUser?.id;

                  const currentId = user?._id || user?.id;

                  const isCurrent =
                    String(accountId) === String(currentId);

                  const isSwitching =
                    switchingId &&
                    String(switchingId) === String(accountId);

                  return (
                    <button
                      key={
                        accountId ||
                        accountUser?.email ||
                        index
                      }
                      type="button"
                      onClick={() => handleSwitchAccount(account)}
                      disabled={Boolean(switchingId)}
                      className="w-full flex items-center gap-3 p-3 rounded-control hover:bg-black/5 dark:hover:bg-white/5 transition-colors text-left disabled:opacity-50"
                    >
                      <span className="h-11 w-11 shrink-0 rounded-full bg-primary-100 dark:bg-primary-800 text-primary-700 dark:text-primary-200 flex items-center justify-center font-semibold overflow-hidden">
                        {accountUser?.profilePic ? (
                          <img
                            src={mediaUrl(accountUser.profilePic)}
                            alt={accountUser.name || "User"}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          accountUser?.name?.[0]?.toUpperCase() || "U"
                        )}
                      </span>

                      <span className="flex-1 min-w-0">
                        <span className="block font-medium text-ink dark:text-ink-dark truncate">
                          {accountUser?.name || "User"}
                        </span>

                        <span className="block text-xs text-ink-muted dark:text-ink-muted-dark truncate">
                          {accountUser?.email}
                        </span>
                      </span>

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
                })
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
