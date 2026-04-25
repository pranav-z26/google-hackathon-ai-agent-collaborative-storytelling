'use client';

import { useEffect, useMemo, useState } from "react";
import {
  addDoc,
  collection,
  doc,
  DocumentData,
  Firestore,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import { db, hasFirebaseReady } from "@/lib/firebase";

interface StoryRoomProps {
  storyId: string;
}

interface Segment {
  id: string;
  author: string;
  text: string;
  createdAt: string;
}

export default function StoryRoom({ storyId }: StoryRoomProps) {
  const [storyTitle, setStoryTitle] = useState<string | null | undefined>(undefined);
  const [segments, setSegments] = useState<Segment[]>([]);
  const [newSegment, setNewSegment] = useState("");
  const [username, setUsername] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem("storytellerName") || "";
    setUsername(saved);
  }, []);

  useEffect(() => {
    if (!hasFirebaseReady || db === null) {
      setStoryTitle(null);
      setError("Firebase is not configured. Copy .env.example to .env.local and add your Firebase values.");
      return;
    }

    const storyDoc = doc(db, "stories", storyId);
    const storyUnsubscribe = onSnapshot(
      storyDoc,
      (snapshot) => {
        if (!snapshot.exists()) {
          setStoryTitle(null);
          return;
        }
        setStoryTitle((snapshot.data() as DocumentData).title as string);
      },
      (err) => {
        setError("Unable to load story. Refresh the page.");
        console.error(err);
      }
    );

    const segmentsQuery = query(
      collection(storyDoc, "segments"),
      orderBy("createdAt", "asc")
    );
    const segmentsUnsubscribe = onSnapshot(
      segmentsQuery,
      (snapshot) => {
        const next: Segment[] = snapshot.docs.map((doc) => {
          const data = doc.data();
          return {
            id: doc.id,
            author: (data.author as string) || "Anonymous",
            text: (data.text as string) || "",
            createdAt:
              data.createdAt?.toDate?.()?.toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              }) || "now",
          };
        });
        setSegments(next);
      },
      (err) => {
        console.error(err);
        setError("Unable to load segments. Refresh the page.");
      }
    );

    return () => {
      storyUnsubscribe();
      segmentsUnsubscribe();
    };
  }, [storyId]);

  const canSubmit = useMemo(
    () => newSegment.trim().length >= 5 && username.trim().length >= 2,
    [newSegment, username]
  );

  const saveSegment = async () => {
    if (!canSubmit) return;
    if (!hasFirebaseReady || db === null) {
      setError("Firebase is not configured. Copy .env.example to .env.local and add your Firebase values.");
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
      const storyDoc = doc(db, "stories", storyId);
      await setDoc(
        storyDoc,
        { lastUpdated: serverTimestamp() },
        { merge: true }
      );
      await addDoc(collection(storyDoc, "segments"), {
        author: username.trim(),
        text: newSegment.trim(),
        createdAt: serverTimestamp(),
      });
      setNewSegment("");
    } catch (err) {
      console.error(err);
      setError("Could not add the segment. Try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleUsernameChange = (value: string) => {
    setUsername(value);
    window.localStorage.setItem("storytellerName", value);
  };

  if (storyTitle === undefined) {
    return (
      <div className="rounded-3xl bg-slate-950/90 p-10 text-slate-100 ring-1 ring-white/10">
        <h2 className="text-3xl font-semibold">Loading story…</h2>
        <p className="mt-3 text-slate-400">Please wait while we load the story room.</p>
      </div>
    );
  }

  if (storyTitle === null) {
    return (
      <div className="rounded-3xl bg-slate-950/90 p-10 text-slate-100 ring-1 ring-white/10">
        <h2 className="text-3xl font-semibold">Story not found</h2>
        <p className="mt-3 text-slate-400">
          This story room does not exist or has been removed.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.4fr_0.9fr]">
      <div className="space-y-6 rounded-3xl bg-slate-950/90 p-8 ring-1 ring-white/10">
        <div className="space-y-2">
          <p className="text-sm uppercase tracking-[0.24em] text-cyan-300/80">
            Live storytelling room
          </p>
          <h1 className="text-3xl font-semibold text-white">{storyTitle}</h1>
          <p className="text-sm text-slate-400">
            Add a new segment and let contributors see the story update instantly.
          </p>
        </div>

        <div className="grid gap-4 rounded-3xl bg-slate-900/80 p-6 ring-1 ring-white/10">
          <label className="text-sm font-semibold text-slate-300" htmlFor="story-name">
            Your storyteller name
          </label>
          <input
            id="story-name"
            value={username}
            onChange={(event) => handleUsernameChange(event.target.value)}
            className="w-full rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3 text-slate-100 outline-none focus:border-cyan-400"
            placeholder="Type your name"
          />
          <label className="text-sm font-semibold text-slate-300" htmlFor="segment-text">
            Add the next story segment
          </label>
          <textarea
            id="segment-text"
            rows={5}
            value={newSegment}
            onChange={(event) => setNewSegment(event.target.value)}
            className="w-full rounded-3xl border border-slate-700 bg-slate-950/80 px-4 py-4 text-slate-100 outline-none focus:border-cyan-400"
            placeholder="Write the next line in the story..."
          />
          <button
            type="button"
            disabled={!canSubmit || isSaving}
            onClick={saveSegment}
            className="inline-flex h-14 items-center justify-center rounded-2xl bg-cyan-500 px-6 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:bg-slate-600"
          >
            {isSaving ? "Saving…" : "Add segment"}
          </button>
          {error ? <p className="text-sm text-rose-300">{error}</p> : null}
        </div>

        <div className="rounded-3xl bg-slate-900/80 p-6 ring-1 ring-white/10">
          <p className="text-sm text-slate-400">Share this link with collaborators:</p>
          <div className="mt-3 rounded-2xl bg-slate-950/80 p-4 text-slate-100 ring-1 ring-slate-700">
            <code className="break-all text-sm">{typeof window !== "undefined" ? window.location.href : "Loading..."}</code>
          </div>
        </div>
      </div>

      <div className="space-y-6 rounded-3xl bg-slate-950/90 p-8 ring-1 ring-white/10">
        <div className="space-y-2">
          <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Story timeline</p>
          <h2 className="text-2xl font-semibold text-white">Segments</h2>
          <p className="text-sm text-slate-400">
            Story updates appear live as contributors add new text.
          </p>
        </div>

        <div className="space-y-4">
          {segments.length === 0 ? (
            <p className="rounded-3xl bg-slate-900/80 p-6 text-slate-300">
              No segments yet. Add the first one to get the story started.
            </p>
          ) : (
            segments.map((segment) => (
              <div key={segment.id} className="rounded-3xl bg-slate-900/80 p-6 ring-1 ring-slate-800">
                <div className="flex items-center justify-between gap-4 text-sm text-slate-400">
                  <span>{segment.author}</span>
                  <span>{segment.createdAt}</span>
                </div>
                <p className="mt-4 text-slate-100">{segment.text}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
