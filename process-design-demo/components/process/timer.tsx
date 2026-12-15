"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

// GLOSSARY.md's Timer: a per-step countdown the visitor controls. This one
// never starts on its own and takes its length as a prop; auto-start and
// default length are decided per step, not here.
export function Timer({ seconds }: { seconds: number }) {
  const [left, setLeft] = useState(seconds);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setLeft((s) => {
        if (s <= 1) {
          setRunning(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  const mm = Math.floor(left / 60);
  const ss = String(left % 60).padStart(2, "0");
  const canStart = left === 0 || left === seconds;

  return (
    <div className="flex items-center gap-3 rounded-2xl border-2 border-outline bg-card p-3 shadow-hard-sm">
      <span data-testid="timer" className="font-heading text-3xl font-bold tabular-nums">
        {mm}:{ss}
      </span>
      {running ? (
        <Button variant="outline" onClick={() => setRunning(false)}>
          Pause
        </Button>
      ) : (
        <Button
          onClick={() => {
            if (left === 0) setLeft(seconds);
            setRunning(true);
          }}
        >
          {canStart ? "Start" : "Resume"}
        </Button>
      )}
      <Button
        variant="outline"
        onClick={() => {
          setRunning(false);
          setLeft(seconds);
        }}
      >
        Reset
      </Button>
    </div>
  );
}
