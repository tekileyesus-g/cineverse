import { Link } from "react-router-dom";
import { Bookmark, Check, Eye, Star } from "lucide-react";
import PosterImage from "./PosterImage";
import { useLibrary } from "../context/LibraryContext";
import { useAuth } from "../context/AuthContext";

export default function MovieCard({ movie, subtitle }) {
  const { isAuthenticated } = useAuth();
  const { watchlistIds, watchedIds, toggleWatchlist, toggleWatched } =
    useLibrary();

  const inWatchlist = watchlistIds.has(movie._id);
  const isWatched = watchedIds.has(movie._id);

  const handleWatchlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWatchlist(movie._id);
  };

  const handleWatched = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWatched(movie._id);
  };

  return (
    <Link
      to={`/movies/${movie._id}`}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/[0.07] bg-[#11131b] transition-all duration-300 hover:-translate-y-1 hover:border-amber-400/30 hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.8)]"
    >
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-[#0c0e14]">
        <PosterImage
          src={movie.poster}
          title={movie.title}
          director={movie.director}
          releaseYear={movie.releaseYear}
          className="transition-transform duration-500 group-hover:scale-105"
        />

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b0c12] via-transparent to-black/30 opacity-85" />

        {/* Rating badge */}
        <div className="absolute top-2.5 left-2.5 flex items-center gap-1 rounded-lg border border-white/10 bg-black/70 px-2 py-1 text-xs font-mono font-medium backdrop-blur-md">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          <span className="text-zinc-100">
            {movie.averageRating != null ? movie.averageRating.toFixed(1) : "—"}
          </span>
        </div>

        {/* Status / Quick actions */}
        {isAuthenticated ? (
          <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5 opacity-95 transition-opacity sm:opacity-0 sm:group-hover:opacity-100">
            <button
              type="button"
              onClick={handleWatchlist}
              title={inWatchlist ? "Remove from Watchlist" : "Add to Watchlist"}
              className={`flex h-8 w-8 items-center justify-center rounded-lg border backdrop-blur-md transition-colors ${
                inWatchlist
                  ? "border-amber-400/50 bg-amber-400/20 text-amber-300"
                  : "border-white/15 bg-black/65 text-zinc-200 hover:border-amber-400/40 hover:text-amber-300"
              }`}
            >
              <Bookmark
                className={`h-4 w-4 ${inWatchlist ? "fill-amber-300" : ""}`}
              />
            </button>
            <button
              type="button"
              onClick={handleWatched}
              title={isWatched ? "Watched" : "Mark as Watched"}
              className={`flex h-8 w-8 items-center justify-center rounded-lg border backdrop-blur-md transition-colors ${
                isWatched
                  ? "border-emerald-400/50 bg-emerald-500/25 text-emerald-300"
                  : "border-white/15 bg-black/65 text-zinc-200 hover:border-emerald-400/40 hover:text-emerald-300"
              }`}
            >
              {isWatched ? (
                <Check className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        ) : null}

        {/* Subtle bottom year/watched indicator */}
        {(inWatchlist || isWatched) && (
          <div className="absolute right-2.5 bottom-2.5 flex gap-1">
            {isWatched ? (
              <span className="rounded-md bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-medium text-emerald-300 backdrop-blur-sm">
                Watched
              </span>
            ) : inWatchlist ? (
              <span className="rounded-md bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-medium text-amber-200 backdrop-blur-sm">
                Watchlist
              </span>
            ) : null}
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-3.5">
        <div>
          <h3 className="font-semibold text-zinc-100 transition-colors group-hover:text-amber-300 line-clamp-1">
            {movie.title}
          </h3>
          <p className="mt-0.5 text-xs text-zinc-400 line-clamp-1">
            {subtitle ||
              [movie.releaseYear, movie.director].filter(Boolean).join(" • ")}
          </p>
        </div>

        {Array.isArray(movie.genres) &&
        movie.genres.some((g) => typeof g === "object" && g?.name) ? (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {movie.genres
              .filter((g) => typeof g === "object" && g?.name)
              .slice(0, 2)
              .map((g) => (
                <span
                  key={g._id}
                  className="rounded-md border border-white/[0.07] bg-white/[0.03] px-2 py-0.5 text-[11px] capitalize text-zinc-300"
                >
                  {g.name}
                </span>
              ))}
          </div>
        ) : null}
      </div>
    </Link>
  );
}
