# Playful sticky-note look, defined as theme tokens in globals.css

The team chose a pastel "sticky-note" look for the **Sprint Board**: a thick dark outline and hard offset shadow on **Sticky Notes** and **Meme Stickers**, pastel notes that tilt slightly, and Fredoka for headings. The look lives as theme tokens in `app/globals.css` (`--outline`, `--note-1..3`, `--lane-edge-1..3`, `--shadow-hard`), not as a separate design-system package, which follows ADR-0001.

Three choices here are not obvious from the code:

- **Color follows column position, not column id.** The columns are placeholders until the real process is decided, so the 1st column is yellow, the 2nd pink, the 3rd mint, then the palette repeats. Nothing is stored on a **Sticky Note**, so ADR-0002's data is unchanged.
- **Fredoka loads from the Google Fonts CDN** with a `<link>` in `app/layout.tsx`, instead of `next/font/google`. The team asked to skip local installation.
- **The outline and hard shadow apply only to board pieces** plus the board's own Add button, not to every shared shadcn `Button` and `Card`. The primary color is yellow, so shared buttons are still on-palette.

## Considered Options

- **Neo-brutalist** (thick black borders, saturated colors, stacked lanes) and **gradient / glass** looks: prototyped and rejected in favor of the sticky-note look.
- **Outline and shadow on every shared `Button` and `Card`**: prototyped as a variant; kept as the fallback if future screens look out of step. It is a small CSS rule scoped to `[data-slot]` elements.
- **`next/font/google`**: self-hosts the font and avoids a third-party request, but it was not chosen because the team prefers the CDN.
- **Color by column id**: simpler, but a renamed or added column would lose its color.

## Consequences

- The page makes a runtime request to `fonts.googleapis.com`. Offline or blocked, headings fall back to Geist.
- Light only: the `.dark` token block was removed. The class-based `dark` variant stays so shadcn's `dark:` classes never fire from the OS color scheme.
- After three columns the palette repeats, so two columns can share a color.
- New board pieces must apply the outline and shadow classes themselves (`border-outline`, `shadow-hard`).
- The prototype variants are kept on the `prototype/playful-design` branch.
