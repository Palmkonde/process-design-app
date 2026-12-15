import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 p-6 text-center">
      <h1 className="font-heading text-5xl font-bold tracking-tight">Process Design</h1>
      <p className="max-w-md text-muted-foreground">
        Work through the process, one step at a time.
      </p>
      <Link href="/process" className={buttonVariants({ size: "lg" })}>
        Start
      </Link>
    </main>
  );
}
