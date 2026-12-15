# Welcome Tour: React Joyride with a floating sticky-note tooltip, no character

New visitors get a **Welcome Tour** of the **Sprint Board**: the screen dims, one part at a time is highlighted, and a short message explains it. It uses React Joyride (3.x), which follows ADR-0001 (reuse open-source UI), and the message is a floating tooltip styled like a **Sticky Note** (ADR-0003).

Decisions that are not obvious from the code:

- **The message floats next to the highlighted part.** It is not a fixed dialog at the bottom of the screen like the Vimjoyer intro that inspired it.
- **There is no character.** The team tried a face picture (the "Tour Guide") fixed at the bottom-left that changed per step, and dropped it. No face assets ship with the tour.
- **First visit starts it automatically.** A "seen" flag lives in `localStorage` (ADR-0002); finishing or "Skip tour" sets it. A `?` button in the header replays the tour and ignores the flag.
- **The tour never creates or changes a Sticky Note or Meme Sticker.** The board starts empty, so the "drag" step points at the To Do column without adding a demo note.

## Considered Options

- **Fixed bottom dialog with a character** (prototype variant B and the face picture): prototyped and rejected in favor of the floating tooltip with no character.
- **Driver.js**: smaller and framework-agnostic, but it has no React API, so we would write the integration ourselves.
- **Onborda**: Next.js-only, with no confirmed React 19 support.
- **Hand-built overlay and spotlight**: rejected under ADR-0001.

## Consequences

- Joyride is a new runtime dependency. Its React peer range (`16.8 - 19`) covers the React 19.3.1 in use; recheck it on a React upgrade.
- Tour steps find their targets by selector, so the header, add form, columns and Meme Sticker button need stable hooks. Kibo Kanban columns accept no extra attributes, so the "drag" step relies on a selector for the first column.
- "Seen" is per browser, so a visitor on another device sees the tour again.
- The prototype is kept on the `prototype/welcome-tour` branch as the primary source.
