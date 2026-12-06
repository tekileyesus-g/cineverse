import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Bookmark,
  Check,
  Film,
  Flame,
  Sparkles,
  Star,
} from "lucide-react";
import { genresApi, moviesApi, recommendationsApi } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useLibrary } from "../context/LibraryContext";
import MovieCard from "../components/MovieCard";
import PosterImage from "../components/PosterImage";

export default function HomePage() {
  const { isAuthenticated } = useAuth();
  const { watchlistIds, toggleWatchlist } = useLibrary();

  const [topRated, setTopRated] = useState([]);
  const [newest, setNewest] = useState([]);
  const [genres, setGenres] = useState([]);
  const [recs, setRecs] = useState([]);
  const [recStrategy, setRecStrategy] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);

    Promise.all([
      moviesApi.discover({ sort: "rating", limit: 8 }),
      moviesApi.discover({ sort: "newest", limit: 8 }),
      genresApi.getAll(),
      isAuthenticated
        ? recommendationsApi.get(4).catch(() => null)
        : Promise.resolve(null),
    ])
      .then(([topRes, newRes, genreRes, recRes]) => {
        if (!active) return;
        setTopRated(topRes.movies || []);
        setNewest(newRes.movies || []);
        setGenres(genreRes.genres || []);
        if (recRes) {
          setRecs(recRes.recommendations || []);
          setRecStrategy(recRes.strategy || "");
        }
      })
      .catch(() => {
        if (!active) return;
        setTopRated([]);
        setNewest([]);
        setGenres([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  const heroMovie = topRated[0] || newest[0] || null;
  const heroInWatchlist = heroMovie ? watchlistIds.has(heroMovie._id) : false;

  return (
    <div className="space-y-16 pb-10">
      {/* Hero Showcase */}
      <section className="relative overflow-hidden border-b border-white/[0.06] bg-[#0b0d14]">
        {heroMovie?.poster ? (
          <div
            className="pointer-events-none absolute inset-0 scale-110 bg-cover bg-center opacity-20 blur-3xl"
            style={{ backgroundImage: `url(${heroMovie.poster})` }}
          />
        ) : null}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#090a0f] via-[#090a0f]/90 to-[#090a0f]/60" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.25fr_0.75fr] lg:py-20">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/25 bg-amber-400/10 px-3.5 py-1 text-xs font-medium text-amber-300">
              <Sparkles className="h-3.5 w-3.5" />
              {heroMovie ? "Featured Spotlight" : "Welcome to CineVerse"}
            </div>

            {heroMovie ? (
              <>
                <h1 className="font-display text-5xl leading-[1.03] tracking-tight text-white sm:text-6xl lg:text-7xl">
                  {heroMovie.title}
                </h1>
                <div className="flex flex-wrap items-center gap-3 text-sm text-zinc-300">
                  <span className="font-mono text-amber-300">
                    {heroMovie.releaseYear}
                  </span>
                  <span className="text-zinc-600">•</span>
                  <span>Directed by {heroMovie.director}</span>
                  {heroMovie.averageRating != null ? (
                    <>
                      <span className="text-zinc-600">•</span>
                      <span className="inline-flex items-center gap-1 font-mono text-amber-300">
                        <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                        {heroMovie.averageRating.toFixed(1)} / 10
                      </span>
                    </>
                  ) : null}
                </div>
                <p className="max-w-2xl text-base leading-relaxed text-zinc-300/90 line-clamp-3">
                  {heroMovie.description}
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    to={`/movies/${heroMovie._id}`}
                    className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-semibold text-zinc-950 shadow-lg shadow-amber-500/20 transition hover:bg-amber-300"
                  >
                    Explore Film
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  {isAuthenticated ? (
                    <button
                      type="button"
                      onClick={() => toggleWatchlist(heroMovie._id)}
                      className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition ${
                        heroInWatchlist
                          ? "border-amber-400/50 bg-amber-400/15 text-amber-200"
                          : "border-white/15 bg-white/[0.04] text-zinc-200 hover:bg-white/[0.08]"
                      }`}
                    >
                      {heroInWatchlist ? (
                        <Check className="h-4 w-4" />
                      ) : (
                        <Bookmark className="h-4 w-4" />
                      )}
                      {heroInWatchlist ? "In Watchlist" : "Add to Watchlist"}
                    </button>
                  ) : (
                    <Link
                      to="/discover"
                      className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-zinc-200 transition hover:bg-white/[0.08]"
                    >
                      Browse All Films
                    </Link>
                  )}
                </div>
              </>
            ) : (
              <>
                <h1 className="font-display text-5xl leading-[1.05] tracking-tight text-white sm:text-6xl">
                  Track every frame.{" "}
                  <span className="text-amber-400">Curate your cinema.</span>
                </h1>
                <p className="max-w-xl text-base leading-relaxed text-zinc-300">
                  Discover acclaimed films, rate on a 10-point scale, write
                  thoughtful reviews, and organize custom collections.
                </p>
                <div className="flex flex-wrap gap-3">
                  <Link
                    to="/discover"
                    className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-amber-300"
                  >
                    Explore Catalog
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  {!isAuthenticated && (
                    <Link
                      to="/register"
                      className="rounded-xl border border-white/15 bg-white/[0.04] px-5 py-2.5 text-sm font-medium text-white hover:bg-white/[0.08]"
                    >
                      Create Account
                    </Link>
                  )}
                </div>
              </>
            )}
          </div>

          {heroMovie ? (
            <Link
              to={`/movies/${heroMovie._id}`}
              className="group mx-auto hidden w-64 overflow-hidden rounded-2xl border border-white/15 shadow-2xl transition-transform duration-300 hover:scale-[1.02] lg:block"
            >
              <div className="aspect-[2/3]">
                <PosterImage
                  src={heroMovie.poster}
                  title={heroMovie.title}
                  director={heroMovie.director}
                  releaseYear={heroMovie.releaseYear}
                />
              </div>
            </Link>
          ) : null}
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-16 px-4 sm:px-6">
        {/* Genre Strip */}
        {genres.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-400">
                Browse by Genre
              </h2>
              <Link
                to="/discover"
                className="text-xs font-medium text-amber-400 hover:text-amber-300"
              >
                Full filter view →
              </Link>
            </div>
            <div className="flex flex-wrap gap-2">
              {genres.map((g) => (
                <Link
                  key={g._id}
                  to={`/discover?genre=${encodeURIComponent(g.name)}`}
                  className="rounded-xl border border-white/10 bg-[#12141d] px-4 py-2 text-sm font-medium capitalize text-zinc-200 transition hover:border-amber-400/40 hover:bg-amber-400/10 hover:text-amber-200"
                >
                  {g.name}
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Personalized Recommendations (Authenticated) */}
        {isAuthenticated && recs.length > 0 && (
          <section className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-amber-400">
                  <Sparkles className="h-3.5 w-3.5" />
                  {recStrategy === "content-based"
                    ? "Tailored to your ratings"
                    : "Acclaimed picks to get started"}
                </div>
                <h2 className="mt-1 font-display text-3xl text-white">
                  Recommended For You
                </h2>
              </div>
              <Link
                to="/recommendations"
                className="inline-flex items-center gap-1 text-sm font-medium text-amber-400 hover:text-amber-300"
              >
                View all picks
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
              {recs.map((movie) => (
                <MovieCard key={movie._id} movie={movie} />
              ))}
            </div>
          </section>
        )}

        {/* Top Rated */}
        <section className="space-y-5">
          <div className="flex items-end justify-between gap-3">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-widest text-amber-400">
                <Flame className="h-3.5 w-3.5" />
                Highest Rated
              </div>
              <h2 className="mt-1 font-display text-3xl text-white">
                Critically Acclaimed
              </h2>
            </div>
            <Link
              to="/discover?sort=rating"
              className="inline-flex items-center gap-1 text-sm font-medium text-amber-400 hover:text-amber-300"
            >
              See all
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <MovieGridSkeleton count={4} />
          ) : topRated.length === 0 ? (
            <EmptyCatalogCard />
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
              {topRated.map((movie) => (
                <MovieCard key={movie._id} movie={movie} />
              ))}
            </div>
          )}
        </section>

        {/* Newest Releases */}
        {newest.length > 0 && (
          <section className="space-y-5">
            <div className="flex items-end justify-between gap-3">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-widest text-zinc-400">
                  <Film className="h-3.5 w-3.5 text-amber-400" />
                  Fresh in Catalog
                </div>
                <h2 className="mt-1 font-display text-3xl text-white">
                  Latest Releases
                </h2>
              </div>
              <Link
                to="/discover?sort=newest"
                className="inline-flex items-center gap-1 text-sm font-medium text-amber-400 hover:text-amber-300"
              >
                Explore catalog
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
              {newest.map((movie) => (
                <MovieCard key={movie._id} movie={movie} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

function MovieGridSkeleton({ count = 4 }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="aspect-[2/3] animate-pulse rounded-2xl border border-white/[0.06] bg-white/[0.04]"
        />
      ))}
    </div>
  );
}

function EmptyCatalogCard() {
  return (
    <div className="rounded-2xl border border-dashed border-white/15 bg-[#10121a] p-10 text-center">
      <Film className="mx-auto h-10 w-10 text-zinc-600" />
      <h3 className="mt-3 text-lg font-medium text-zinc-200">
        No movies in the catalog yet
      </h3>
      <p className="mt-1 text-sm text-zinc-400">
        Sign in as an administrator to add genres and films to CineVerse.
      </p>
    </div>
  );
}
