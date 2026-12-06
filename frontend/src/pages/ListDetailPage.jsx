import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Edit3,
  Globe,
  Lock,
  Share2,
  Trash2,
  X,
} from "lucide-react";
import { listsApi } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useLibrary } from "../context/LibraryContext";
import { useToast } from "../context/ToastContext";
import PosterImage from "../components/PosterImage";

export default function ListDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { refreshLibrary } = useLibrary();
  const toast = useToast();

  const [list, setList] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isPublic, setIsPublic] = useState(false);

  const loadList = useCallback(async () => {
    try {
      const res = await listsApi.getById(id);
      setList(res.list);
      setName(res.list.name);
      setDescription(res.list.description || "");
      setIsPublic(Boolean(res.list.isPublic));
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    setLoading(true);
    loadList();
  }, [loadList]);

  const isOwner = Boolean(
    user && list && (list.user?._id || list.user) === user.id,
  );

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await listsApi.update(id, {
        name: name.trim(),
        description: description.trim(),
        isPublic,
      });
      toast.success("List updated.");
      setEditing(false);
      await loadList();
      await refreshLibrary();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleRemoveMovie = async (movieId) => {
    try {
      await listsApi.removeMovie(id, movieId);
      toast.success("Film removed from list.");
      await loadList();
      await refreshLibrary();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDeleteList = async () => {
    if (!window.confirm(`Delete "${list.name}"?`)) return;
    try {
      await listsApi.remove(id);
      toast.success("List deleted.");
      await refreshLibrary();
      navigate("/lists");
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("List link copied to clipboard.");
    } catch {
      toast.info("Copy the URL from your browser address bar.");
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="h-64 animate-pulse rounded-2xl bg-white/[0.04]" />
      </div>
    );
  }

  if (error || !list) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="font-display text-4xl text-white">List Not Found</h1>
        <p className="mt-2 text-sm text-zinc-400">{error}</p>
        <Link
          to="/lists"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2 text-sm font-semibold text-zinc-950"
        >
          Back to Lists
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
      <Link
        to="/lists"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-amber-300"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Custom Lists
      </Link>

      <div className="rounded-3xl border border-white/[0.08] bg-[#11131c] p-6 sm:p-8">
        {editing ? (
          <form onSubmit={handleSave} className="space-y-4">
            <input
              type="text"
              required
              maxLength={60}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-[#090a0f] px-4 py-2.5 text-lg font-semibold text-white focus:border-amber-400/50 focus:outline-none"
            />
            <textarea
              rows={3}
              maxLength={300}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="List description..."
              className="w-full rounded-xl border border-white/15 bg-[#090a0f] px-4 py-2.5 text-sm text-white focus:border-amber-400/50 focus:outline-none"
            />
            <label className="flex cursor-pointer items-center gap-2 text-sm text-zinc-300">
              <input
                type="checkbox"
                checked={isPublic}
                onChange={(e) => setIsPublic(e.target.checked)}
                className="accent-amber-400"
              />
              Publicly viewable
            </label>
            <div className="flex gap-2">
              <button
                type="submit"
                className="rounded-xl bg-amber-400 px-4 py-2 text-sm font-semibold text-zinc-950"
              >
                Save Changes
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="rounded-xl border border-white/10 px-4 py-2 text-sm text-zinc-300"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div className="space-y-2">
              <div className="flex items-center gap-2.5">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    list.isPublic
                      ? "bg-emerald-500/15 text-emerald-300"
                      : "bg-white/[0.06] text-zinc-400"
                  }`}
                >
                  {list.isPublic ? (
                    <Globe className="h-3 w-3" />
                  ) : (
                    <Lock className="h-3 w-3" />
                  )}
                  {list.isPublic ? "Public List" : "Private List"}
                </span>
                <span className="text-xs text-zinc-400">
                  {list.movies?.length || 0} films
                </span>
              </div>
              <h1 className="font-display text-4xl text-white sm:text-5xl">
                {list.name}
              </h1>
              {list.description ? (
                <p className="max-w-2xl text-sm text-zinc-300">
                  {list.description}
                </p>
              ) : null}
            </div>

            <div className="flex flex-wrap gap-2">
              {list.isPublic && (
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-zinc-200 hover:bg-white/[0.08]"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  Share
                </button>
              )}
              {isOwner && (
                <>
                  <button
                    type="button"
                    onClick={() => setEditing(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-zinc-200 hover:bg-white/[0.08]"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={handleDeleteList}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Movies in list */}
      {!list.movies || list.movies.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/15 bg-[#10121a] p-12 text-center">
          <p className="text-sm text-zinc-400">
            This list has no films yet. Open any movie page and click{" "}
            <strong className="text-zinc-200">Save to List</strong>.
          </p>
          <Link
            to="/discover"
            className="mt-4 inline-block rounded-xl bg-amber-400 px-4 py-2 text-sm font-semibold text-zinc-950"
          >
            Discover Films
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {list.movies.map((movie) => (
            <div
              key={movie._id}
              className="group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#11131c] p-3"
            >
              {isOwner && (
                <button
                  type="button"
                  onClick={() => handleRemoveMovie(movie._id)}
                  title="Remove from list"
                  className="absolute top-4 right-4 z-10 flex h-7 w-7 items-center justify-center rounded-lg bg-black/75 text-zinc-300 opacity-0 transition hover:bg-rose-500 hover:text-white group-hover:opacity-100"
                >
                  <X className="h-4 w-4" />
                </button>
              )}

              <Link to={`/movies/${movie._id}`} className="block">
                <div className="aspect-[2/3] overflow-hidden rounded-xl bg-[#090a0f]">
                  <PosterImage
                    src={movie.poster}
                    title={movie.title}
                    releaseYear={movie.releaseYear}
                  />
                </div>
                <h3 className="mt-2.5 font-semibold text-white group-hover:text-amber-300 line-clamp-1">
                  {movie.title}
                </h3>
                <p className="text-xs text-zinc-400">
                  {movie.releaseYear}
                  {movie.averageRating != null
                    ? ` • ★ ${movie.averageRating.toFixed(1)}`
                    : ""}
                </p>
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
