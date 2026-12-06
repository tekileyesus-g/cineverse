import { Star, Trash2 } from "lucide-react";

export default function StarRatingInput({
  value,
  onChange,
  onDelete,
  disabled = false,
}) {
  const scores = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-1.5">
        {scores.map((score) => {
          const active = value !== null && value !== undefined && score <= value;
          const exact = value === score;
          return (
            <button
              key={score}
              type="button"
              disabled={disabled}
              onClick={() => onChange(score)}
              className={`flex h-9 w-9 items-center justify-center rounded-lg border text-xs font-mono font-semibold transition-all disabled:opacity-50 ${
                exact
                  ? "border-amber-300 bg-amber-400 text-zinc-950 shadow-md shadow-amber-500/25"
                  : active
                    ? "border-amber-400/40 bg-amber-400/20 text-amber-200 hover:bg-amber-400/30"
                    : "border-white/10 bg-white/[0.03] text-zinc-400 hover:border-amber-400/40 hover:text-amber-200"
              }`}
              title={`Rate ${score}/10`}
            >
              {score}
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between text-xs text-zinc-400">
        <span className="flex items-center gap-1.5">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          {value !== null && value !== undefined ? (
            <>
              Your score:{" "}
              <span className="font-mono font-semibold text-amber-300">
                {value} / 10
              </span>
            </>
          ) : (
            "Click a score (1–10) to rate this film"
          )}
        </span>

        {value !== null && value !== undefined && onDelete ? (
          <button
            type="button"
            disabled={disabled}
            onClick={onDelete}
            className="inline-flex items-center gap-1 text-rose-300/90 hover:text-rose-200 disabled:opacity-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear rating
          </button>
        ) : null}
      </div>
    </div>
  );
}
