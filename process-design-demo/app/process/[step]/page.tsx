import { notFound } from "next/navigation";
import { PROCESS_STEPS } from "@/lib/process-steps";

export default async function ProcessStepPage({
  params,
}: {
  params: Promise<{ step: string }>;
}) {
  const { step } = await params;
  const index = Number(step);
  const meta = Number.isInteger(index) ? PROCESS_STEPS[index] : undefined;
  if (!meta) notFound();

  return (
    <section className="flex-1 rounded-2xl border-2 border-dashed border-outline/40 p-8">
      <p className="text-xs font-bold tracking-widest text-muted-foreground uppercase">
        Step {meta.id} · stub{meta.nameFinal ? "" : " · name not final"}
      </p>
      <h2 className="font-heading text-2xl font-bold">{meta.name}</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Content not implemented yet. Owner: {meta.owner} (see docs/agents/ownership.md).
      </p>
    </section>
  );
}
