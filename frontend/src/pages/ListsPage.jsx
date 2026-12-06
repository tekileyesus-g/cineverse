import { useState } from "react";
import { Link } from "react-router-dom";
import { Globe, ListVideo, Lock, Plus, Trash2 } from "lucide-react";
import { listsApi } from "../api/client";
import { useLibrary } from "../context/LibraryContext";
import { useToast } from "../context/ToastContext";
import PosterImage from "../components/PosterImage";

export default function ListsPage() {
  const { lists, refreshLibrary } = useLibrary();
  const toast = useToast();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isPublic, setIsPublic] = useState(false);
  const [creating, setCreating] = useState(false);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setCreating(true);
    try {
      await listsApi.create({
        name: name.trim(),
        description: description.trim(),
        isPublic,
      });
      toast.success("Custom list created.");
      setName("");
      setDescription("");
      setIsPublic(false);
      await refreshLibrary();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id, listName) => {
    if (!window.confirm(`Delete "${listName}"?`)) return;
    try {
      await listsApi.remove(id);
      toast.success("List deleted.");
      await refreshLibrary();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-400">
          Curated Collections
        </p>
        <h1 className="mt-1 font-display text-4xl text-white sm:text-5xl">
          Custom Lists
        </h1>
      </div>

      <div className="grid gap-8 lg:grid-cols-[340px_1fr]">
        {/* Create List Panel */}
        <form
          onSubmit={handleCreate}
          className="h-fit space-y-4 rounded-2xl border border-white/[0.08] bg-[#11131c] p-5"
        >
          <h2 className="flex items-center gap-2 font-semibold text-white">
            <Plus className="h-4 w-4 text-amber-400" />
            Create New List
          </h2>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-300">
              List Name *
            </label>
            <input
              type="text"
              required
              maxLength={60}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Late Night Sci-Fi"
              className="w-full rounded-xl border border-white/10 bg-[#090a0f] px-3.5 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-amber-400/50 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-300">
              Description
            </label>
            <textarea
              rows={3}
              maxLength={300}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What ties these films together?"
              className="w-full rounded-xl border border-white/10 bg-[#090a0f] px-3.5 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-amber-400/50 focus:outline-none"
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-xs text-zinc-300">
            <input
              type="checkbox"
              checked={isPublic}
              onChange={(e) => setIsPublic(e.target.checked)}
              className="rounded border-white/20 accent-amber-400"
            />
            Publicly viewable by link
          </label>

          <button
            type="submit"
            disabled={creating || !name.trim()}
            className="w-full rounded-xl bg-amber-400 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-amber-300 disabled:opacity-50"
          >
            {creating ? "Creating..." : "Create List"}
          </button>
        </form>

        {/* Lists Grid */}
        {lists.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 bg-[#10121a] p-12 text-center">
            <ListVideo className="mx-auto h-9 w-9 text-zinc-600" />
            <h2 className="mt-3 text-lg font-medium text-white">
              No custom lists yet
            </h2>
            <p className="mt-1 text-sm text-zinc-400">
              Create themed lists to organize marathons, favorites, or hidden
              gems.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {lists.map((list) => (
              <div
                key={list._id}
                className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#11131c] p-5 transition hover:border-amber-400/30"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      to={`/lists/${list._id}`}
                      className="font-display text-2xl text-white hover:text-amber-300"
                    >
                      {list.name}
                    </Link>
                    <span
                      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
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
                      {list.isPublic ? "Public" : "Private"}
                    </span>
                  </div>

                  {list.description ? (
                    <p className="mt-1.5 text-sm text-zinc-400 line-clamp-2">
                      {list.description}
                    </p>
                  ) : null}

                  {/* Mini Poster Strip */}
                  <div className="mt-4 flex gap-2">
                    {(list.movies || []).slice(0, 4).map((m) => (
                      <Link
                        key={m._id}
                        to={`/movies/${m._id}`}
                        className="aspect-[2/3] w-14 overflow-hidden rounded-lg border border-white/10"
                      >
                        <PosterImage
                          src={m.poster}
                          title={m.title}
                          releaseYear={m.releaseYear}
                        />
                      </Link>
                    ))}
                    {(!list.movies || list.movies.length === 0) && (
                      <span className="text-xs italic text-zinc-500">
                        No films added yet
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-white/[0.06] pt-3">
                  <Link
                    to={`/lists/${list._id}`}
                    className="text-xs font-medium text-amber-400 hover:text-amber-300"
                  >
                    Open list ({list.movies?.length || 0} films) →
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDelete(list._id, list.name)}
                    className="rounded-lg p-1.5 text-zinc-400 hover:bg-rose-500/15 hover:text-rose-300"
                    title="Delete list"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
