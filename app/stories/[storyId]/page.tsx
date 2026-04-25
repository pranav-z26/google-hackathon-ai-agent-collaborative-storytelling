import StoryRoom from "@/components/StoryRoom";

interface StoryPageProps {
  params: {
    storyId: string;
  };
}

export const metadata = {
  title: "Story Room · Collaborative Storytelling",
  description: "Live collaborative story editing with friends.",
};

export default function StoryPage({ params }: StoryPageProps) {
  return (
    <main className="min-h-screen bg-slate-950 text-white px-6 py-10 md:px-8">
      <div className="mx-auto w-full max-w-6xl">
        <div className="mb-8 rounded-3xl bg-slate-900/90 p-6 ring-1 ring-white/10">
          <h1 className="text-3xl font-semibold">Collaborative story room</h1>
          <p className="mt-2 text-sm text-slate-400">
            Add a live story segment and watch the room update for everyone.
          </p>
        </div>
        <StoryRoom storyId={params.storyId} />
      </div>
    </main>
  );
}
