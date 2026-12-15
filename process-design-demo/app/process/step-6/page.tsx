import { Step6WhoDoesWhat } from "@/components/steps/step-6-who-does-what";

// Preview of Step 6 on its own, until the /process page mounts it (issue #4).
export default function Step6Page() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-5 p-6">
      <Step6WhoDoesWhat />
    </main>
  );
}
