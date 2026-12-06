import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  Film,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { genresApi, moviesApi } from "../api/client";
import MovieCard from "../components/MovieCard";

const SORT_OPTIONS = [
  { value: "newest", label: "Newest Release" },
  { value: "oldest", label: "Oldest Release" },
  { value: "rating", label: "Highest Rated" },
  { value: "popularity", label: "Most Popular" },
  { value: "title", label: "Title (A–Z)" },
];

export default function DiscoverPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const searchParam = searchParams.get("search") || "";
  const genreParam = searchParams.get("genre") || "";
  const minYearParam = searchParams.get("minYear") || "";
  const maxYearParam = searchParams.get("maxYear") || "";
  const minRatingParam = searchParams.get("minRating") || "";
  const sortParam = searchParams.get("sort") || "newest";
  const pageParam = Number(searchParams.get("page") || "1");

  const [searchInput, setSearchInput] = useState(searchParam);
  const [genres, setGenres] = useState([]);
  const [result, setResult] = useState({
    movies: [],
    totalMovies: 0,
    totalPages: 0,
    currentPage: 1,
    hasNextPage: false,
    hasPreviousPage: false,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    setSearchInput(searchParam);
  }, [searchParam]);

  useEffect(() => {
    genresApi
      .getAll()
      .then((res) => setGenres(res.genres || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    moviesApi
      .discover({
        search: searchParam || undefined,
        genre: genreParam || undefined,
        minYear: minYearParam || undefined,
        maxYear: maxYearParam || undefined,
        minRating: minRatingParam || undefined,
        sort: sortParam,
        page: pageParam,
        limit: 12,
      })
      .then((res) => {
        if (active) setResult(res);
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
  }, [
    searchParam,
    genreParam,
    minYearParam,
    maxYearParam,
    minRatingParam,
    sortParam,
    pageParam,
  ]);

  const updateParam = (updates, resetPage = true) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value === undefined || value === null || value === "") {
        next.delete(key);
      } else {
        next.set(key, String(value));
      }
    });
    if (resetPage) {
      next.delete("page");
    }
    setSearchParams(next);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateParam({ search: searchInput.trim() });
  };

  const resetAll = () => {
    setSearchInput("");
    setSearchParams({});
  };

  const hasActiveFilters = Boolean(
    searchParam ||
      genreParam ||
      minYearParam ||
      maxYearParam ||
      minRatingParam ||
      sortParam !== "newest",
  );

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-400">
            Film Catalog
          </p>
          <h1 className="mt-1 font-display text-4xl text-white sm:text-5xl">
            Discover Cinema
          </h1>
        </div>
        <p className="text-sm text-zinc-400">
          {loading
            ? "Searching catalog..."
            : `${result.totalMovies ?? result.movies?.length ?? 0} films found`}
        </p>
      </div>

      {/* Filter Bar */}
      <div className="space-y-4 rounded-2xl border border-white/[0.08] bg-[#11131c] p-4 sm:p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <form onSubmit={handleSearchSubmit} className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              maxLength={100}
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by title, director, or synopsis..."
              className="w-full rounded-xl border border-white/10 bg-[#090a0f] py-2.5 pr-24 pl-10 text-sm text-white placeholder:text-zinc-500 focus:border-amber-400/50 focus:outline-none"
            />
            <button
              type="submit"
              className="absolute top-1/2 right-1.5 -translate-y-1/2 rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-amber-300"
            >
              Search
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={sortParam}
              onChange={(e) => updateParam({ sort: e.target.value })}
              aria-label="Sort movies"
              className="rounded-xl border border-white/10 bg-[#090a0f] px-3 py-2.5 text-sm text-zinc-200 focus:border-amber-400/50 focus:outline-none"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  Sort: {opt.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setFiltersOpen((o) => !o)}
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm font-medium transition ${
                filtersOpen || minYearParam || maxYearParam || minRatingParam
                  ? "border-amber-400/40 bg-amber-400/10 text-amber-200"
                  : "border-white/10 bg-[#090a0f] text-zinc-300 hover:border-white/20"
              }`}
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filters
            </button>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetAll}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 px-3 py-2.5 text-sm text-zinc-400 hover:bg-white/[0.05] hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Genre Pills */}
        {genres.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            <button
              type="button"
              onClick={() => updateParam({ genre: "" })}
              className={`rounded-lg px-3 py-1 text-xs font-medium transition ${
                !genreParam
                  ? "bg-amber-400 text-zinc-950"
                  : "border border-white/10 bg-white/[0.03] text-zinc-300 hover:bg-white/[0.07]"
              }`}
            >
              All Genres
            </button>
            {genres.map((g) => {
              const active =
                genreParam.toLowerCase() === g.name.toLowerCase() ||
                genreParam === g._id;
              return (
                <button
                  key={g._id}
                  type="button"
                  onClick={() =>
                    updateParam({ genre: active ? "" : g.name })
                  }
                  className={`rounded-lg px-3 py-1 text-xs font-medium capitalize transition ${
                    active
                      ? "bg-amber-400 text-zinc-950"
                      : "border border-white/10 bg-white/[0.03] text-zinc-300 hover:bg-white/[0.07]"
                  }`}
                >
                  {g.name}
                </button>
              );
            })}
          </div>
        )}

        {/* Advanced Filters */}
        {filtersOpen && (
          <div className="grid gap-4 border-t border-white/[0.07] pt-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-400">
                From Year
              </label>
              <input
                type="number"
                min={1888}
                max={2100}
                value={minYearParam}
                onChange={(e) => updateParam({ minYear: e.target.value })}
                placeholder="e.g. 1990"
                className="w-full rounded-xl border border-white/10 bg-[#090a0f] px-3 py-2 text-sm font-mono text-white focus:border-amber-400/50 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-400">
                To Year
              </label>
              <input
                type="number"
                min={1888}
                max={2100}
                value={maxYearParam}
                onChange={(e) => updateParam({ maxYear: e.target.value })}
                placeholder="e.g. 2026"
                className="w-full rounded-xl border border-white/10 bg-[#090a0f] px-3 py-2 text-sm font-mono text-white focus:border-amber-400/50 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 flex items-center justify-between text-xs font-medium text-zinc-400">
                <span>Minimum Rating</span>
                <span className="font-mono text-amber-300">
                  {minRatingParam ? `${minRatingParam}+` : "Any"}
                </span>
              </label>
              <input
                type="range"
                min={0}
                max={10}
                step={0.5}
                value={minRatingParam || 0}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  updateParam({ minRating: val > 0 ? val : "" });
                }}
                className="mt-2 w-full accent-amber-400"
              />
            </div>
          </div>
        )}
      </div>

      {/* Results */}
      {error ? (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 text-center text-sm text-rose-200">
          {error}
        </div>
      ) : loading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="aspect-[2/3] animate-pulse rounded-2xl border border-white/[0.06] bg-white/[0.04]"
            />
          ))}
        </div>
      ) : result.movies?.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/15 bg-[#10121a] p-14 text-center">
          <Film className="mx-auto h-10 w-10 text-zinc-600" />
          <h2 className="mt-3 text-lg font-medium text-white">
            No matching movies found
          </h2>
          <p className="mt-1 text-sm text-zinc-400">
            Try adjusting your search terms, year range, or genre filter.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetAll}
              className="mt-4 rounded-xl bg-amber-400 px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-amber-300"
            >
              Clear All Filters
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {result.movies.map((movie) => (
              <MovieCard key={movie._id} movie={movie} />
            ))}
          </div>

          {/* Pagination */}
          {result.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-4">
              <button
                type="button"
                disabled={!result.hasPreviousPage}
                onClick={() =>
                  updateParam({ page: result.currentPage - 1 }, false)
                }
                className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-[#12141d] px-3.5 py-2 text-sm text-zinc-200 hover:bg-white/[0.06] disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </button>
              <span className="font-mono text-sm text-zinc-400">
                Page <strong className="text-white">{result.currentPage}</strong>{" "}
                of {result.totalPages}
              </span>
              <button
                type="button"
                disabled={!result.hasNextPage}
                onClick={() =>
                  updateParam({ page: result.currentPage + 1 }, false)
                }
                className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-[#12141d] px-3.5 py-2 text-sm text-zinc-200 hover:bg-white/[0.06] disabled:opacity-40"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
