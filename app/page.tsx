import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col justify-center px-6 py-16 sm:px-8">
        <div className="grid gap-12 rounded-[2rem] border border-slate-800 bg-slate-900/90 p-10 shadow-2xl shadow-slate-950/40 ring-1 ring-white/10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div className="space-y-6">
            <p className="text-sm uppercase tracking-[0.32em] text-cyan-300/80">
              Hackathon project
            </p>
            <h1 className="text-5xl font-semibold tracking-tight text-white sm:text-6xl">
              Collaborative storytelling with live rooms.
            </h1>
            <p className="max-w-2xl text-lg leading-8 text-slate-300">
              Create shared story rooms, invite teammates, and add story segments in real time. The app is built with
              Next.js and Firestore so it is ready for GCP Cloud Run deployment.
            </p>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <Link
                href="/stories"
                className="inline-flex h-14 items-center justify-center rounded-2xl bg-cyan-500 px-6 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
              >
                Open the story lobby
              </Link>
              <Link
                href="/stories"
                className="inline-flex h-14 items-center justify-center rounded-2xl border border-slate-700 bg-slate-950/80 px-6 text-sm font-semibold text-slate-100 transition hover:border-cyan-400"
              >
                Start a new room
              </Link>
            </div>
          </div>

          <div className="rounded-[2rem] bg-slate-950/95 p-8 ring-1 ring-white/10">
            <div className="space-y-4">
              <div className="rounded-3xl bg-slate-900/80 p-5">
                <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Live problem</p>
                <p className="mt-4 text-lg leading-8 text-slate-100">
                  People want shared, collaborative content experiences that feel immediate and social.
                </p>
              </div>
              <div className="rounded-3xl bg-slate-900/80 p-5">
                <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Solution</p>
                <ul className="mt-4 space-y-3 text-slate-300">
                  <li>• Story rooms that update live for every participant</li>
                  <li>• Easy shareable room links</li>
                  <li>• No backend to manage beyond Cloud Run</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
