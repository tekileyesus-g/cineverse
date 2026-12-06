import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  Bookmark,
  Clapperboard,
  Compass,
  ListVideo,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    navigate(
      trimmed
        ? `/discover?search=${encodeURIComponent(trimmed)}`
        : "/discover",
    );
    setMobileOpen(false);
  };

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
      isActive
        ? "bg-amber-400/15 text-amber-300"
        : "text-zinc-300 hover:bg-white/[0.05] hover:text-white"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#090a0f]/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        {/* Brand */}
        <Link
          to="/"
          className="flex items-center gap-2.5 text-white transition-opacity hover:opacity-90"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 text-zinc-950 shadow-lg shadow-amber-500/20">
            <Clapperboard className="h-5 w-5" />
          </div>
          <span className="font-display text-2xl tracking-tight">
            Cine<span className="text-amber-400">Verse</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 lg:flex">
          <NavLink to="/discover" className={navLinkClass}>
            <Compass className="h-4 w-4" />
            Discover
          </NavLink>
          {isAuthenticated && (
            <>
              <NavLink to="/recommendations" className={navLinkClass}>
                <Sparkles className="h-4 w-4" />
                For You
              </NavLink>
              <NavLink to="/library" className={navLinkClass}>
                <Bookmark className="h-4 w-4" />
                Library
              </NavLink>
              <NavLink to="/lists" className={navLinkClass}>
                <ListVideo className="h-4 w-4" />
                Lists
              </NavLink>
            </>
          )}
          {isAdmin && (
            <NavLink to="/admin" className={navLinkClass}>
              <ShieldCheck className="h-4 w-4" />
              Admin
            </NavLink>
          )}
        </nav>

        {/* Search + Auth */}
        <div className="flex items-center gap-3">
          <form onSubmit={handleSearch} className="relative hidden md:block">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search films, directors..."
              className="w-56 rounded-xl border border-white/10 bg-white/[0.04] py-1.5 pr-3 pl-9 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-amber-400/50 focus:bg-white/[0.07] focus:outline-none lg:w-64"
            />
          </form>

          {isAuthenticated ? (
            <div className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-sm text-zinc-200 transition hover:border-white/20 hover:bg-white/[0.08]"
              >
                {user?.profilePicture ? (
                  <img
                    src={user.profilePicture}
                    alt={user.username}
                    className="h-6 w-6 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-400/20 text-xs font-semibold uppercase text-amber-300">
                    {user?.username?.slice(0, 2) || "CV"}
                  </div>
                )}
                <span className="max-w-[110px] truncate font-medium">
                  @{user?.username}
                </span>
              </button>

              {menuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setMenuOpen(false)}
                  />
                  <div className="absolute right-0 z-20 mt-2 w-52 overflow-hidden rounded-xl border border-white/10 bg-[#13151e] p-1.5 shadow-2xl">
                    <Link
                      to="/profile"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-zinc-200 hover:bg-white/[0.06]"
                    >
                      <User className="h-4 w-4 text-amber-400" />
                      My Profile
                    </Link>
                    <Link
                      to="/library"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-zinc-200 hover:bg-white/[0.06]"
                    >
                      <Bookmark className="h-4 w-4 text-amber-400" />
                      Watchlist & Reviews
                    </Link>
                    <Link
                      to="/lists"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-zinc-200 hover:bg-white/[0.06]"
                    >
                      <ListVideo className="h-4 w-4 text-amber-400" />
                      Custom Lists
                    </Link>
                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-amber-300 hover:bg-white/[0.06]"
                      >
                        <ShieldCheck className="h-4 w-4" />
                        Admin Panel
                      </Link>
                    )}
                    <div className="my-1 h-px bg-white/[0.07]" />
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        logout();
                        navigate("/");
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-rose-300 hover:bg-rose-500/10"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                to="/login"
                className="rounded-xl px-3 py-1.5 text-sm font-medium text-zinc-300 transition hover:bg-white/[0.05] hover:text-white"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="rounded-xl bg-amber-400 px-3.5 py-1.5 text-sm font-semibold text-zinc-950 transition hover:bg-amber-300"
              >
                Join Free
              </Link>
            </div>
          )}

          {/* Mobile button */}
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="rounded-xl border border-white/10 bg-white/[0.04] p-2 text-zinc-300 lg:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-white/[0.07] bg-[#0c0e15] px-4 py-4 lg:hidden">
          <form onSubmit={handleSearch} className="relative mb-3">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search films, directors..."
              className="w-full rounded-xl border border-white/10 bg-white/[0.04] py-2 pr-3 pl-9 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-amber-400/50 focus:outline-none"
            />
          </form>

          <div className="flex flex-col gap-1">
            <NavLink
              to="/discover"
              onClick={() => setMobileOpen(false)}
              className={navLinkClass}
            >
              <Compass className="h-4 w-4" />
              Discover
            </NavLink>

            {isAuthenticated ? (
              <>
                <NavLink
                  to="/recommendations"
                  onClick={() => setMobileOpen(false)}
                  className={navLinkClass}
                >
                  <Sparkles className="h-4 w-4" />
                  For You
                </NavLink>
                <NavLink
                  to="/library"
                  onClick={() => setMobileOpen(false)}
                  className={navLinkClass}
                >
                  <Bookmark className="h-4 w-4" />
                  Library
                </NavLink>
                <NavLink
                  to="/lists"
                  onClick={() => setMobileOpen(false)}
                  className={navLinkClass}
                >
                  <ListVideo className="h-4 w-4" />
                  Lists
                </NavLink>
                <NavLink
                  to="/profile"
                  onClick={() => setMobileOpen(false)}
                  className={navLinkClass}
                >
                  <User className="h-4 w-4" />
                  Profile (@{user?.username})
                </NavLink>
                {isAdmin && (
                  <NavLink
                    to="/admin"
                    onClick={() => setMobileOpen(false)}
                    className={navLinkClass}
                  >
                    <ShieldCheck className="h-4 w-4" />
                    Admin
                  </NavLink>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    logout();
                    navigate("/");
                  }}
                  className="mt-1 flex items-center gap-1.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-rose-300 hover:bg-rose-500/10"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </>
            ) : (
              <div className="mt-2 flex gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-xl border border-white/10 py-2 text-center text-sm font-medium text-zinc-200"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-xl bg-amber-400 py-2 text-center text-sm font-semibold text-zinc-950"
                >
                  Join Free
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
