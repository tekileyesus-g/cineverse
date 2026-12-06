import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Bookmark,
  Check,
  Edit3,
  Eye,
  ListPlus,
  MessageSquare,
  Star,
  Trash2,
} from "lucide-react";
import { moviesApi, ratingsApi, reviewsApi } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useLibrary } from "../context/LibraryContext";
import { useToast } from "../context/ToastContext";
import PosterImage from "../components/PosterImage";
import StarRatingInput from "../components/StarRatingInput";
import AddToListModal from "../components/AddToListModal";

export default function MovieDetailPage() {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const { watchlistIds, watchedIds, toggleWatchlist, toggleWatched } =
    useLibrary();
  const toast = useToast();

  const [movie, setMovie] = useState(null);
  const [ratings, setRatings] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [ratingBusy, setRatingBusy] = useState(false);
  const [reviewText, setReviewText] = useState("");
  const [reviewBusy, setReviewBusy] = useState(false);
  const [editingReview, setEditingReview] = useState(false);
  const [editContent, setEditContent] = useState("");
  const [listModalOpen, setListModalOpen] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [movieRes, ratingsRes, reviewsRes] = await Promise.all([
        moviesApi.getById(id),
        ratingsApi.getForMovie(id),
        reviewsApi.getForMovie(id),
      ]);
      setMovie(movieRes.movie);
      setRatings(ratingsRes.ratings || []);
      setReviews(reviewsRes.reviews || []);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    setLoading(true);
    loadData();
  }, [loadData]);

  const myRating = useMemo(() => {
    if (!user) return null;
    return ratings.find((r) => (r.user?._id || r.user) === user.id) || null;
  }, [ratings, user]);

  const myReview = useMemo(() => {
    if (!user) return null;
    return reviews.find((rev) => (rev.user?._id || rev.user) === user.id) || null;
  }, [reviews, user]);

  const handleRate = async (score) => {
    if (!isAuthenticated) {
      toast.info("Sign in to rate movies.");
      return;
    }
    setRatingBusy(true);
    try {
      if (myRating) {
        await ratingsApi.update(id, { value: score });
        toast.success(`Updated rating to ${score}/10.`);
      } else {
        await ratingsApi.create({ movieId: id, value: score });
        toast.success(`Rated ${score}/10.`);
      }
      await loadData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setRatingBusy(false);
    }
  };

  const handleDeleteRating = async () => {
    setRatingBusy(true);
    try {
      await ratingsApi.remove(id);
      toast.success("Rating removed.");
      await loadData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setRatingBusy(false);
    }
  };

  const handleCreateReview = async (e) => {
    e.preventDefault();
    if (reviewText.trim().length < 5) {
      toast.error("Review must be at least 5 characters.");
      return;
    }
    setReviewBusy(true);
    try {
      await reviewsApi.create({ movieId: id, content: reviewText.trim() });
      setReviewText("");
      toast.success("Review published.");
      await loadData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setReviewBusy(false);
    }
  };

  const handleUpdateReview = async (e) => {
    e.preventDefault();
    if (editContent.trim().length < 5) {
      toast.error("Review must be at least 5 characters.");
      return;
    }
    setReviewBusy(true);
    try {
      await reviewsApi.update(myReview._id, { content: editContent.trim() });
      setEditingReview(false);
      toast.success("Review updated.");
      await loadData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setReviewBusy(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    setReviewBusy(true);
    try {
      await reviewsApi.remove(reviewId);
      setEditingReview(false);
      toast.success("Review deleted.");
      await loadData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setReviewBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="h-96 animate-pulse rounded-3xl bg-white/[0.04]" />
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="font-display text-4xl text-white">Movie Unavailable</h1>
        <p className="mt-2 text-sm text-zinc-400">{error || "Not found."}</p>
        <Link
          to="/discover"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2 text-sm font-semibold text-zinc-950"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Discover
        </Link>
      </div>
    );
  }

  const inWatchlist = watchlistIds.has(movie._id);
  const isWatched = watchedIds.has(movie._id);

  return (
    <div className="pb-16">
      {/* Backdrop Header */}
      <section className="relative overflow-hidden border-b border-white/[0.07] bg-[#0b0d14]">
        {movie.poster ? (
          <div
            className="pointer-events-none absolute inset-0 scale-110 bg-cover bg-center opacity-20 blur-3xl"
            style={{ backgroundImage: `url(${movie.poster})` }}
          />
        ) : null}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090a0f] via-[#090a0f]/85 to-[#090a0f]/65" />

        <div className="relative mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
          <Link
            to="/discover"
            className="mb-6 inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-amber-300"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Discover
          </Link>

          <div className="grid gap-8 md:grid-cols-[260px_1fr] lg:grid-cols-[290px_1fr]">
            {/* Poster */}
            <div className="mx-auto aspect-[2/3] w-56 overflow-hidden rounded-2xl border border-white/15 shadow-2xl md:w-full">
              <PosterImage
                src={movie.poster}
                title={movie.title}
                director={movie.director}
                releaseYear={movie.releaseYear}
              />
            </div>

            {/* Film Metadata & Actions */}
            <div className="flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  {movie.genres?.map((g) => (
                    <Link
                      key={g._id}
                      to={`/discover?genre=${encodeURIComponent(g.name)}`}
                      className="rounded-lg border border-white/10 bg-white/[0.05] px-2.5 py-1 text-xs font-medium capitalize text-zinc-200 hover:border-amber-400/40 hover:text-amber-200"
                    >
                      {g.name}
                    </Link>
                  ))}
                </div>

                <h1 className="font-display text-4xl leading-tight text-white sm:text-5xl lg:text-6xl">
                  {movie.title}
                </h1>

                <div className="flex flex-wrap items-center gap-4 text-sm text-zinc-300">
                  <span className="font-mono text-amber-300">
                    {movie.releaseYear}
                  </span>
                  <span className="text-zinc-600">•</span>
                  <span>
                    Directed by{" "}
                    <strong className="font-medium text-white">
                      {movie.director}
                    </strong>
                  </span>
                </div>

                {/* Rating KPI */}
                <div className="inline-flex items-center gap-4 rounded-2xl border border-white/10 bg-black/40 px-4 py-3 backdrop-blur-md">
                  <div className="flex items-center gap-2">
                    <Star className="h-6 w-6 fill-amber-400 text-amber-400" />
                    <span className="font-mono text-2xl font-bold text-white">
                      {movie.averageRating != null
                        ? movie.averageRating.toFixed(1)
                        : "—"}
                    </span>
                    <span className="text-xs text-zinc-400">/ 10</span>
                  </div>
                  <div className="h-6 w-px bg-white/10" />
                  <span className="text-xs text-zinc-400">
                    {movie.ratingCount || 0}{" "}
                    {movie.ratingCount === 1 ? "rating" : "ratings"}
                  </span>
                </div>

                <p className="max-w-3xl text-base leading-relaxed text-zinc-300">
                  {movie.description}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3">
                {isAuthenticated ? (
                  <>
                    <button
                      type="button"
                      onClick={() => toggleWatchlist(movie._id)}
                      className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition ${
                        inWatchlist
                          ? "border-amber-400/50 bg-amber-400/15 text-amber-200"
                          : "border-white/15 bg-white/[0.04] text-zinc-200 hover:bg-white/[0.08]"
                      }`}
                    >
                      <Bookmark
                        className={`h-4 w-4 ${inWatchlist ? "fill-amber-300" : ""}`}
                      />
                      {inWatchlist ? "In Watchlist" : "Add to Watchlist"}
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleWatched(movie._id)}
                      className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition ${
                        isWatched
                          ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-200"
                          : "border-white/15 bg-white/[0.04] text-zinc-200 hover:bg-white/[0.08]"
                      }`}
                    >
                      {isWatched ? (
                        <Check className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                      {isWatched ? "Watched" : "Mark Watched"}
                    </button>

                    <button
                      type="button"
                      onClick={() => setListModalOpen(true)}
                      className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-zinc-200 transition hover:bg-white/[0.08]"
                    >
                      <ListPlus className="h-4 w-4" />
                      Save to List
                    </button>
                  </>
                ) : (
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-amber-300"
                  >
                    Sign in to rate, review & save
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Body: Rating + Reviews */}
      <div className="mx-auto mt-10 grid max-w-6xl gap-8 px-4 sm:px-6 lg:grid-cols-[1fr_340px]">
        {/* Reviews Column */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-3xl text-white">
              <MessageSquare className="h-6 w-6 text-amber-400" />
              Reviews ({reviews.length})
            </h2>
          </div>

          {/* Write Review Box (if authenticated and not yet reviewed) */}
          {isAuthenticated && !myReview && (
            <form
              onSubmit={handleCreateReview}
              className="space-y-3 rounded-2xl border border-white/[0.08] bg-[#11131c] p-5"
            >
              <label className="block text-sm font-medium text-zinc-200">
                Write your review
              </label>
              <textarea
                rows={4}
                minLength={5}
                maxLength={2000}
                required
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="Share your thoughts on the direction, performances, cinematography..."
                className="w-full rounded-xl border border-white/10 bg-[#090a0f] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-amber-400/50 focus:outline-none"
              />
              <div className="flex items-center justify-between">
                <span className="text-xs text-zinc-500">
                  {reviewText.trim().length} / 2000 characters (min 5)
                </span>
                <button
                  type="submit"
                  disabled={reviewBusy}
                  className="rounded-xl bg-amber-400 px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-amber-300 disabled:opacity-50"
                >
                  {reviewBusy ? "Publishing..." : "Publish Review"}
                </button>
              </div>
            </form>
          )}

          {/* Review List */}
          {reviews.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/10 bg-[#10121a] p-10 text-center text-sm text-zinc-400">
              No reviews yet. Be the first to share your perspective!
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map((rev) => {
                const isMine = user && (rev.user?._id || rev.user) === user.id;
                const username = rev.user?.username || "user";

                return (
                  <article
                    key={rev._id}
                    className={`rounded-2xl border p-5 ${
                      isMine
                        ? "border-amber-400/30 bg-[#141620]"
                        : "border-white/[0.07] bg-[#11131c]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <Link
                        to={`/u/${username}`}
                        className="flex items-center gap-2.5 hover:opacity-90"
                      >
                        {rev.user?.profilePicture ? (
                          <img
                            src={rev.user.profilePicture}
                            alt={username}
                            className="h-8 w-8 rounded-full object-cover"
                          />
                        ) : (
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-400/20 text-xs font-semibold uppercase text-amber-300">
                            {username.slice(0, 2)}
                          </div>
                        )}
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-white">
                              @{username}
                            </span>
                            {isMine && (
                              <span className="rounded bg-amber-400/15 px-1.5 py-0.5 text-[10px] font-medium text-amber-300">
                                You
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-zinc-500">
                            {new Date(rev.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </Link>

                      {isMine && !editingReview && (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditContent(rev.content);
                              setEditingReview(true);
                            }}
                            className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
                            title="Edit review"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            disabled={reviewBusy}
                            onClick={() => handleDeleteReview(rev._id)}
                            className="rounded-lg p-1.5 text-zinc-400 hover:bg-rose-500/15 hover:text-rose-300"
                            title="Delete review"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                    </div>

                    {isMine && editingReview ? (
                      <form onSubmit={handleUpdateReview} className="mt-4 space-y-3">
                        <textarea
                          rows={4}
                          minLength={5}
                          maxLength={2000}
                          required
                          value={editContent}
                          onChange={(e) => setEditContent(e.target.value)}
                          className="w-full rounded-xl border border-white/15 bg-[#090a0f] px-3.5 py-2.5 text-sm text-white focus:border-amber-400/50 focus:outline-none"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingReview(false)}
                            className="rounded-xl border border-white/10 px-3 py-1.5 text-xs text-zinc-300 hover:bg-white/[0.05]"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            disabled={reviewBusy}
                            className="rounded-xl bg-amber-400 px-3.5 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-amber-300"
                          >
                            {reviewBusy ? "Saving..." : "Save Changes"}
                          </button>
                        </div>
                      </form>
                    ) : (
                      <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-zinc-200">
                        {rev.content}
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Sidebar: Your Rating & Community Ratings */}
        <aside className="space-y-6">
          <div className="rounded-2xl border border-white/[0.08] bg-[#11131c] p-5">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-300">
              Your Rating
            </h3>
            <div className="mt-4">
              {isAuthenticated ? (
                <StarRatingInput
                  value={myRating?.value ?? null}
                  onChange={handleRate}
                  onDelete={myRating ? handleDeleteRating : undefined}
                  disabled={ratingBusy}
                />
              ) : (
                <p className="text-sm text-zinc-400">
                  <Link to="/login" className="text-amber-400 hover:underline">
                    Sign in
                  </Link>{" "}
                  to rate this film and improve your recommendations.
                </p>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-[#11131c] p-5">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-300">
              Community Ratings ({ratings.length})
            </h3>
            {ratings.length === 0 ? (
              <p className="mt-3 text-xs text-zinc-500">
                No ratings submitted yet.
              </p>
            ) : (
              <div className="mt-3 space-y-2.5">
                {ratings.slice(0, 10).map((r) => {
                  const username = r.user?.username || "member";
                  return (
                    <div
                      key={r._id}
                      className="flex items-center justify-between text-sm"
                    >
                      <Link
                        to={`/u/${username}`}
                        className="truncate text-zinc-300 hover:text-amber-300"
                      >
                        @{username}
                      </Link>
                      <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-amber-300">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                        {r.value}/10
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </aside>
      </div>

      {listModalOpen && (
        <AddToListModal
          movie={movie}
          onClose={() => setListModalOpen(false)}
        />
      )}
    </div>
  );
}
