import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Calendar, User } from "lucide-react";
import { usersApi } from "../api/client";

export default function PublicProfilePage() {
  const { username } = useParams();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    usersApi
      .getPublicProfile(username)
      .then((res) => {
        if (active) {
          setProfile(res.user);
          setError("");
        }
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [username]);

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <div className="h-48 animate-pulse rounded-3xl bg-white/[0.04]" />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <User className="mx-auto h-10 w-10 text-zinc-600" />
        <h1 className="mt-3 font-display text-4xl text-white">
          User Not Found
        </h1>
        <p className="mt-2 text-sm text-zinc-400">{error}</p>
        <Link
          to="/discover"
          className="mt-5 inline-block rounded-xl bg-amber-400 px-4 py-2 text-sm font-semibold text-zinc-950"
        >
          Browse Movies
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <div className="rounded-3xl border border-white/[0.08] bg-[#11131c] p-8">
        <div className="flex flex-col items-center gap-6 text-center sm:flex-row sm:text-left">
          {profile.profilePicture ? (
            <img
              src={profile.profilePicture}
              alt={profile.username}
              className="h-24 w-24 rounded-full border border-white/15 object-cover"
            />
          ) : (
            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-amber-400/20 text-2xl font-bold uppercase text-amber-300">
              {profile.username.slice(0, 2)}
            </div>
          )}

          <div className="space-y-2">
            <h1 className="font-display text-4xl text-white">
              @{profile.username}
            </h1>
            <p className="inline-flex items-center gap-1.5 text-xs text-zinc-400">
              <Calendar className="h-3.5 w-3.5 text-amber-400" />
              Joined {new Date(profile.createdAt).toLocaleDateString()}
            </p>
            <p className="max-w-xl text-sm leading-relaxed text-zinc-300">
              {profile.bio || "No bio added yet."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
