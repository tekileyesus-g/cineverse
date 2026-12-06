import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Bookmark,
  Check,
  Edit3,
  Eye,
  Film,
  MessageSquare,
  Trash2,
} from "lucide-react";
import { reviewsApi, userMoviesApi } from "../api/client";
import { useLibrary } from "../context/LibraryContext";
import { useToast } from "../context/ToastContext";
import PosterImage from "../components/PosterImage";

export default function LibraryPage() {
  const { watchlist, watched, refreshLibrary } = useLibrary();
  const toast = useToast();

  const [tab, setTab] = useState("watchlist");
  const [myReviews, setMyReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editContent, setEditContent] = useState("");
  const [busy, setBusy] = useState(false);

  const loadMyReviews = async () => {
    setReviewsLoading(true);
    try {
      const res = await reviewsApi.getMy();
      setMyReviews(res.reviews || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setReviewsLoading(false);
    }
  };

  useEffect(() => {
    loadMyReviews();
  }, []);

  const handleMoveToWatched = async (movieId) => {
    try {
      await userMoviesApi.markAsWatched(movieId);
      toast.success("Moved to Watched.");
      await refreshLibrary();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleRemoveWatchlist = async (movieId) => {
    try {
      await userMoviesApi.removeFromWatchlist(movieId);
      toast.success("Removed from Watchlist.");
      await refreshLibrary();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleRemoveWatched = async (movieId) => {
    try {
      await userMoviesApi.removeFromWatched(movieId);
      toast.success("Removed from Watched.");
      await refreshLibrary();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleSaveReview = async (reviewId) => {
    if (editContent.trim().length < 5) {
      toast.error("Review must be at least 5 characters.");
      return;
    }
    setBusy(true);
    try {
      await reviewsApi.update(reviewId, { content: editContent.trim() });
      toast.success("Review updated.");
      setEditingId(null);
      await loadMyReviews();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    setBusy(true);
    try {
      await reviewsApi.remove(reviewId);
      toast.success("Review deleted.");
      await loadMyReviews();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-400">
          Personal Archive
        </p>
        <h1 className="mt-1 font-display text-4xl text-white sm:text-5xl">
          My Library
        </h1>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-white/[0.08] pb-3">
        <button
          type="button"
          onClick={() => setTab("watchlist")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${
            tab === "watchlist"
              ? "bg-amber-400 text-zinc-950"
              : "bg-white/[0.04] text-zinc-300 hover:bg-white/[0.08]"
          }`}
        >
          <Bookmark className="h-4 w-4" />
          Watchlist ({watchlist.length})
        </button>

        <button
          type="button"
          onClick={() => setTab("watched")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${
            tab === "watched"
              ? "bg-amber-400 text-zinc-950"
              : "bg-white/[0.04] text-zinc-300 hover:bg-white/[0.08]"
          }`}
        >
          <Eye className="h-4 w-4" />
          Watched ({watched.length})
        </button>

        <button
          type="button"
          onClick={() => setTab("reviews")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${
            tab === "reviews"
              ? "bg-amber-400 text-zinc-950"
              : "bg-white/[0.04] text-zinc-300 hover:bg-white/[0.08]"
          }`}
        >
          <MessageSquare className="h-4 w-4" />
          My Reviews ({myReviews.length})
        </button>
      </div>

      {/* Watchlist Tab */}
      {tab === "watchlist" && (
        <MovieEntryGrid
          entries={watchlist}
          emptyTitle="Your watchlist is empty"
          emptySubtitle="Bookmark films as you browse to keep track of what to watch next."
          renderActions={(entry) => (
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => handleMoveToWatched(entry.movie._id)}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-emerald-400/30 bg-emerald-500/10 py-1.5 text-xs font-medium text-emerald-300 hover:bg-emerald-500/20"
              >
                <Check className="h-3.5 w-3.5" />
                Watched
              </button>
              <button
                type="button"
                onClick={() => handleRemoveWatchlist(entry.movie._id)}
                className="rounded-lg border border-white/10 px-2.5 py-1.5 text-xs text-zinc-400 hover:border-rose-500/40 hover:text-rose-300"
                title="Remove from watchlist"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        />
      )}

      {/* Watched Tab */}
      {tab === "watched" && (
        <MovieEntryGrid
          entries={watched}
          emptyTitle="No watched films logged yet"
          emptySubtitle="Mark movies as watched to build your cinema diary."
          renderActions={(entry) => (
            <div className="mt-3 flex items-center justify-between gap-2">
              <span className="text-[11px] text-zinc-500">
                {entry.watchedAt
                  ? `Watched ${new Date(entry.watchedAt).toLocaleDateString()}`
                  : "Watched"}
              </span>
              <button
                type="button"
                onClick={() => handleRemoveWatched(entry.movie._id)}
                className="rounded-lg border border-white/10 px-2.5 py-1 text-xs text-zinc-400 hover:border-rose-500/40 hover:text-rose-300"
                title="Remove from watched"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        />
      )}

      {/* My Reviews Tab */}
      {tab === "reviews" && (
        <div className="space-y-4">
          {reviewsLoading ? (
            <div className="h-40 animate-pulse rounded-2xl bg-white/[0.04]" />
          ) : myReviews.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/15 bg-[#10121a] p-12 text-center">
              <MessageSquare className="mx-auto h-9 w-9 text-zinc-600" />
              <h2 className="mt-3 text-lg font-medium text-white">
                You haven&apos;t written any reviews yet
              </h2>
              <p className="mt-1 text-sm text-zinc-400">
                Open any movie page to publish your first review.
              </p>
              <Link
                to="/discover"
                className="mt-4 inline-block rounded-xl bg-amber-400 px-4 py-2 text-sm font-semibold text-zinc-950"
              >
                Explore Movies
              </Link>
            </div>
          ) : (
            myReviews.map((rev) => (
              <div
                key={rev._id}
                className="flex flex-col gap-4 rounded-2xl border border-white/[0.08] bg-[#11131c] p-5 sm:flex-row"
              >
                {rev.movie ? (
                  <Link
                    to={`/movies/${rev.movie._id}`}
                    className="aspect-[2/3] w-20 shrink-0 overflow-hidden rounded-xl border border-white/10"
                  >
                    <PosterImage
                      src={rev.movie.poster}
                      title={rev.movie.title}
                      releaseYear={rev.movie.releaseYear}
                    />
                  </Link>
                ) : null}

                <div className="flex-1 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      {rev.movie ? (
                        <Link
                          to={`/movies/${rev.movie._id}`}
                          className="font-display text-2xl text-white hover:text-amber-300"
                        >
                          {rev.movie.title}{" "}
                          <span className="font-mono text-sm text-zinc-400">
                            ({rev.movie.releaseYear})
                          </span>
                        </Link>
                      ) : (
                        <span className="text-zinc-400">Removed Movie</span>
                      )}
                      <p className="text-xs text-zinc-500">
                        {new Date(rev.createdAt).toLocaleDateString()}
                      </p>
                    </div>

                    {editingId !== rev._id && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(rev._id);
                            setEditContent(rev.content);
                          }}
                          className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
                          title="Edit review"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleDeleteReview(rev._id)}
                          className="rounded-lg p-1.5 text-zinc-400 hover:bg-rose-500/15 hover:text-rose-300"
                          title="Delete review"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </div>

                  {editingId === rev._id ? (
                    <div className="space-y-3 pt-1">
                      <textarea
                        rows={3}
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        className="w-full rounded-xl border border-white/15 bg-[#090a0f] px-3 py-2 text-sm text-white focus:border-amber-400/50 focus:outline-none"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="rounded-xl border border-white/10 px-3 py-1.5 text-xs text-zinc-300"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleSaveReview(rev._id)}
                          className="rounded-xl bg-amber-400 px-3.5 py-1.5 text-xs font-semibold text-zinc-950"
                        >
                          Save
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="whitespace-pre-line text-sm leading-relaxed text-zinc-200">
                      {rev.content}
                    </p>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

function MovieEntryGrid({
  entries,
  emptyTitle,
  emptySubtitle,
  renderActions,
}) {
  const valid = entries.filter((e) => e.movie);

  if (valid.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-white/15 bg-[#10121a] p-12 text-center">
        <Film className="mx-auto h-9 w-9 text-zinc-600" />
        <h2 className="mt-3 text-lg font-medium text-white">{emptyTitle}</h2>
        <p className="mt-1 text-sm text-zinc-400">{emptySubtitle}</p>
        <Link
          to="/discover"
          className="mt-4 inline-block rounded-xl bg-amber-400 px-4 py-2 text-sm font-semibold text-zinc-950"
        >
          Browse Movies
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
      {valid.map((entry) => (
        <div
          key={entry._id}
          className="flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#11131c] p-3"
        >
          <Link
            to={`/movies/${entry.movie._id}`}
            className="group block overflow-hidden rounded-xl"
          >
            <div className="aspect-[2/3] overflow-hidden bg-[#090a0f]">
              <PosterImage
                src={entry.movie.poster}
                title={entry.movie.title}
                director={entry.movie.director}
                releaseYear={entry.movie.releaseYear}
                className="transition-transform duration-300 group-hover:scale-105"
              />
            </div>
            <h3 className="mt-2.5 font-semibold text-white group-hover:text-amber-300 line-clamp-1">
              {entry.movie.title}
            </h3>
            <p className="text-xs text-zinc-400">
              {entry.movie.releaseYear} • {entry.movie.director}
            </p>
          </Link>
          {renderActions(entry)}
        </div>
      ))}
    </div>
  );
}
