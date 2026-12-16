import { Suspense } from "react";
import { SummaryPage } from "@/components/summary-page";

// The Summary, after the last step. Not a numbered step, so it is not under [step].
// Suspense: the page reads today's date, which must not be frozen into the prerender.
export default function ProcessSummaryPage() {
  return (
    <Suspense fallback={null}>
      <SummaryPage />
    </Suspense>
  );
}
