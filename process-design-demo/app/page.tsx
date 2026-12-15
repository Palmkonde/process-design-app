import { SprintBoard } from "@/components/sprint-board";

export default function Home() {
  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="mb-4 text-2xl font-semibold">Sprint Board</h1>
      <SprintBoard />
    </main>
  );
}
