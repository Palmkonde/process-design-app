import Image from "next/image";
import { Suspense } from "react";
import { MemeStickers } from "@/components/meme-stickers";
import { SprintBoard } from "@/components/sprint-board";
import { ReplayTourButton, WelcomeTourPrototype } from "@/components/welcome-tour-prototype";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-5 p-6">
      <header className="flex items-center gap-4">
        {/* The team's fixed picture: swap public/memes/team.svg for your own. */}
        <Image
          src="/memes/team.svg"
          alt="Team"
          width={80}
          height={80}
          className="size-20 rotate-3 rounded-2xl border-2 border-outline shadow-hard"
        />
        <div className="flex-1">
          <h1 data-tour="title" className="font-heading text-4xl font-bold tracking-tight">Sprint Board</h1>
          <p className="text-sm text-muted-foreground">
            plan the sprint, one sticky note at a time
          </p>
        </div>
        <ReplayTourButton />
        <div data-tour="memes">
          <MemeStickers />
        </div>
      </header>
      <SprintBoard />
      <Suspense>
        <WelcomeTourPrototype />
      </Suspense>
    </main>
  );
}
