import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { listsApi, userMoviesApi } from "../api/client";
import { useAuth } from "./AuthContext";
import { useToast } from "./ToastContext";

const LibraryContext = createContext(null);

export function LibraryProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const toast = useToast();

  const [watchlist, setWatchlist] = useState([]);
  const [watched, setWatched] = useState([]);
  const [lists, setLists] = useState([]);
  const [loading, setLoading] = useState(false);

  const refreshLibrary = useCallback(async () => {
    if (!isAuthenticated) {
      setWatchlist([]);
      setWatched([]);
      setLists([]);
      return;
    }

    setLoading(true);
    try {
      const [wlRes, wdRes, listsRes] = await Promise.all([
        userMoviesApi.getWatchlist(),
        userMoviesApi.getWatched(),
        listsApi.getMy(),
      ]);
      setWatchlist(wlRes.watchlist || []);
      setWatched(wdRes.watchedMovies || []);
      setLists(listsRes.lists || []);
    } catch {
      // Keep quiet on passive refresh
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshLibrary();
  }, [refreshLibrary]);

  const watchlistIds = useMemo(
    () => new Set(watchlist.map((e) => e.movie?._id).filter(Boolean)),
    [watchlist],
  );

  const watchedIds = useMemo(
    () => new Set(watched.map((e) => e.movie?._id).filter(Boolean)),
    [watched],
  );

  const toggleWatchlist = useCallback(
    async (movieId) => {
      if (!isAuthenticated) {
        toast.info("Sign in to manage your watchlist.");
        return false;
      }
      try {
        if (watchlistIds.has(movieId)) {
          await userMoviesApi.removeFromWatchlist(movieId);
          toast.success("Removed from watchlist.");
        } else {
          await userMoviesApi.addToWatchlist(movieId);
          toast.success("Added to watchlist.");
        }
        await refreshLibrary();
        return true;
      } catch (err) {
        toast.error(err.message);
        return false;
      }
    },
    [isAuthenticated, watchlistIds, refreshLibrary, toast],
  );

  const toggleWatched = useCallback(
    async (movieId) => {
      if (!isAuthenticated) {
        toast.info("Sign in to track watched movies.");
        return false;
      }
      try {
        if (watchedIds.has(movieId)) {
          await userMoviesApi.removeFromWatched(movieId);
          toast.success("Removed from watched.");
        } else {
          await userMoviesApi.markAsWatched(movieId);
          toast.success("Marked as watched.");
        }
        await refreshLibrary();
        return true;
      } catch (err) {
        toast.error(err.message);
        return false;
      }
    },
    [isAuthenticated, watchedIds, refreshLibrary, toast],
  );

  return (
    <LibraryContext.Provider
      value={{
        watchlist,
        watched,
        lists,
        loading,
        watchlistIds,
        watchedIds,
        refreshLibrary,
        toggleWatchlist,
        toggleWatched,
      }}
    >
      {children}
    </LibraryContext.Provider>
  );
}

export function useLibrary() {
  const ctx = useContext(LibraryContext);
  if (!ctx) {
    throw new Error("useLibrary must be used within LibraryProvider");
  }
  return ctx;
}
