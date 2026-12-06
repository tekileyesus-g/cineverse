import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  authApi,
  getStoredToken,
  setStoredToken,
  usersApi,
} from "../api/client";

const AuthContext = createContext(null);

function normalizeUser(raw) {
  if (!raw) return null;
  return {
    ...raw,
    id: raw.id || raw._id,
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(getStoredToken()));

  const refreshUser = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return null;
    }

    try {
      const data = await usersApi.getMyProfile();
      const normalized = normalizeUser(data.user);
      setUser(normalized);
      return normalized;
    } catch {
      try {
        const me = await authApi.me();
        const normalized = normalizeUser(me.user);
        setUser(normalized);
        return normalized;
      } catch {
        setStoredToken(null);
        setUser(null);
        return null;
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = useCallback(async ({ email, password }) => {
    const data = await authApi.login({ email, password });
    setStoredToken(data.token);
    const normalized = normalizeUser(data.user);
    setUser(normalized);
    // Load full profile fields (e.g. bio) in background
    usersApi
      .getMyProfile()
      .then((res) => setUser(normalizeUser(res.user)))
      .catch(() => {});
    return normalized;
  }, []);

  const register = useCallback(
    async ({ username, email, password }) => {
      await authApi.register({ username, email, password });
      return login({ email, password });
    },
    [login],
  );

  const logout = useCallback(() => {
    setStoredToken(null);
    setUser(null);
  }, []);

  const updateUserState = useCallback((nextUser) => {
    setUser(normalizeUser(nextUser));
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === "admin",
        login,
        register,
        logout,
        refreshUser,
        updateUserState,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
