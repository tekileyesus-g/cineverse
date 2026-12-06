import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Sparkles } from "lucide-react";
import { recommendationsApi } from "../api/client";
import MovieCard from "../components/MovieCard";

export default function RecommendationsPage() {
  const [movies, setMovies] = useState([]);
  const [strategy, setStrategy] = useState("");
  const [limit, setLimit] = useState(12);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    recommendationsApi
      .get(limit)
      .then((res) => {
        if (!active) return;
        setMovies(res.recommendations || []);
        setStrategy(res.strategy || "");
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [limit]);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-amber-400">
            <Sparkles className="h-3.5 w-3.5" />
            {strategy === "content-based"
              ? "Personalized From Your Ratings"
              : "Popular High-Rated Picks"}
          </div>
          <h1 className="mt-1 font-display text-4xl text-white sm:text-5xl">
            For You
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            {strategy === "content-based"
              ? "Films matching your top-rated genres (rated 6.0+ and not yet rated by you)."
              : "Rate a few films on CineVerse to unlock genre-tailored recommendations."}
          </p>
        </div>

        <select
          value={limit}
          onChange={(e) => setLimit(Number(e.target.value))}
          aria-label="Number of recommendations"
          className="w-fit rounded-xl border border-white/10 bg-[#11131c] px-3.5 py-2 text-sm text-zinc-200 focus:border-amber-400/50 focus:outline-none"
        >
          <option value={8}>Show 8 picks</option>
          <option value={12}>Show 12 picks</option>
          <option value={20}>Show 20 picks</option>
          <option value={30}>Show 30 picks</option>
        </select>
      </div>

      {error ? (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 text-center text-sm text-rose-200">
          {error}
        </div>
      ) : loading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="aspect-[2/3] animate-pulse rounded-2xl bg-white/[0.04]"
            />
          ))}
        </div>
      ) : movies.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/15 bg-[#10121a] p-12 text-center">
          <Sparkles className="mx-auto h-9 w-9 text-zinc-600" />
          <h2 className="mt-3 text-lg font-medium text-white">
            No recommendations available right now
          </h2>
          <p className="mt-1 text-sm text-zinc-400">
            Explore the catalog and rate a few films (average rating 6.0+ films
            appear here).
          </p>
          <Link
            to="/discover"
            className="mt-4 inline-block rounded-xl bg-amber-400 px-4 py-2 text-sm font-semibold text-zinc-950"
          >
            Discover Movies
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {movies.map((movie) => (
            <MovieCard key={movie._id} movie={movie} />
          ))}
        </div>
      )}
    </div>
  );
}
