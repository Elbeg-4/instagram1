"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { supabaseClient } from "@/lib/supabase";
import { Search, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

const supabase = supabaseClient();
const RECENT_KEY = "recentSearches";

const UserRow = ({ user, onClick, onRemove }) => (
  <li className="flex items-center hover:bg-gray-50 active:bg-gray-100">
    <Link
      href={`/profile/${user.id}`}
      onClick={onClick}
      className="flex min-w-0 flex-1 items-center gap-3 px-4 py-2"
    >
      <Avatar className="h-11 w-11">
        <AvatarImage src={user.profileImage} className="object-cover" />
        <AvatarFallback className="bg-gray-200 text-sm font-medium uppercase">
          {user.username?.slice(0, 2)}
        </AvatarFallback>
      </Avatar>
      <span className="truncate text-sm font-semibold">{user.username}</span>
    </Link>

    {onRemove && (
      <button onClick={onRemove} aria-label={`Remove ${user.username}`} className="p-4">
        <X className="h-4 w-4 text-gray-400" />
      </button>
    )}
  </li>
);

const RowSkeleton = () => (
  <div className="flex animate-pulse items-center gap-3 px-4 py-2">
    <div className="h-11 w-11 rounded-full bg-gray-200" />
    <div className="h-3 w-32 rounded bg-gray-200" />
  </div>
);

const Page = () => {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState({ term: "", users: [], failed: false });
  const [recent, setRecent] = useState([]);

  const term = query.trim();
  const loading = term !== "" && result.term !== term;

  useEffect(() => {
    try {
      setRecent(JSON.parse(localStorage.getItem(RECENT_KEY)) ?? []);
    } catch {}
  }, []);

  useEffect(() => {
    if (!term) {
      setResult({ term: "", users: [], failed: false });
      return;
    }

    let cancelled = false;

    // wait until the user stops typing
    const timer = setTimeout(async () => {
      // treat % and _ as normal characters
      const safe = term.replace(/[\\%_]/g, "\\$&");

      const { data, error } = await supabase
        .from("profile")
        .select("id, username, profileImage")
        .ilike("username", `%${safe}%`)
        .limit(30);

      // ignore answers for an older query
      if (!cancelled) setResult({ term, users: data ?? [], failed: !!error });
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [term]);

  const saveRecent = (list) => {
    setRecent(list);
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(list));
    } catch {}
  };

  const addRecent = (user) =>
    saveRecent([user, ...recent.filter((u) => u.id !== user.id)].slice(0, 10));

  const removeRecent = (id) => saveRecent(recent.filter((u) => u.id !== id));

  const message = (text) => <p className="py-16 text-center text-sm text-gray-500">{text}</p>;

  return (
    <main className="mx-auto min-h-screen w-full max-w-[470px] bg-white">
      {/* Search bar */}
      <div className="sticky top-0 z-10 bg-white px-4 py-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search"
            aria-label="Search profile"
            autoFocus
            className="h-10 rounded-lg border-0 bg-gray-100 pl-9 pr-9"
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-gray-300 p-0.5"
            >
              <X className="h-3 w-3 text-white" />
            </button>
          )}
        </div>
      </div>

      {!term ? (
        // Recent searches
        <section>
          <div className="flex items-center justify-between px-4 py-2">
            <h2 className="font-semibold">Recent</h2>
            {recent.length > 0 && (
              <button onClick={() => saveRecent([])} className="text-sm font-semibold text-sky-500">
                Clear all
              </button>
            )}
          </div>
          {recent.length === 0 ? (
            message("No recent searches.")
          ) : (
            <ul>
              {recent.map((user) => (
                <UserRow
                  key={user.id}
                  user={user}
                  onClick={() => addRecent(user)}
                  onRemove={() => removeRecent(user.id)}
                />
              ))}
            </ul>
          )}
        </section>
      ) : loading ? (
        <>
          <RowSkeleton />
          <RowSkeleton />
          <RowSkeleton />
        </>
      ) : result.failed ? (
        message("Something went wrong. Please try again.")
      ) : result.users.length === 0 ? (
        message("No results found.")
      ) : (
        <ul>
          {result.users.map((user) => (
            <UserRow key={user.id} user={user} onClick={() => addRecent(user)} />
          ))}
        </ul>
      )}
    </main>
  );
};

export default Page;