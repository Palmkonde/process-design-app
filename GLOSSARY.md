# Process Design

A tool to help people plan their sprint: they lay out the plan on a board and drag work around it.

## Language

**Sticky Note**:
A movable note holding a short text that a visitor writes, drags and deletes. On the **Sprint Board** it stands for one unit of work. On a **Process Step**'s page it stands for an idea or a problem, depending on the step, and the ones the visitor keeps are carried on to the next step. A **Ghost Note** that has been written on also becomes one, holding an answer to a **Detail Question**. On steps 1 and 3 a press anywhere on a note drags it, and double-clicking it edits its text.
_Avoid_: Card, task, story, ticket, idea

**Break the Ice**:
Step 0 on the **Process Step Bar**: a physical, offline icebreaker game, explained as a prompt on the page. One member describes a printed photo from the table out loud; another draws it from the description alone, in one minute. They compare the drawing to the photo, then repeat until everyone has described a photo. The page collects no **Answer**, so Done is always available. The tool does not time the minute itself yet; that is planned as the global **Timer**, not something on this page.
_Avoid_: Ice Breaking, Icebreaker game, warm-up activity

**Discover Problems**:
Step 1 on the **Process Step Bar**: the visitor names problems from daily life as **Sticky Notes** on a board with 4 **Quadrants**. A static prompt, "The thing I feel ..., in my daily life.", sits above the board, followed by a second line asking the visitor to pick just one Sticky Note to carry into **Set the Sprint Goal** (step 2) once they're done. Unlike step 3's canvas, this board has no drawing layer. The page has two phases. In Adding, the visitor adds, drags, edits and deletes notes, then clicks "Next: pick one" once a note has text. In Picking, a click on a note makes it the **Chosen Problem** and notes can't be dragged or edited; "Back to adding" returns to the board. Done sits in Picking and needs a **Chosen Problem**. Opening step 1 with a **Chosen Problem** saved opens it in Picking.
_Avoid_: Discovering Problems, Problem discovery, pain points

**Chosen Problem**:
The one **Sticky Note** on **Discover Problems** that the team carries into **Set the Sprint Goal**, picked in step 1's Picking phase. Clicking it again un-picks it; clicking another note moves the pick. It is part of step 1's **Answer**, kept like the notes. Deleting the note clears the pick. The **Summary File** marks it in step 1's list.
_Avoid_: Selected note, carried note, winner

**Quadrant**:
One of 4 labeled zones on the **Discover Problems** board: Bottleneck, Annoyance, Discomfort and Complication. The visitor can drag a **Sticky Note** between Quadrants to change which one it's in; nothing is stored about which Quadrant a note is in beyond its position.
_Avoid_: Zone, bucket, category

**Set the Sprint Goal**:
Step 2 on the **Process Step Bar**: the visitor fills in up to 3 fixed boxes — Who ("By the end of this sprint,"), What ("can") and Why ("so that"). Each box is a plain text box, not a **Sticky Note**: it cannot be dragged or added to, and any of the 3 can be left blank. Above the boxes, the page shows the **Chosen Problem** from step 1, read-only and always the current pick. With no pick, it says to pick one in step 1 and links there, and the boxes still work. Read together, they form the **Sprint Goal**, previewed under the boxes once any of them is filled.
_Avoid_: Defining the Problem, Problem definition

**Sprint Goal**:
The one objective this sprint commits to: step 2's **Answer** written out as one sentence, "By the end of this sprint, [who] can [what] so that [why]". A blank part is left out with its linking words; with all 3 blank there is no Sprint Goal. **Generate Ideas** (step 3), **Write the Product Backlog** (step 4) and **Plan the Sprint** (step 6) show it read-only near their titles, so the team keeps the goal in view. The **Summary File** writes it in step 2's section. All use the same wording.
_Avoid_: Objective, sprint target, team goal

**Generate Ideas**:
Step 3 on the **Process Step Bar**: the visitor writes ideas toward the **Sprint Goal** as **Sticky Notes** on a canvas, with a **Hint** to help and a marker to draw with.
_Avoid_: Ideate, brainstorming

**Write the Product Backlog**:
Step 4 on the **Process Step Bar**: each idea from step 3 is written as a **User Story**, by answering its **Detail Questions** on **Ghost Notes**.
_Avoid_: Detail the Ideas, refinement

**Order the Backlog**:
Step 5 on the **Process Step Bar**: the team sorts the **Product Backlog** on the **Priority Grid** by value, sizes each note's **Effort** and picks the **Sprint Backlog** within its **Capacity**.
_Avoid_: Prioritise, Order the Product Backlog

**Plan the Sprint**:
Step 6 on the **Process Step Bar**: each **Sprint Backlog** note gets an owner in an **Owner Lane**, and a **Feeling**.
_Avoid_: Assign Task, who does what

**Meme Sticker**:
A team picture placed freely on screen that people drag anywhere and delete. It is decoration, not work: it belongs to no column.
_Avoid_: Sticker, emoji, image, decoration

**Welcome Tour**:
A guided walkthrough of a page, shown to a first-time visitor: the rest of the screen dims while one part at a time is highlighted and explained in a short message. A step's tour teaches that step's idea first, in plain words, then only the parts of the screen that need it, and a message can show where its idea comes from ("Design Thinking", "Scrum" or "Used with Scrum"). It only looks and explains; it never changes an **Answer**. A visitor can step forward and back between parts, see how far along they are, and skip it at any time with "Skip tour". Finishing or skipping is remembered for that page only, per browser, so it does not start there again but does not affect any other page's tour. A **?** button next to the page's title replays it from its first part regardless. Originally for the **Sprint Board**; **Discover Problems** (step 1) and **Set the Sprint Goal** (step 2) were the first **Process Steps** to have one; **Generate Ideas** (step 3), **Write the Product Backlog** (step 4), **Order the Backlog** (step 5) and **Plan the Sprint** (step 6) each have their own too. Step 4's is shorter when no ideas were carried in from step 3, since there are no chips or **Ghost Notes** to point at.
_Avoid_: Onboarding, tutorial, intro, walkthrough

**Process Step Bar**:
A row of seven numbered **Process Steps** (0 through 6) that a visitor moves through in order. They can go back to a step they have already reached, and reach the next step by clicking Done on the current one, but cannot skip ahead. The furthest step reached is kept like an **Answer**, so a reload does not lock a step again.
_Avoid_: Stepper, wizard, progress bar, timeline

**Process Step**:
One numbered stop on the **Process Step Bar**, with its own page and its own shape shown as its icon on the **Process Step Bar**. The visitor gives an **Answer** there. A step is done, current or locked. It is done when the visitor says so; for a step whose page collects an **Answer**, they can only say so once it has one. A step with no **Answer**, such as step 0, or whose answers are optional, such as step 4, can be marked done at any time. What a step's shape means, beyond being its icon, is not decided yet.
_Avoid_: Stage, milestone, phase, column

**Timer**:
A single countdown, shown once across the whole tool rather than once per **Process Step**, that floats near the top-right corner and can be dragged to any edge of the screen, where it snaps flush against it. It shows minutes:seconds, which the visitor can click and type over directly, and has 4 controls: Stop/Resume, +1 minute, +5 minutes, and one that resets it to the current **Process Step**'s default length. Each **Process Step**, including step 0, defaults to 5 minutes and stopped the first time the visitor opens it; after that its remaining time and whether it is running are kept like an **Answer**, so leaving the step and coming back shows it exactly as it was left.
_Avoid_: Countdown, clock, stopwatch

**Answer**:
What a visitor gives on a **Process Step**'s page. A visitor who goes back to an earlier step sees their **Answer** and can change it. Changing it does not erase the **Answers** on later steps.
_Avoid_: Response, input, submission

**Mission**:
A short sentence under a **Process Step**'s title saying what the step is for and what the visitor should do. It tells; the visitor does not type into it. Step 4 has one, asking the team to write each idea as a **User Story**, through its **Detail Questions**.
_Avoid_: Instructions, goal, description

**Hint**:
A short question on a **Process Step**'s page, picked at random each time the visitor opens it, that helps them think of an **Answer**, such as "What should the idea solve?". The visitor does not type into it. On step 3 they can click it to get another one, as many times as they want, never the same one twice in a row.
_Avoid_: Prompt, tip, placeholder

**Detail Question**:
One of 3 fixed questions the visitor answers about one **Sticky Note** carried in from step 3, each one part of its **User Story**: "As a… (who is it for?)", "I want… (what is it?)" and "so that… (how does it help reach the Sprint Goal?)". Every carried-in **Sticky Note** gets the same list. Unlike a **Hint**, it is not random and the visitor does answer it, by writing on a **Ghost Note**. Answering is optional: the written notes are reminders for the team's discussion, and the visitor may leave any of them empty.
_Avoid_: Form field, prompt, input

**User Story**:
One idea read back as a sentence from its **Detail Question** answers: "As a [who], I want [what], so that [how it helps reach the **Sprint Goal**]". A blank part is left out with its linking words; with all 3 blank there is no User Story. Step 4 shows it on the idea's big note, and the **Summary File** lists each idea's.
_Avoid_: Story card, requirement, ticket

**Product Backlog**:
All the ideas carried in from step 3, each written on step 4 as a **User Story**: the work the team could do. On the **Priority Grid**, the column with this name holds the ones that stay in the backlog for later.
_Avoid_: Idea list, to-do list, Later

**Ghost Note**:
An empty, dashed note printed with one **Detail Question**, shown beside its **Sticky Note**. The visitor clicks it and writes straight on it, and it becomes a **Sticky Note** holding their answer. If they leave it empty it goes back to being a ghost.
_Avoid_: Placeholder, input box, form field

**Summary**:
The page at `/process/summary` that Done on step 6 opens. It starts with a clear "you're done" moment, then lists all their **Answers**: the same content as the **Summary File**, which it downloads with "Download Summary File". The visitor can go from it back to any step on the **Process Step Bar**, where every step shows as done and none as current. It is not a numbered step on the **Process Step Bar**, and it has no **Timer**. It also offers **Start New Workshop**.
_Avoid_: Result, review page, confirmation

**Start New Workshop**:
Clearing the last team's work from this browser so a new team starts fresh: every step's **Answer**, step 3's ink, the **Sprint Board**, the furthest step reached on the **Process Step Bar**, the **Timer** and its position on screen, and every **Welcome Tour**'s "seen" flag, so the new team gets the tours again. It then opens step 0. A confirmation comes first and offers to download the **Summary File**; Cancel changes nothing. Offered on the Landing Page when there is an **Unfinished Workshop**, and on the **Summary**.
_Avoid_: Reset, clear data, new session

**Unfinished Workshop**:
A workshop in this browser where at least one **Answer** (any step's, step 3's ink, or the **Sprint Board**) is not empty. A used **Timer**, its position, seen **Welcome Tours**, or the steps reached alone don't count. With one, the Landing Page offers Continue (keeping everything) and **Start New Workshop**; without one, just Start.
_Avoid_: Saved session, draft

**Summary File**:
A Markdown file the browser downloads when the visitor presses "Download Summary File" on the **Summary**. Done on step 6 no longer downloads it. It holds every step's **Answer**: the problems, the Sprint Goal, the ideas, each idea's **User Story**, the **Priority Grid**, and who does what with each **Feeling**. Unlike the **Summary**, it is a file to keep or share, not a page.
_Avoid_: Export, report, download

**Sprint Board**:
The board that holds **Sticky Notes** arranged in columns, where people drag a **Sticky Note** to show how its work is progressing.
_Avoid_: Kanban, task board

**Priority Grid**:
The board on step 5's page: three rows, High value, Mid value and Low value, by two columns, **Sprint Backlog** and **Product Backlog**. The visitor drags each idea detailed in step 4 (a **Sticky Note** from step 3) into one of the six boxes and gives it an **Effort** size. The visitor cannot add or delete a note here: that is done in step 3. Notes not placed yet wait in a tray above the grid. The step 5 **Answer** is which box every note sits in, every note's **Effort** and the team's **Capacity**.
_Avoid_: Matrix, quadrant, priority board

**Sprint Backlog**:
The **Priority Grid** column for what the team commits to this sprint. Only its notes go on to step 6.
_Avoid_: Now, sprint list

**Effort**:
A note's size on the **Priority Grid**: S, M or L, worth 1, 2 or 3 effort points. Every note starts at S, and clicking the size moves it to the next one.
_Avoid_: Estimate, story points, weight

**Capacity**:
How many **Effort** points the team can take on in this sprint, 8 until they change it. When the **Sprint Backlog** adds up to more, step 5 warns but does not stop Done: the team decides.
_Avoid_: Limit, budget, velocity

**Owner Lane**:
A column on step 6's page for one person, named when the team types them in. A **Sticky Note** dragged into it belongs to that person. Only the **Sprint Backlog** notes from the **Priority Grid** come to step 6; they wait in a tray until someone takes them.
_Avoid_: Assignee column, swimlane, person column

**Feeling**:
A meme picture the owner sticks on their **Sticky Note** on step 6 to show how they feel about that work, such as "Can't wait" or "Worried". Moving the note to another person clears it. Notes with a worried or unsure Feeling are listed under "Talk about these". Unlike a **Meme Sticker**, it belongs to one note.
_Avoid_: Mood, reaction, emoji, Meme Sticker
