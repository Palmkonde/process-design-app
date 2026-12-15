# Reuse open-source UI instead of building custom components

We have very little time, so we do not design UI from scratch. The base is shadcn/ui (Tailwind 4, components copied into `components/ui/`), and the **Sprint Board** uses the Kibo UI Kanban component (`components/kibo-ui/kanban/`, built on `dnd-kit`). New screens should compose these before writing any custom component.

## Considered Options

- **ReUI Kanban**: same `dnd-kit` approach and also shadcn-compatible. Kept as the fallback if Kibo UI Kanban breaks on a future React or Tailwind upgrade.
- **Hand-wired `dnd-kit`**: the most flexible, but we would rebuild drag between columns, reordering and keyboard support ourselves.
- **Mantine or HeroUI**: more components out of the box, but each brings its own styling system next to the Tailwind we already use.
- **Free-form canvas (tldraw, React Flow)**: rejected because the **Sprint Board** is a column board, not a free-form whiteboard.

## Consequences

- The installed component files are our code. Kibo UI Kanban does not update itself, so we edit it in place when it needs to change.
