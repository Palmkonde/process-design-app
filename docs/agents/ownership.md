# Step Ownership

The **Process Step Bar**'s 7 **Process Steps** (0 through 6), already agreed on paper and in meetings, are split across 3 people who work on their own range independently for now.

| Step | Name | Shape | Owner |
| --- | --- | --- | --- |
| 0 | Break the Ice | star | Eng |
| 1 | Discover Problems | open_triangle (left) + close_triangle (right) | Eng |
| 2 | Set the Sprint Goal | square | Eng |
| 3 | Generate Ideas | open_triangle | Palm |
| 4 | Write the Product Backlog | circle | Palm |
| 5 | Order the Backlog | square + close_triangle | Soda |
| 6 | Plan the Sprint | star | Soda |

What a step's shape means, beyond being its icon on the **Process Step Bar**, is not decided yet.

## Common characteristics (every step)

- A visitor can revisit any earlier step and change it (see **Answer** in `GLOSSARY.md`).
- A single **Timer**, controlled by the visitor, is shared across the whole bar rather than belonging to any one step. Each step defaults to 5 minutes.

## Working agreement

- Eng, Palm and Soda each write the glossary entry for a step in the root `GLOSSARY.md` before implementing it, matching this repo's existing `docs(domain): ...` then `feat: ...` commit pattern.
- This is a single-context repo (see `domain.md`): there is no per-owner glossary file. All step terms go into the one shared `GLOSSARY.md`, even though each owner writes their own steps independently.
