import type { ReactNode } from "react";
import { ProcessShell } from "@/components/process/process-shell";

export default function ProcessLayout({ children }: { children: ReactNode }) {
  return <ProcessShell>{children}</ProcessShell>;
}
