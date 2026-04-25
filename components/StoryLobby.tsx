'use client';

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  addDoc,
  collection,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from "firebase/firestore";
import { db, hasFirebaseReady } from "@/lib/firebase";

interface Story {
  id: string;
  title: string;
  createdAt: string;
}

export default function StoryLobby() {
  const [title, setTitle] = useState("");
  const [username, setUsername] = useState("");
  const [stories, setStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const stored = window.localStorage.getItem("storytellerName") || "";
    setUsername(stored);
  }, []);

  useEffect(() => {
    if (!hasFirebaseReady || db === null) {
      setLoading(false);
      setError("Firebase is not configured. Copy .env.example to .env.local and add your Firebase values.");
      return;
    }

    const storiesQuery = query(
      collection(db, "stories"),
      orderBy("createdAt", "desc")
    );

    return onSnapshot(
      storiesQuery,
      (snapshot) => {
        const next: Story[] = snapshot.docs.map((doc) => {
          const data = doc.data();
          return {
            id: doc.id,
            title: (data.title as string) || "Untitled story",
            createdAt:
              data.createdAt?.toDate?.()?.toLocaleString() || "Just now",
          };
        });

        setStories(next);
        setLoading(false);
      },
      (err) => {
        setError("Unable to load stories. Please refresh.");
        setLoading(false);
        console.error(err);
      }
    );
  }, []);

  const canCreate = useMemo(
    () => title.trim().length >= 3 && username.trim().length >= 2,
    [title, username]
  );

  const handleCreate = async () => {
    if (!canCreate) return;
    if (!hasFirebaseReady || db === null) {
      setError("Firebase is not configured. Copy .env.example to .env.local and add your Firebase values.");
      return;
    }

    try {
      const storyRef = await addDoc(collection(db, "stories"), {
        title: title.trim(),
        createdBy: username.trim(),
        createdAt: serverTimestamp(),
      });

      setTitle("");
      window.location.href = `/stories/${storyRef.id}`;
    } catch (err) {
      console.error(err);
      setError("Could not create story right now. Try again.");
    }
  };

  const handleUsernameChange = (value: string) => {
    setUsername(value);
    window.localStorage.setItem("storytellerName", value);
  };

  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-10 md:px-8">
      <div className="grid gap-6 rounded-3xl bg-slate-950/90 p-8 text-white shadow-2xl shadow-slate-950/20 ring-1 ring-white/10 sm:px-10">
        <div className="space-y-4">
          <p className="text-sm uppercase tracking-[0.24em] text-slate-300">
            Collaborative Storytelling
          </p>
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
            Build stories together in real time.
          </h1>
          <p className="max-w-2xl text-lg leading-8 text-slate-300">
            Grow shared narratives with your friends and contributors. Create a story room,
            add segments live, and watch ideas evolve instantly.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-[1fr_320px]">
          <div className="space-y-4 rounded-3xl bg-white/5 p-6 ring-1 ring-white/10">
            <label className="block text-sm font-semibold text-slate-200" htmlFor="story-title">
              Your storyteller name
            </label>
            <input
              id="story-title"
              className="w-full rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3 text-slate-50 outline-none transition focus:border-sky-400"
              placeholder="e.g. Mira, Jay, Alex"
              value={username}
              onChange={(event) => handleUsernameChange(event.target.value)}
            />
            <label className="block text-sm font-semibold text-slate-200" htmlFor="title">
              New story title
            </label>
            <input
              id="title"
              className="w-full rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3 text-slate-50 outline-none transition focus:border-sky-400"
              placeholder="A midnight library, galaxy cafe, or lost city"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
            <button
              type="button"
              disabled={!canCreate}
              onClick={handleCreate}
              className="inline-flex h-14 w-full items-center justify-center rounded-2xl bg-sky-500 px-5 text-sm font-semibold text-white transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:bg-slate-600"
            >
              Create collaborative room
            </button>
            <p className="text-sm text-slate-400">
              Tip: Share the room URL with a teammate and write the next segment together.
            </p>
          </div>

          <div className="rounded-3xl bg-slate-950/60 p-6 ring-1 ring-white/10">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-400">
              Live story rooms
            </p>
            <div className="mt-5 space-y-3">
              {loading ? (
                <p className="text-slate-300">Loading rooms…</p>
              ) : stories.length === 0 ? (
                <p className="text-slate-300">No active rooms yet. Create the first story.</p>
              ) : (
                stories.map((story) => (
                  <Link
                    key={story.id}
                    href={`/stories/${story.id}`}
                    className="block rounded-3xl border border-slate-700 bg-slate-950/70 px-5 py-4 transition hover:border-sky-400"
                  >
                    <p className="font-semibold text-slate-100">{story.title}</p>
                    <p className="mt-2 text-sm text-slate-400">Opened {story.createdAt}</p>
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>

        {error ? <p className="text-sm text-rose-300">{error}</p> : null}
      </div>
    </section>
  );
}
