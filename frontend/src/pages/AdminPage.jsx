import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Edit3,
  Film,
  Plus,
  Search,
  ShieldCheck,
  Tag,
  Trash2,
} from "lucide-react";
import { genresApi, moviesApi } from "../api/client";
import { useToast } from "../context/ToastContext";
import MovieFormModal from "../components/MovieFormModal";
import PosterImage from "../components/PosterImage";

export default function AdminPage() {
  const toast = useToast();

  const [tab, setTab] = useState("movies");
  const [movies, setMovies] = useState([]);
  const [genres, setGenres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterText, setFilterText] = useState("");

  // Movie modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMovie, setEditingMovie] = useState(null);
  const [savingMovie, setSavingMovie] = useState(false);

  // Genre form
  const [newGenre, setNewGenre] = useState("");
  const [editingGenreId, setEditingGenreId] = useState(null);
  const [editingGenreName, setEditingGenreName] = useState("");
  const [genreBusy, setGenreBusy] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [mRes, gRes] = await Promise.all([
        moviesApi.getAll(),
        genresApi.getAll(),
      ]);
      setMovies(mRes.movies || []);
      setGenres(gRes.genres || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleSaveMovie = async (payload) => {
    setSavingMovie(true);
    try {
      if (editingMovie) {
        await moviesApi.update(editingMovie._id, payload);
        toast.success("Movie updated.");
      } else {
        await moviesApi.create(payload);
        toast.success("Movie created.");
      }
      setModalOpen(false);
      setEditingMovie(null);
      await loadAll();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingMovie(false);
    }
  };

  const handleDeleteMovie = async (movie) => {
    if (
      !window.confirm(
        `Delete "${movie.title}"? This also removes its ratings, reviews, and watchlist entries.`,
      )
    ) {
      return;
    }
    try {
      await moviesApi.remove(movie._id);
      toast.success("Movie deleted.");
      await loadAll();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleCreateGenre = async (e) => {
    e.preventDefault();
    if (!newGenre.trim()) return;
    setGenreBusy(true);
    try {
      await genresApi.create({ name: newGenre.trim() });
      toast.success("Genre created.");
      setNewGenre("");
      await loadAll();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setGenreBusy(false);
    }
  };

  const handleUpdateGenre = async (id) => {
    if (!editingGenreName.trim()) return;
    setGenreBusy(true);
    try {
      await genresApi.update(id, { name: editingGenreName.trim() });
      toast.success("Genre updated.");
      setEditingGenreId(null);
      await loadAll();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setGenreBusy(false);
    }
  };

  const handleDeleteGenre = async (genre) => {
    if (!window.confirm(`Delete genre "${genre.name}"?`)) return;
    setGenreBusy(true);
    try {
      await genresApi.remove(genre._id);
      toast.success("Genre deleted.");
      await loadAll();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setGenreBusy(false);
    }
  };

  const filteredMovies = movies.filter((m) => {
    const q = filterText.trim().toLowerCase();
    if (!q) return true;
    return (
      m.title?.toLowerCase().includes(q) ||
      m.director?.toLowerCase().includes(q) ||
      String(m.releaseYear).includes(q)
    );
  });

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-amber-400">
            <ShieldCheck className="h-3.5 w-3.5" />
            Catalog Administration
          </div>
          <h1 className="mt-1 font-display text-4xl text-white sm:text-5xl">
            Admin Dashboard
          </h1>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingMovie(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-amber-300"
        >
          <Plus className="h-4 w-4" />
          Add Movie
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-white/[0.08] pb-3">
        <button
          type="button"
          onClick={() => setTab("movies")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${
            tab === "movies"
              ? "bg-amber-400 text-zinc-950"
              : "bg-white/[0.04] text-zinc-300 hover:bg-white/[0.08]"
          }`}
        >
          <Film className="h-4 w-4" />
          Movies ({movies.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("genres")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${
            tab === "genres"
              ? "bg-amber-400 text-zinc-950"
              : "bg-white/[0.04] text-zinc-300 hover:bg-white/[0.08]"
          }`}
        >
          <Tag className="h-4 w-4" />
          Genres ({genres.length})
        </button>
      </div>

      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-white/[0.04]" />
      ) : tab === "movies" ? (
        <div className="space-y-4">
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Filter catalog by title, director, year..."
              className="w-full rounded-xl border border-white/10 bg-[#11131c] py-2.5 pr-4 pl-10 text-sm text-white placeholder:text-zinc-500 focus:border-amber-400/50 focus:outline-none"
            />
          </div>

          {filteredMovies.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/15 bg-[#10121a] p-12 text-center text-sm text-zinc-400">
              No movies match your filter.
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#11131c]">
              <div className="divide-y divide-white/[0.06]">
                {filteredMovies.map((movie) => (
                  <div
                    key={movie._id}
                    className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-center gap-4">
                      <div className="aspect-[2/3] w-12 shrink-0 overflow-hidden rounded-lg border border-white/10">
                        <PosterImage
                          src={movie.poster}
                          title={movie.title}
                          releaseYear={movie.releaseYear}
                        />
                      </div>
                      <div>
                        <Link
                          to={`/movies/${movie._id}`}
                          className="font-semibold text-white hover:text-amber-300"
                        >
                          {movie.title}
                        </Link>
                        <p className="text-xs text-zinc-400">
                          {movie.releaseYear} • Dir. {movie.director} •{" "}
                          {movie.averageRating != null
                            ? `★ ${movie.averageRating.toFixed(1)} (${movie.ratingCount})`
                            : "No ratings"}
                        </p>
                        {movie.genres?.length > 0 && (
                          <div className="mt-1 flex flex-wrap gap-1">
                            {movie.genres.map((g) => (
                              <span
                                key={g._id || g}
                                className="rounded bg-white/[0.06] px-1.5 py-0.5 text-[10px] capitalize text-zinc-300"
                              >
                                {g.name || g}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingMovie(movie);
                          setModalOpen(true);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-white/[0.08]"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteMovie(movie)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[340px_1fr]">
          <form
            onSubmit={handleCreateGenre}
            className="h-fit space-y-4 rounded-2xl border border-white/[0.08] bg-[#11131c] p-5"
          >
            <h2 className="font-semibold text-white">Create Genre</h2>
            <input
              type="text"
              required
              value={newGenre}
              onChange={(e) => setNewGenre(e.target.value)}
              placeholder="e.g. sci-fi"
              className="w-full rounded-xl border border-white/10 bg-[#090a0f] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-amber-400/50 focus:outline-none"
            />
            <button
              type="submit"
              disabled={genreBusy || !newGenre.trim()}
              className="w-full rounded-xl bg-amber-400 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-amber-300 disabled:opacity-50"
            >
              Add Genre
            </button>
          </form>

          <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#11131c]">
            {genres.length === 0 ? (
              <p className="p-8 text-center text-sm text-zinc-400">
                No genres created yet.
              </p>
            ) : (
              <div className="divide-y divide-white/[0.06]">
                {genres.map((g) => (
                  <div
                    key={g._id}
                    className="flex items-center justify-between gap-3 px-5 py-3.5"
                  >
                    {editingGenreId === g._id ? (
                      <div className="flex flex-1 items-center gap-2">
                        <input
                          type="text"
                          value={editingGenreName}
                          onChange={(e) => setEditingGenreName(e.target.value)}
                          className="flex-1 rounded-lg border border-white/15 bg-[#090a0f] px-3 py-1.5 text-sm text-white focus:border-amber-400/50 focus:outline-none"
                        />
                        <button
                          type="button"
                          disabled={genreBusy}
                          onClick={() => handleUpdateGenre(g._id)}
                          className="rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-semibold text-zinc-950"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingGenreId(null)}
                          className="rounded-lg border border-white/10 px-3 py-1.5 text-xs text-zinc-300"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <>
                        <span className="font-medium capitalize text-white">
                          {g.name}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingGenreId(g._id);
                              setEditingGenreName(g.name);
                            }}
                            className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
                            title="Rename genre"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            disabled={genreBusy}
                            onClick={() => handleDeleteGenre(g)}
                            className="rounded-lg p-1.5 text-zinc-400 hover:bg-rose-500/15 hover:text-rose-300"
                            title="Delete genre"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {modalOpen && (
        <MovieFormModal
          initialMovie={editingMovie}
          genres={genres}
          submitting={savingMovie}
          onSubmit={handleSaveMovie}
          onClose={() => {
            setModalOpen(false);
            setEditingMovie(null);
          }}
        />
      )}
    </div>
  );
}
