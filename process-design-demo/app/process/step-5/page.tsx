import { Step5Prioritise } from "@/components/steps/step-5-prioritise";

// Preview of Step 5 on its own, until the /process page mounts it (issue #4).
export default function Step5Page() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-5 p-6">
      <Step5Prioritise />
    </main>
  );
}
