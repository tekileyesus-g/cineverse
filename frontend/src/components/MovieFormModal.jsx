import { useState } from "react";
import { X } from "lucide-react";
import PosterImage from "./PosterImage";

export default function MovieFormModal({
  initialMovie = null,
  genres = [],
  onSubmit,
  onClose,
  submitting = false,
}) {
  const [title, setTitle] = useState(initialMovie?.title || "");
  const [director, setDirector] = useState(initialMovie?.director || "");
  const [releaseYear, setReleaseYear] = useState(
    initialMovie?.releaseYear || new Date().getFullYear(),
  );
  const [poster, setPoster] = useState(initialMovie?.poster || "");
  const [description, setDescription] = useState(
    initialMovie?.description || "",
  );
  const [selectedGenres, setSelectedGenres] = useState(() =>
    (initialMovie?.genres || []).map((g) => (typeof g === "string" ? g : g._id)),
  );

  const toggleGenre = (genreId) => {
    setSelectedGenres((prev) =>
      prev.includes(genreId)
        ? prev.filter((id) => id !== genreId)
        : [...prev, genreId],
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      title: title.trim(),
      director: director.trim(),
      releaseYear: Number(releaseYear),
      poster: poster.trim(),
      description: description.trim(),
      genres: selectedGenres,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/10 bg-[#12141d] shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/[0.08] bg-[#12141d]/95 px-6 py-4 backdrop-blur-md">
          <h2 className="font-display text-2xl text-white">
            {initialMovie ? "Edit Movie" : "Add New Movie"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          <div className="grid gap-6 sm:grid-cols-[150px_1fr]">
            <div className="mx-auto aspect-[2/3] w-36 overflow-hidden rounded-xl border border-white/10 sm:w-full">
              <PosterImage
                src={poster}
                title={title}
                director={director}
                releaseYear={releaseYear}
              />
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                  Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Blade Runner 2049"
                  className="w-full rounded-xl border border-white/10 bg-[#0b0d14] px-3.5 py-2 text-sm text-white focus:border-amber-400/50 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                    Director *
                  </label>
                  <input
                    type="text"
                    required
                    value={director}
                    onChange={(e) => setDirector(e.target.value)}
                    placeholder="Denis Villeneuve"
                    className="w-full rounded-xl border border-white/10 bg-[#0b0d14] px-3.5 py-2 text-sm text-white focus:border-amber-400/50 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                    Release Year *
                  </label>
                  <input
                    type="number"
                    required
                    min={1888}
                    max={2100}
                    value={releaseYear}
                    onChange={(e) => setReleaseYear(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#0b0d14] px-3.5 py-2 text-sm font-mono text-white focus:border-amber-400/50 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                  Poster Image URL
                </label>
                <input
                  type="url"
                  value={poster}
                  onChange={(e) => setPoster(e.target.value)}
                  placeholder="https://..."
                  className="w-full rounded-xl border border-white/10 bg-[#0b0d14] px-3.5 py-2 text-sm text-white focus:border-amber-400/50 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-300">
              Synopsis *
            </label>
            <textarea
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Write a compelling synopsis..."
              className="w-full rounded-xl border border-white/10 bg-[#0b0d14] px-3.5 py-2.5 text-sm text-white focus:border-amber-400/50 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium text-zinc-300">
              Genres
            </label>
            {genres.length === 0 ? (
              <p className="text-xs text-zinc-500">
                No genres available. Create genres in the Genres tab first.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {genres.map((g) => {
                  const active = selectedGenres.includes(g._id);
                  return (
                    <button
                      key={g._id}
                      type="button"
                      onClick={() => toggleGenre(g._id)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-medium capitalize transition ${
                        active
                          ? "border-amber-400 bg-amber-400/20 text-amber-200"
                          : "border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/20 hover:text-zinc-200"
                      }`}
                    >
                      {g.name}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 border-t border-white/[0.08] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-white/10 px-4 py-2 text-sm font-medium text-zinc-300 hover:bg-white/[0.05]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-amber-400 px-5 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-amber-300 disabled:opacity-50"
            >
              {submitting
                ? "Saving..."
                : initialMovie
                  ? "Save Changes"
                  : "Create Movie"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
