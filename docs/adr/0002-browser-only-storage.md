# Keep Sticky Notes in the browser's localStorage, with no backend

For the quick demo deployed on Vercel, **Sticky Notes** are saved in `localStorage` only: one user, no login, no database. This keeps the whole project a static front end.

## Consequences

- Data is per browser. It is not shared between people and is lost if the browser storage is cleared.
- Adding a backend later means replacing `lib/local-store.ts`, which both **Sticky Notes** (`components/sprint-board.tsx`) and **Meme Stickers** (`components/meme-stickers.tsx`) use, and the data model has to be settled first.
- `lib/local-store.ts` also holds step 3's **Sticky Notes** (`components/ideas-step.tsx`) and its Marker ink (`components/ink-layer.tsx`), step 1's **Sticky Notes** and its **Chosen Problem** (`components/discovering-problems-step.tsx`, the pick as a 0-or-1-item list of note ids), step 2's 3 boxes (`components/defining-the-problem-step.tsx`, stored as a 0-or-1-item list so it can reuse `createLocalStore` as-is), and step 4's written **Ghost Notes** (`lib/detail-answers.ts`), each under its own key, so a backend has to cover those too.
- It also holds the furthest **Process Step** reached on the **Process Step Bar** (`components/process/process-shell.tsx`, `process:reached`) and step 5's **Capacity** (`components/steps/step-5-prioritise.tsx`, `process:step-5:capacity`), each as a 0-or-1-item list, so a backend has to cover those too.
- `createLocalStore` also records every key it saves under `local-store:keys`, so **Start New Workshop** can clear every store, including ones the current page never imported, without anyone keeping a list of keys by hand.
