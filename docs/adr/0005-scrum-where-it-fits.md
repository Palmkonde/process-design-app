# Scrum where it fits: Sprint Goal, user stories, value and effort, Sprint Planning

The kit is called an "Agile/Scrum Tool Kit", but its steps were Design Thinking with only the word "sprint" from Scrum, and the course grades how well the kit applies the theory from class (#50). We chose to put Scrum's own names and a few complementary practices into the steps that already do that work, instead of only describing the kit as a bridge from Design Thinking to Scrum. The team picked each piece by walking a throwaway prototype (`prototype/scrum-option-1`), with the evidence in `docs/research/scrum-in-the-kit.md`.

What changes:

- **Step 2 writes the Sprint Goal.** The same three fields now read "By the end of this sprint, [who] can [what] so that [why]". The "How might we" **Problem Statement** is gone: every place that showed it (steps 3 and 4, the **Summary File**) shows the **Sprint Goal** instead. There is one term, not two.
- **Step 4 writes each idea as a user story.** The **Detail Questions** become "As a…", "I want…", "so that… (how it helps reach the Sprint Goal)", and the story is read back as one sentence. Step 4 becomes "Write the Product Backlog".
- **Step 5 orders the Product Backlog by value and effort.** Rows are High, Mid and Low value. The columns are the **Sprint Backlog** (this sprint) and the **Product Backlog** (later). Each note gets an effort size: S, M or L, worth 1, 2 or 3 points. The team sets its capacity in points, and going over capacity only warns. Done still works, because the team decides.
- **Step 6 is named as Sprint Planning** ("who does what") and shows the Sprint Goal.

## Considered Options

- **Only describe the kit as a bridge** (option 2 in #50): honest, and the tagline already says it, but a visitor would meet no Scrum element on the steps.
- **MoSCoW on step 5** (Must / Should / Could): prototyped. Value and effort won, because effort plus capacity also teaches that a sprint has a limit. The DSDM Handbook, where MoSCoW comes from, also argues against the High/Mid/Low scale the grid already had.
- **A Definition of Done on step 6**: prototyped and left out to keep step 6 short. It already has owners and **Feelings**. Don't add it back without a new decision.
- **Writing the Sprint Goal after step 5**, from the chosen work: the research's advice, because the Scrum Guide says the Sprint Goal is "created during the Sprint Planning event". Not taken. The team wanted the goal in front of everyone from step 2 on, so that ideas and stories are written toward it.

## Consequences

- The Sprint Goal is set before the work is picked, which is earlier than Sprint Planning in the Scrum Guide. Say so in the presentation if asked: the team picks the goal first, then plans the work toward it.
- User stories, value and effort sizing are not in the Scrum Guide. They are complementary practices (XP for stories). Present them as practices Scrum wraps around ("Scrum wraps around existing practices"), not as Scrum itself.
- Effort sizes and capacity become part of step 5's **Answer**, so they are saved like every other Answer (ADR-0002) and appear in the Summary File.
- The steps belong to three owners (`docs/agents/ownership.md`), so the change is split into one ticket per step, each for that step's owner. Each owner updates their own `GLOSSARY.md` entries first.
