"use client";

import { AlertDialog } from "@base-ui/react/alert-dialog";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { clearSeenTours } from "@/components/process/welcome-tour";
import { downloadSummaryFile, useSummaryData } from "@/components/summary-data";
import { Button } from "@/components/ui/button";
import { clearAllStores, savedItems, storeKeys } from "@/lib/local-store";
import { timerPositionStore, timerStore } from "@/lib/timer";

// The Timer and its position are not an Answer: on their own they don't make a workshop unfinished.
const NOT_ANSWERS = new Set([timerStore.key, timerPositionStore.key]);

// Any non-blank string in an item, text or id. A step 2 box typed into and cleared again saves "", which is not an Answer.
const hasText = (value: unknown): boolean =>
  typeof value === "string" ? value.trim() !== "" : !!value && typeof value === "object" && Object.values(value).some(hasText);

function hasUnfinishedWorkshop() {
  return storeKeys().some((key) => !NOT_ANSWERS.has(key) && savedItems(key).some(hasText));
}

// False on the server and first paint (localStorage is browser-only, ADR-0002).
const useUnfinishedWorkshop = () =>
  useSyncExternalStore(() => () => {}, hasUnfinishedWorkshop, () => false);

// Clears every Answer, the Timer and its position, and every tour's "seen"
// flag, then opens step 0. A full load also resets which steps were reached.
function startNewWorkshop() {
  clearAllStores();
  clearSeenTours();
  window.location.assign("/process/0");
}

// "Start new workshop", behind a confirmation that offers the Summary File first.
export function NewWorkshopButton({ className }: { className?: string }) {
  const data = useSummaryData();
  return (
    <AlertDialog.Root>
      <AlertDialog.Trigger render={<Button variant="outline" className={className} />}>
        Start new workshop
      </AlertDialog.Trigger>
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className="fixed inset-0 z-50 bg-black/40" />
        <AlertDialog.Popup className="fixed top-1/2 left-1/2 z-50 flex w-[min(28rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 flex-col gap-3 rounded-2xl border-2 border-outline bg-card p-6 shadow-hard">
          <AlertDialog.Title className="font-heading text-2xl font-bold">Start a new workshop?</AlertDialog.Title>
          <AlertDialog.Description className="text-sm">
            This removes the last team's work from this browser: every step's answers and the Timer, and the Welcome Tours start over.
            Download the Summary File first if you want to keep it.
          </AlertDialog.Description>
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="outline" onClick={() => downloadSummaryFile(data)}>
              Download Summary File first
            </Button>
            <AlertDialog.Close render={<Button variant="outline" />}>Cancel</AlertDialog.Close>
            <Button onClick={startNewWorkshop}>Start new workshop</Button>
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}

// The Landing Page's way in: Start, or Continue and Start new when a workshop is unfinished.
export function WorkshopStart({ className }: { className: string }) {
  if (!useUnfinishedWorkshop()) {
    return (
      <Link href="/process" className={className}>
        Start
      </Link>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Link href="/process" className={className}>
        Continue
      </Link>
      <NewWorkshopButton className="h-12 rounded-xl border-2 border-outline px-6 font-heading text-lg font-bold" />
    </div>
  );
}
