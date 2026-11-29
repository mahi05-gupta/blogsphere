import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";

import {
  registerUser,
  loginUser,
  fetchCurrentUser,
} from "../services/authService";

const AuthContext = createContext(null);

const TOKEN_KEY = "blogsphere_token";
const USER_KEY = "blogsphere_user";
const ACCOUNTS_KEY = "blogsphere_accounts";

function getSavedAccounts() {
  try {
    const stored = localStorage.getItem(ACCOUNTS_KEY);

    if (!stored) return [];

    const accounts = JSON.parse(stored);

    return Array.isArray(accounts) ? accounts : [];
  } catch {
    return [];
  }
}

function saveAccounts(accounts) {
  localStorage.setItem(
    ACCOUNTS_KEY,
    JSON.stringify(accounts)
  );
}

function saveAccount(nextToken, nextUser) {
  if (!nextToken || !nextUser) return;

  const accounts = getSavedAccounts();

  const userId = String(nextUser._id || nextUser.id || "");

  const existingIndex = accounts.findIndex(
    (account) =>
      String(
        account.user?._id ||
        account.user?.id ||
        ""
      ) === userId
  );

  const account = {
    token: nextToken,
    user: nextUser,
  };

  if (existingIndex >= 0) {
    accounts[existingIndex] = account;
  } else {
    accounts.push(account);
  }

  saveAccounts(accounts);
}

function removeSavedAccount(userId) {
  const accounts = getSavedAccounts();

  const filtered = accounts.filter(
    (account) =>
      String(
        account.user?._id ||
        account.user?.id ||
        ""
      ) !== String(userId)
  );

  saveAccounts(filtered);
}

export function AuthProvider({ children }) {
  const [user, setUserState] = useState(null);

  const [token, setToken] = useState(() =>
    localStorage.getItem(TOKEN_KEY)
  );

  const [initializing, setInitializing] = useState(true);

  /*
   * Updates the active user.
   *
   * Profile.jsx already uses setUser with both:
   *   setUser(updatedUser)
   *
   * and:
   *   setUser((user) => ({ ...user, ...updated }))
   *
   * So this wrapper keeps both forms working and also
   * updates the saved account.
   */
  const setUser = useCallback((nextUser) => {
    setUserState((previousUser) => {
      const updatedUser =
        typeof nextUser === "function"
          ? nextUser(previousUser)
          : nextUser;

      const activeToken =
        localStorage.getItem(TOKEN_KEY);

      if (activeToken && updatedUser) {
        saveAccount(activeToken, updatedUser);

        localStorage.setItem(
          USER_KEY,
          JSON.stringify(updatedUser)
        );
      }

      return updatedUser;
    });
  }, []);

  /*
   * Save the active login session.
   */
  const persistSession = useCallback(
    (nextToken, nextUser) => {
      localStorage.setItem(
        TOKEN_KEY,
        nextToken
      );

      localStorage.setItem(
        USER_KEY,
        JSON.stringify(nextUser)
      );

      saveAccount(nextToken, nextUser);

      setToken(nextToken);
      setUserState(nextUser);
    },
    []
  );

  /*
   * Clears only the currently active session.
   *
   * Saved accounts remain in blogsphere_accounts
   * so the user can switch back to them later.
   */
  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);

    setToken(null);
    setUserState(null);
  }, []);

  /*
   * Validate the active account when the app starts.
   */
  useEffect(() => {
    const bootstrap = async () => {
      const storedToken =
        localStorage.getItem(TOKEN_KEY);

      if (!storedToken) {
        setInitializing(false);
        return;
      }

      try {
        const freshUser =
          await fetchCurrentUser();

        setToken(storedToken);
        setUserState(freshUser);

        localStorage.setItem(
          USER_KEY,
          JSON.stringify(freshUser)
        );

        // Make sure the currently logged-in account
        // is available in the account switcher.
        saveAccount(
          storedToken,
          freshUser
        );
      } catch (err) {
        /*
         * Only treat this as "the token is invalid" when the server
         * actually said so (401). Anything else — a network blip, the
         * dev server mid-restart via nodemon, a brief outage — is NOT
         * proof the session is bad, and wiping it here would log the
         * user out of a perfectly valid session just because a single
         * request happened to fail.
         */
        const isAuthError = err.response?.status === 401;

        if (isAuthError) {
          localStorage.removeItem(TOKEN_KEY);
          localStorage.removeItem(USER_KEY);

          setToken(null);
          setUserState(null);
        } else {
          console.error(
            "Failed to validate session (non-auth error, keeping existing session):",
            err
          );
          // Keep whatever token/user state we already had — don't log out.
        }
      } finally {
        setInitializing(false);
      }
    };

    bootstrap();
  }, []);

  /*
   * Register a new account.
   */
  const register = useCallback(
    async (formData) => {
      const {
        token: newToken,
        user: newUser,
      } = await registerUser(formData);

      persistSession(
        newToken,
        newUser
      );

      return newUser;
    },
    [persistSession]
  );

  /*
   * Login.
   *
   * Every successful login is automatically added
   * to the saved accounts list.
   */
  const login = useCallback(
    async (formData) => {
      const {
        token: newToken,
        user: newUser,
      } = await loginUser(formData);

      persistSession(
        newToken,
        newUser
      );

      return newUser;
    },
    [persistSession]
  );

  /*
   * Logout only the active account.
   *
   * Other saved accounts remain available.
   */
  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  /*
   * Get all saved accounts.
   */
  const getAccounts = useCallback(() => {
    return getSavedAccounts();
  }, []);

  /*
   * Switch directly to another saved account.
   *
   * IMPORTANT: this validates the target account's token against the
   * server BEFORE committing to it. Without this, switching to an
   * account whose token had since expired would look instantly
   * successful (React state updates from the cached copy) and only
   * reveal itself as broken on the NEXT refresh, when bootstrap()
   * finally checks the server and logs the user out to Landing —
   * which looks like "switching profile broke on refresh" but is
   * really "we never actually confirmed this account's session was
   * still alive."
   *
   * Returns { success: true } or { success: false, reason }.
   */
  const switchAccount = useCallback(async (account) => {
    if (!account?.token || !account?.user) {
      return { success: false, reason: "invalid" };
    }

    const previousToken = localStorage.getItem(TOKEN_KEY);
    const previousUserRaw = localStorage.getItem(USER_KEY);

    // Write the target token first — the API client reads the token
    // from localStorage on every outgoing request, so this is what
    // makes the validation call below actually use THIS account's token.
    localStorage.setItem(TOKEN_KEY, account.token);

    try {
      const freshUser = await fetchCurrentUser();

      localStorage.setItem(USER_KEY, JSON.stringify(freshUser));

      setToken(account.token);
      setUserState(freshUser);

      // Save the freshly-confirmed user data back into the switcher list.
      saveAccount(account.token, freshUser);

      return { success: true };
    } catch (err) {
      // This account's session is no longer valid. Roll back to
      // whatever was active before, and drop the dead account from
      // the saved list so it stops being offered as an option.
      if (previousToken) {
        localStorage.setItem(TOKEN_KEY, previousToken);
      } else {
        localStorage.removeItem(TOKEN_KEY);
      }

      if (previousUserRaw) {
        localStorage.setItem(USER_KEY, previousUserRaw);
      }

      removeSavedAccount(account.user._id || account.user.id);

      return { success: false, reason: "expired" };
    }
  }, []);

  /*
   * Remove a saved account from the account switcher.
   */
  const removeAccount = useCallback(
    (userId) => {
      removeSavedAccount(userId);
    },
    []
  );

  const value = {
    user,
    token,
    isAuthenticated: Boolean(
      user && token
    ),
    initializing,

    register,
    login,
    logout,

    setUser,

    getAccounts,
    switchAccount,
    removeAccount,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);

  if (!ctx) {
    throw new Error(
      "useAuth must be used within an AuthProvider"
    );
  }

  return ctx;
};