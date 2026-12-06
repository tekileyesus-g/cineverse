import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ExternalLink, Save } from "lucide-react";
import { usersApi } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useLibrary } from "../context/LibraryContext";
import { useToast } from "../context/ToastContext";

export default function ProfilePage() {
  const { user, updateUserState } = useAuth();
  const { watchlist, watched, lists } = useLibrary();
  const toast = useToast();

  const [username, setUsername] = useState(user?.username || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [profilePicture, setProfilePicture] = useState(
    user?.profilePicture || "",
  );
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setUsername(user.username || "");
      setBio(user.bio || "");
      setProfilePicture(user.profilePicture || "");
    }
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await usersApi.updateMyProfile({
        username: username.trim(),
        bio: bio.trim(),
        profilePicture: profilePicture.trim(),
      });
      updateUserState(res.user);
      toast.success("Profile updated.");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-400">
            Account Settings
          </p>
          <h1 className="mt-1 font-display text-4xl text-white sm:text-5xl">
            My Profile
          </h1>
        </div>
        {user?.username && (
          <Link
            to={`/u/${user.username}`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-zinc-200 hover:bg-white/[0.08]"
          >
            View Public Profile
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Link
          to="/library"
          className="rounded-2xl border border-white/[0.08] bg-[#11131c] p-4 transition hover:border-amber-400/30"
        >
          <p className="font-mono text-2xl font-bold text-amber-300">
            {watchlist.length}
          </p>
          <p className="text-xs text-zinc-400">Watchlist Films</p>
        </Link>
        <Link
          to="/library"
          className="rounded-2xl border border-white/[0.08] bg-[#11131c] p-4 transition hover:border-amber-400/30"
        >
          <p className="font-mono text-2xl font-bold text-emerald-300">
            {watched.length}
          </p>
          <p className="text-xs text-zinc-400">Watched Films</p>
        </Link>
        <Link
          to="/lists"
          className="rounded-2xl border border-white/[0.08] bg-[#11131c] p-4 transition hover:border-amber-400/30"
        >
          <p className="font-mono text-2xl font-bold text-white">
            {lists.length}
          </p>
          <p className="text-xs text-zinc-400">Custom Lists</p>
        </Link>
      </div>

      {/* Edit Form */}
      <form
        onSubmit={handleSave}
        className="space-y-5 rounded-3xl border border-white/[0.08] bg-[#11131c] p-6 sm:p-8"
      >
        <div className="flex items-center gap-4">
          {profilePicture ? (
            <img
              src={profilePicture}
              alt={username}
              className="h-16 w-16 rounded-full border border-white/15 object-cover"
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-amber-400/20 text-lg font-bold uppercase text-amber-300">
              {(username || "CV").slice(0, 2)}
            </div>
          )}
          <div>
            <p className="font-semibold text-white">@{user?.username}</p>
            <p className="text-xs text-zinc-400">{user?.email}</p>
            <span className="mt-1 inline-block rounded bg-white/[0.07] px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-zinc-300">
              {user?.role}
            </span>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-300">
              Username
            </label>
            <input
              type="text"
              required
              minLength={3}
              maxLength={30}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#090a0f] px-3.5 py-2.5 text-sm text-white focus:border-amber-400/50 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-300">
              Avatar URL
            </label>
            <input
              type="url"
              value={profilePicture}
              onChange={(e) => setProfilePicture(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-xl border border-white/10 bg-[#090a0f] px-3.5 py-2.5 text-sm text-white focus:border-amber-400/50 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 flex items-center justify-between text-xs font-medium text-zinc-300">
            <span>Bio</span>
            <span className="text-zinc-500">{bio.length}/300</span>
          </label>
          <textarea
            rows={3}
            maxLength={300}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Tell fellow cinephiles about your favorite directors or genres..."
            className="w-full rounded-xl border border-white/10 bg-[#090a0f] px-3.5 py-2.5 text-sm text-white focus:border-amber-400/50 focus:outline-none"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-amber-300 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : "Save Profile"}
          </button>
        </div>
      </form>
    </div>
  );
}
