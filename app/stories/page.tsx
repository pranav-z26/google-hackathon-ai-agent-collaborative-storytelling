import StoryLobby from "@/components/StoryLobby";

export const metadata = {
  title: "Story Rooms · Collaborative Storytelling",
  description: "Create or join shared story rooms and contribute segments live.",
};

export default function StoriesPage() {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <StoryLobby />
    </main>
  );
}
