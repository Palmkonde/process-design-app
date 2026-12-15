# Keep Sticky Notes in the browser's localStorage, with no backend

For the quick demo deployed on Vercel, **Sticky Notes** are saved in `localStorage` only: one user, no login, no database. This keeps the whole project a static front end.

## Consequences

- Data is per browser. It is not shared between people and is lost if the browser storage is cleared.
- Adding a backend later means replacing the storage functions in `components/sprint-board.tsx`, and the data model has to be settled first.
