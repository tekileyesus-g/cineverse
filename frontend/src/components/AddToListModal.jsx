import { useState } from "react";
import { Check, Plus, X, Lock, Globe } from "lucide-react";
import { listsApi } from "../api/client";
import { useLibrary } from "../context/LibraryContext";
import { useToast } from "../context/ToastContext";

export default function AddToListModal({ movie, onClose }) {
  const { lists, refreshLibrary } = useLibrary();
  const toast = useToast();

  const [busyId, setBusyId] = useState(null);
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState("");
  const [newPublic, setNewPublic] = useState(false);

  const toggleMovieInList = async (list) => {
    const hasMovie = list.movies?.some(
      (m) => (typeof m === "string" ? m : m._id) === movie._id,
    );
    setBusyId(list._id);
    try {
      if (hasMovie) {
        await listsApi.removeMovie(list._id, movie._id);
        toast.success(`Removed from "${list.name}".`);
      } else {
        await listsApi.addMovie(list._id, movie._id);
        toast.success(`Added to "${list.name}".`);
      }
      await refreshLibrary();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleCreateList = async (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setCreating(true);
    try {
      const res = await listsApi.create({
        name: newName.trim(),
        isPublic: newPublic,
      });
      await listsApi.addMovie(res.list._id, movie._id);
      toast.success(`Created "${res.list.name}" and added film.`);
      setNewName("");
      await refreshLibrary();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-white/10 bg-[#12141d] shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
          <div>
            <h2 className="font-semibold text-white">Save to Custom List</h2>
            <p className="text-xs text-zinc-400 line-clamp-1">{movie.title}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-64 space-y-2 overflow-y-auto p-5">
          {lists.length === 0 ? (
            <p className="py-4 text-center text-sm text-zinc-400">
              You don&apos;t have any custom lists yet. Create one below!
            </p>
          ) : (
            lists.map((list) => {
              const hasMovie = list.movies?.some(
                (m) => (typeof m === "string" ? m : m._id) === movie._id,
              );
              return (
                <button
                  key={list._id}
                  type="button"
                  disabled={busyId === list._id}
                  onClick={() => toggleMovieInList(list)}
                  className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition ${
                    hasMovie
                      ? "border-amber-400/40 bg-amber-400/10 text-amber-100"
                      : "border-white/[0.07] bg-white/[0.02] text-zinc-200 hover:border-white/15 hover:bg-white/[0.05]"
                  }`}
                >
                  <div className="min-w-0 pr-3">
                    <div className="flex items-center gap-2">
                      <span className="truncate font-medium">{list.name}</span>
                      {list.isPublic ? (
                        <Globe className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
                      ) : (
                        <Lock className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
                      )}
                    </div>
                    <span className="text-xs text-zinc-400">
                      {list.movies?.length || 0} films
                    </span>
                  </div>

                  <div
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border ${
                      hasMovie
                        ? "border-amber-400 bg-amber-400 text-zinc-950"
                        : "border-white/15 text-zinc-400"
                    }`}
                  >
                    {hasMovie ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      <Plus className="h-3.5 w-3.5" />
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>

        <form
          onSubmit={handleCreateList}
          className="border-t border-white/[0.08] bg-white/[0.02] p-5"
        >
          <p className="mb-2 text-xs font-medium uppercase tracking-wider text-zinc-400">
            Create New List
          </p>
          <div className="flex gap-2">
            <input
              type="text"
              maxLength={60}
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g. Neo-Noir Essentials"
              className="flex-1 rounded-xl border border-white/10 bg-[#0b0d14] px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-amber-400/50 focus:outline-none"
            />
            <button
              type="submit"
              disabled={creating || !newName.trim()}
              className="rounded-xl bg-amber-400 px-4 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-amber-300 disabled:opacity-50"
            >
              {creating ? "..." : "Create"}
            </button>
          </div>
          <label className="mt-2.5 flex cursor-pointer items-center gap-2 text-xs text-zinc-400">
            <input
              type="checkbox"
              checked={newPublic}
              onChange={(e) => setNewPublic(e.target.checked)}
              className="rounded border-white/20 bg-transparent accent-amber-400"
            />
            Make this list public (shareable by link)
          </label>
        </form>
      </div>
    </div>
  );
}
