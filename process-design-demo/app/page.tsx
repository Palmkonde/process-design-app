// PROTOTYPE: ?variant=A|B|C swaps the rendered board. Real SprintBoard is
// restored when a variant wins (the old page lives in git history).
import {
  VariantA,
  VariantB,
  VariantC,
  VariantD,
} from "@/components/prototype/playful-variants";
import { PrototypeSwitcher } from "@/components/prototype/prototype-switcher";

export default async function Home({ searchParams }: PageProps<"/">) {
  const raw = (await searchParams).variant;
  const variant = (Array.isArray(raw) ? raw[0] : raw) ?? "A";

  return (
    <>
      {variant === "B" ? (
        <VariantB />
      ) : variant === "C" ? (
        <VariantC />
      ) : variant === "D" ? (
        <VariantD />
      ) : (
        <VariantA />
      )}
      <PrototypeSwitcher current={variant} />
    </>
  );
}
