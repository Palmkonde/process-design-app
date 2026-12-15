// PROTOTYPE: four ways to render freehand "circle" ink over sticky notes, switch with ?variant=A..D.
// Question: which pen feels playful and smooth? Throwaway; delete after picking one.
import { Suspense } from "react";
import { PrototypeSwitcher } from "@/components/prototype-switcher";
import { InkPrototype } from "./ink-prototype";

// Kept here, not in the "use client" file: a server page can't read values exported from one.
const VARIANTS = [
  { key: "A", name: "Marker" },
  { key: "B", name: "Brush" },
  { key: "C", name: "Crayon" },
  { key: "D", name: "Tidy loop" },
];

// cacheComponents is on, so searchParams must be read under <Suspense>.
async function Variant({
  searchParams,
}: {
  searchParams: Promise<{ variant?: string }>;
}) {
  const { variant } = await searchParams;
  const current = VARIANTS.some((v) => v.key === variant) ? variant! : "A";
  return (
    <>
      <InkPrototype variant={current} />
      <PrototypeSwitcher variants={VARIANTS} current={current} />
    </>
  );
}

export default function Page({
  searchParams,
}: {
  searchParams: Promise<{ variant?: string }>;
}) {
  return (
    <Suspense>
      <Variant searchParams={searchParams} />
    </Suspense>
  );
}
