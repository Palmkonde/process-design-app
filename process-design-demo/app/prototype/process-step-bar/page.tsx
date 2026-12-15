import { Suspense } from "react";
import { Prototype } from "./prototype";

// PROTOTYPE (throwaway): three looks for the Process Step Bar, switch with ?variant=A|B|C.
export default function Page() {
  return (
    <Suspense>
      <Prototype />
    </Suspense>
  );
}
