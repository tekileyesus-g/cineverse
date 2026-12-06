import { Clapperboard } from "lucide-react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-white/[0.06] bg-[#07080c]">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-zinc-500 sm:flex-row sm:px-6">
        <div className="flex items-center gap-2 text-zinc-300">
          <Clapperboard className="h-4 w-4 text-amber-400" />
          <span className="font-display text-lg">CineVerse</span>
          <span className="text-zinc-600">•</span>
          <span className="text-xs text-zinc-500">
            Curate, rate & discover cinema
          </span>
        </div>
        <div className="flex items-center gap-5 text-xs">
          <Link to="/discover" className="hover:text-zinc-200">
            Discover
          </Link>
          <Link to="/recommendations" className="hover:text-zinc-200">
            For You
          </Link>
          <Link to="/library" className="hover:text-zinc-200">
            Watchlist
          </Link>
          <Link to="/lists" className="hover:text-zinc-200">
            Custom Lists
          </Link>
        </div>
      </div>
    </footer>
  );
}
