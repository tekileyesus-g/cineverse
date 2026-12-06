import { useState } from "react";
import { Film } from "lucide-react";

export default function PosterImage({
  src,
  title,
  director,
  releaseYear,
  className = "",
}) {
  const [failed, setFailed] = useState(false);

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={title ? `${title} poster` : "Movie poster"}
        loading="lazy"
        onError={() => setFailed(true)}
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }

  return (
    <div
      className={`relative flex h-full w-full flex-col justify-end overflow-hidden bg-gradient-to-br from-[#191c28] via-[#10121a] to-[#08090d] p-4 pt-12 text-zinc-200 ${className}`}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(245,158,11,0.14),transparent_55%)]" />

      <div className="relative my-auto py-3">
        <p className="font-display text-2xl leading-tight tracking-tight text-zinc-100 line-clamp-3">
          {title || "Untitled Film"}
        </p>
        {director ? (
          <p className="mt-2 text-xs text-zinc-400 line-clamp-1">
            Dir. {director}
          </p>
        ) : null}
      </div>

      <div className="relative space-y-2">
        <div className="flex items-center justify-between text-[11px] font-mono tracking-widest text-amber-400/80 uppercase">
          <span className="flex items-center gap-1.5">
            <Film className="h-3.5 w-3.5" />
            CineVerse
          </span>
          {releaseYear ? <span>{releaseYear}</span> : null}
        </div>
        <div className="h-px w-full bg-gradient-to-r from-amber-500/40 via-white/10 to-transparent" />
      </div>
    </div>
  );
}
