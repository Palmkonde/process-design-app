# How much Scrum the kit teaches (issue #50)

Researched 2026-12-15. Question: should the "Agile/Scrum Tool Kit" (1) add Scrum where it fits (Sprint Goal from the "How might we", user stories on step 4, value vs effort or MoSCoW on step 5, Definition of Done on step 6), or (2) present itself as a bridge "from a fuzzy problem (Design Thinking) to a first sprint (Scrum)"? Step names and terms are from `GLOSSARY.md` and `docs/agents/ownership.md`.

Marking used below: **[Q]** = quoted from the source, **[P]** = my paraphrase of the source, **[2nd]** = only found in a secondary source. Scrum Guide quotes are from the HTML port of the November 2020 Guide, downloaded and checked word for word.

## 1. What I could and could not reach

| Source | Reached? | Where |
|---|---|---|
| **The Scrum Guide 2020**, Ken Schwaber & Jeff Sutherland (CC BY-SA 4.0) | Yes, primary. Full HTML text downloaded and searched. The page says it is "a direct port of the November 2020 version available as a PDF". | https://scrumguides.org/scrum-guide.html |
| Scrum Guide revision history (2020 changes) | Yes, primary, through a summarising fetch tool (short quotes only). | https://scrumguides.org/revisions.html |
| **DSDM Agile Project Framework Handbook**, ch. 10 "MoSCoW Prioritisation" (© Dynamic Systems Development Method Limited 2014; the DSDM Consortium is now the Agile Business Consortium) | Yes, primary. Full PDF downloaded from the owner's site and its text extracted. | https://www.agilebusiness.org/wp-content/uploads/2026/05/DSDM-Agile-Project-Framework-Handbook.pdf |
| Ron Jeffries, "Essential XP: Card, Conversation, Confirmation" (30 Aug 2001) | Yes, primary (one of the XP originators, on his own site). Read through a summarising fetch tool. | https://ronjeffries.com/xprog/articles/expcardconversationconfirmation/ |
| Mike Cohn / Mountain Goat Software, "User Stories" | Yes, primary for Cohn's template. The page has no byline; the site is Cohn's company. | https://www.mountaingoatsoftware.com/agile/user-stories |
| Kent Beck, *Extreme Programming Explained* (1999) | **No.** Book not reached. That user stories "originate in Extreme Programming" is only in search snippets of Mountain Goat material. **[2nd]** | not reached |
| Value vs effort (impact/effort) 2x2 | **No primary exists that I could find.** Search turned up only vendor/consultancy pages; Umbrex says its origin is unknown. **[2nd]** | e.g. https://umbrex.com/resources/frameworks/product-management-frameworks/value-vs-complexity-matrix/ |
| Stanford d.school, Design Thinking Bootleg page and "How Might We" page | Yes, primary (short pages). | https://dschool.stanford.edu/tools/design-thinking-bootleg , https://dschool.stanford.edu/resources/how-might-we-questions |
| IDEO.org Design Kit, "How Might We" | Not re-fetched; quoted from `docs/research/ideation-hints.md`, which reached it the same day. | https://www.designkit.org/methods/how-might-we.html |
| GV, "The Design Sprint" (Jake Knapp) | Yes, primary, but two sections of the page were elided by the fetch tool. | https://www.gv.com/sprint/ |
| Scrum.org blog, Dave West, "Product Discovery and Validation in Scrum" (12 Sep 2024) | Yes. Scrum.org is Schwaber's organisation, but a blog post is not the Guide, so I treat it as **secondary** on what Scrum is. | https://www.scrum.org/resources/blog/product-discovery-and-validation-scrum |
| IBM Enterprise Design Thinking (Hills) | **No.** The toolkit page returned 404. Not used. | — |
| Gartner and other "design thinking + agile" combinations | Not searched for; they are not originators of either method. | — |

## 2. What the Scrum Guide 2020 says

All **[Q]**, from https://scrumguides.org/scrum-guide.html.

**What Scrum leaves out on purpose.**
- "The Scrum framework is purposefully incomplete, only defining the parts required to implement Scrum theory." ... "Various processes, techniques and methods can be employed within the framework. Scrum wraps around existing practices or renders them unnecessary."
- "As Scrum is being used, patterns, processes, and insights that fit the Scrum framework as described in this document, may be found, applied and devised. Their description is beyond the purpose of the Scrum Guide because they are context sensitive and differ widely between Scrum uses."
- End Note: "The Scrum framework, as outlined herein, is immutable. While implementing only parts of Scrum is possible, the result is not Scrum. Scrum exists only in its entirety and functions well as a container for other techniques, methodologies, and practices."
- The 2020 revision notes say the version aimed "to bring Scrum back to being a minimally sufficient framework by removing or softening prescriptive language" (revisions page).

**Not in the Guide (confirmed by full-text search of the downloaded Guide).** The strings "user stor", "story", "estimat" and "MoSCoW" do not occur. "Value vs effort" does not occur. The nearest the Guide comes: refinement adds "details, such as a description, order, and size", and "The Developers who will be doing the work are responsible for the sizing." It names forecasting practices only as examples it does not require: "Various practices exist to forecast progress, like burn-downs, burn-ups, or cumulative flows. While proven useful, these do not replace the importance of empiricism."

**Product Backlog and who orders it.**
- "The Product Backlog is an emergent, ordered list of what is needed to improve the product. It is the single source of work undertaken by the Scrum Team."
- "The Product Owner is also accountable for effective Product Backlog management, which includes: Developing and explicitly communicating the Product Goal; Creating and clearly communicating Product Backlog items; Ordering Product Backlog items; and, Ensuring that the Product Backlog is transparent, visible and understood." ... "The Product Owner may do the above work or may delegate the responsibility to others. Regardless, the Product Owner remains accountable."
- "A Product Owner orders the work for a complex problem into a Product Backlog." (Scrum Definition)

**Product Backlog refinement.** "Product Backlog refinement is the act of breaking down and further defining Product Backlog items into smaller more precise items. This is an ongoing activity to add details, such as a description, order, and size. Attributes often vary with the domain of work. The Developers who will be doing the work are responsible for the sizing. The Product Owner may influence the Developers by helping them understand and select trade-offs."

**Product Goal (commitment for the Product Backlog).** "The Product Goal describes a future state of the product which can serve as a target for the Scrum Team to plan against. The Product Goal is in the Product Backlog. The rest of the Product Backlog emerges to define 'what' will fulfill the Product Goal." ... "The Product Goal is the long-term objective for the Scrum Team."

**Sprint Planning, three topics.**
- "Sprint Planning initiates the Sprint by laying out the work to be performed for the Sprint. This resulting plan is created by the collaborative work of the entire Scrum Team."
- "Topic One: Why is this Sprint valuable? The Product Owner proposes how the product could increase its value and utility in the current Sprint. The whole Scrum Team then collaborates to define a Sprint Goal that communicates why the Sprint is valuable to stakeholders. The Sprint Goal must be finalized prior to the end of Sprint Planning."
- "Topic Two: What can be Done this Sprint? Through discussion with the Product Owner, the Developers select items from the Product Backlog to include in the current Sprint. ... the more the Developers know about their past performance, their upcoming capacity, and their Definition of Done, the more confident they will be in their Sprint forecasts."
- "Topic Three: How will the chosen work get done? For each selected Product Backlog item, the Developers plan the work necessary to create an Increment that meets the Definition of Done. This is often done by decomposing Product Backlog items into smaller work items of one day or less. How this is done is at the sole discretion of the Developers."
- "The Sprint Goal, the Product Backlog items selected for the Sprint, plus the plan for delivering them are together referred to as the Sprint Backlog."

**Sprint Goal (commitment for the Sprint Backlog).** "The Sprint Goal is the single objective for the Sprint. Although the Sprint Goal is a commitment by the Developers, it provides flexibility in terms of the exact work needed to achieve it. The Sprint Goal also creates coherence and focus, encouraging the Scrum Team to work together rather than on separate initiatives. The Sprint Goal is created during the Sprint Planning event and then added to the Sprint Backlog."

**Sprint Backlog.** "The Sprint Backlog is composed of the Sprint Goal (why), the set of Product Backlog items selected for the Sprint (what), as well as an actionable plan for delivering the Increment (how). The Sprint Backlog is a plan by and for the Developers."

**Increment.** "An Increment is a concrete stepping stone toward the Product Goal. ... In order to provide value, the Increment must be usable." ... "Work cannot be considered part of an Increment unless it meets the Definition of Done."

**Definition of Done (commitment for the Increment).** "The Definition of Done is a formal description of the state of the Increment when it meets the quality measures required for the product. The moment a Product Backlog item meets the Definition of Done, an Increment is born." ... "If it is not an organizational standard, the Scrum Team must create a Definition of Done appropriate for the product."

**Who does what.** Scrum Teams "are also self-managing, meaning they internally decide who does what, when, and how." The 2020 revision notes: "the 2020 version emphasizes a self-managing Scrum Team, choosing who, how, and what to work on."

**Openness (a Scrum value).** "The Scrum Team and its stakeholders are open about the work and the challenges."

## 3. The complementary practices and who owns them

| Practice | Owner / origin | Scrum Guide? | Evidence |
|---|---|---|---|
| **User stories** | Extreme Programming. Ron Jeffries (XP co-originator): "User stories are written on cards", with Card, Conversation, Confirmation ("This component is the acceptance test") **[Q]**, citing *Extreme Programming Installed*. The "As a ..." template is popularised by Mike Cohn: "As a [type of user], I [need/want/am required] to [do something], so that [reason or benefit]." **[Q]**, and his page calls the template optional **[P]**. Kent Beck's 1999 book as first source: **[2nd]**, not verified. | No. Not in the Guide's text. It fits as a way to write a Product Backlog item's "description". | §1, §2 |
| **MoSCoW** | DSDM, now the Agile Business Consortium. "MoSCoW is a prioritisation technique for helping to understand and manage priorities." Must Have, Should Have, Could Have, "Won't Have this time"; Must Haves "provide the Minimum Usable SubseT (MUST) of requirements which the project guarantees to deliver"; "Levels of Must Have effort above 60% introduce a risk of failure" **[Q]**. | No. | DSDM Handbook ch. 10 |
| **Value vs effort 2x2** | No owner found. Vendor pages describe it; Umbrex says the origin is unknown **[2nd]**. | No, though both axes touch the Guide: value is the Product Owner's accountability, and size comes from the Developers in refinement. | §1 |
| **Definition of Done** | Scrum Guide. | **Yes**, one of the three commitments. | §2 |
| **Sprint Goal** | Scrum Guide. | **Yes**, a commitment, made in Sprint Planning Topic One. | §2 |

One finding bears directly on step 5. The DSDM Handbook argues against a High/Medium/Low scale, the one the **Priority Grid** uses: "The use of a simple high, medium or low classification is weaker because definitions of these priorities are missing or need to be defined. Nor does this categorization provide the business with a clear promise of what to expect. A categorisation with a single middle option, such as medium, also allows for indecision." **[Q]** It also prioritises per timebox: "At this point, the majority of requirements are Won't Have (for this Timebox)." **[Q]** "Won't Have this time" matches the Priority Grid's Later column closely.

## 4. Design Thinking sources and the bridge

- **d.school modes.** "There are five "modes" that we identify as components of design thinking: Empathize, Define, Ideate, Prototype, Test." **[Q]** (Bootleg page). Steps 1–3 line up with Empathize, Define and Ideate; step 4 is closest to describing a concept. **The kit has no Prototype or Test.**
- **What a "How might we" is for.** d.school: HMW questions "are a way to frame your ideation" and are "often used for launching brainstorm sessions because they help you look at your idea in new ways" **[Q]**. IDEO Design Kit: check "if it allows for a variety of solutions. If it doesn't, broaden it" **[Q]** (via `ideation-hints.md`). A HMW is deliberately a question that opens many solutions.
- **GV Design Sprint (Jake Knapp).** "a five-day process for answering critical business questions through design, prototyping, and testing ideas with customers" **[Q]**. Monday starts "at the end" by agreeing "to a long-term goal" **[Q]**, and Friday is "test it with real live humans" **[Q]**. The visible page does not mention Scrum. Its "sprint" is a design week, **not** a Scrum Sprint, so it is no first-party source for combining the two. It does show a goal being set before ideation, which is closer to a Product Goal than a Sprint Goal.
- **Scrum.org.** Dave West (2024): "Design Thinking and User Experience disciplines have influenced how Scrum Teams think about requirements." **[Q]** That is the only first-party-adjacent statement I found that links them, and it is a blog post **[2nd]**. Search snippets suggest more Scrum.org trainer posts treat Design Thinking as discovery that feeds the Product Backlog, but I did not read them **[2nd]**.
- **Bottom line on legitimacy.** The Guide sanctions combining in general terms ("Various processes, techniques and methods can be employed within the framework"; Scrum "functions well as a container for other techniques"). I found no originator text, from either side, that defines a specific DT-to-Scrum handoff. A "bridge" claim is therefore the kit's own design, backed by the Guide's general openness, not a named method.

### Is a "How might we" a valid Sprint Goal?

**Not as it stands. The Guide's wording points to the Product Goal instead.**

1. **Form.** A Sprint Goal is "the single objective for the Sprint" and "a commitment by the Developers". A HMW is a question built to keep "a variety of solutions" open (IDEO). A question is not an objective someone commits to. Rewriting it as a statement fixes the form ("Make [Action] for [Audience] so they can [Goal]"), and the Guide sets no format.
2. **Timing.** The Sprint Goal "is created during the Sprint Planning event" and "communicates why the Sprint is valuable". In the kit the HMW is written on step 2, before any idea exists (step 3) or is chosen for Now (step 5). A goal written before the selection cannot say why *these* items are valuable. It can only say why the whole effort is.
3. **Scope.** "a future state of the product which can serve as a target for the Scrum Team to plan against" and "the long-term objective" (Product Goal) fit a HMW better, because the HMW outlives any single sprint and the ideas emerge "to define 'what' will fulfill" it.
4. **What still fits.** The Sprint Goal "provides flexibility in terms of the exact work needed to achieve it". A HMW has that openness. So the HMW is a good *source* for a Sprint Goal written after step 5: one sentence saying what the Now items together achieve toward the HMW.

## 5. Step-by-step mapping

| Step | What the visitor does | Scrum Guide element | Fit |
|---|---|---|---|
| 0 Ice Breaking | Offline drawing game | None. It can at most be said to support the Scrum values ("Openness, Respect"). | Not Scrum, and needs no Scrum label. |
| 1 Discovering Problems | Problems on Sticky Notes in 4 Quadrants; one becomes the Chosen Problem | None. The Guide does not define discovery. DT "Empathize" (self-reflection rather than user research). | Design Thinking. |
| 2 Defining the Problem | "How might we [Action] for [Audience] to [Goal]" | Closest: **Product Goal** (§4). Not a Sprint Goal (§4). | DT "Define". Could be named a Product Goal. |
| 3 Ideate | Ideas as Sticky Notes, Hints | Ideas are candidate **Product Backlog items** ("Creating and clearly communicating Product Backlog items" is a Product Owner accountability). | DT "Ideate". Its output is backlog material. |
| 4 Detail the Ideas | "What is this?", "How does it solve the problem?" | **Product Backlog refinement**: "add details, such as a description, order, and size". "What is this?" is the description. Size is missing. | Partial refinement. User stories would be a complementary format here, not a Guide requirement. |
| 5 Prioritise | Priority Grid High/Mid/Low × Now/Later | **Ordering** the Product Backlog, plus **Sprint Planning Topic Two** (select items for this Sprint = Now). Missing: a single order (the Guide says "ordered list"), capacity, and **Topic One / Sprint Goal**. | Strongest Scrum step. Now ≈ selected items. Later ≈ the rest of the Product Backlog. |
| 6 Assign Task | Each Now note gets an owner in an Owner Lane, and a Feeling | **Sprint Planning Topic Three** (how), backed by "internally decide who does what". The "Talk about these" list fits the Openness value. Missing: **Definition of Done**, breaking work into "one day or less". | Partial Sprint Backlog. Feeling is not a Scrum element. |
| Summary File | Markdown of every Answer | Nearest: **Sprint Backlog** ("Sprint Goal (why) ... items selected (what) ... actionable plan (how)"), minus the Sprint Goal. Not an Increment, which "must be usable". | A plan, not a deliverable. |

Not covered by any step, which is correct for a "to a first sprint" scope: Daily Scrum, Sprint Review, Sprint Retrospective, Increment, Sprint length ("one month or less"). The kit also has no Product Owner, Scrum Master or Developer accountabilities. That matters for labels: in Scrum, ordering is the Product Owner's accountability, while in the kit the whole group orders.

## 6. Option 1 vs option 2 vs a minimal hybrid

Each element of option 1, classified:

| Option 1 element | Scrum Guide or complementary? | Problem found |
|---|---|---|
| HMW → Sprint Goal | Guide element (Sprint Goal) | Mapped to the wrong step and artifact. The HMW is a Product Goal candidate. A Sprint Goal belongs after selection (§4). |
| User stories on step 4 | Complementary (XP; Jeffries, Cohn) | Not Scrum, so it adds format but no Scrum Guide element. It duplicates the "What is this?" Detail Question. |
| Value vs effort on step 5 | Complementary, no owner found | No primary source to cite. Effort (size) is Developer work the kit does not support yet. |
| MoSCoW on step 5 | Complementary (DSDM / Agile Business Consortium) | Well sourced, and its own handbook criticises the current High/Mid/Low. But it is DSDM, not Scrum. |
| Definition of Done on step 6 | Guide element (commitment) | None. The Guide says the team "must create" one when there is no organisational standard. |

Which Scrum Guide elements a visitor would **see named** on the page:

| Scrum Guide element | Today | Option 1 | Option 2 (bridge wording only) | Minimal hybrid |
|---|---|---|---|---|
| Sprint (word) | Yes | Yes | Yes | Yes |
| Product Goal | – | – | – | Yes: step 2's HMW, if labelled |
| Product Backlog | – | – | – | Yes: steps 3–5 (ideas, Later) |
| Refinement | – | (implied by user stories) | – | Optional: step 4 label |
| Ordering | – (High/Mid/Low) | Yes (value/effort or MoSCoW) | – | – (keep grid) |
| Sprint Planning topics | – | – | – | Yes: steps 5–6 named as Topics Two/Three |
| Sprint Goal | – | Yes, but misplaced on step 2 | – | Yes: one sentence on step 5 or 6, after Now |
| Sprint Backlog | – | – | – | Yes: Now column + owners, Summary File |
| Definition of Done | – | Yes | – | Yes: step 6 |
| Increment | – | – | – | – |
| Non-Scrum extras | – | user stories, value/effort or MoSCoW | DT named explicitly | – |

**Evidence-based reading.**
- **Option 1** adds two Guide elements (Sprint Goal, DoD) and two or three practices the Guide does not contain. One of those has no traceable owner. It puts the Sprint Goal where the Guide's definition does not fit. It makes the kit look more "Scrum" without making it more Scrum-Guide-accurate.
- **Option 2** is honest and cheap. The landing page already says "Go from a fuzzy problem to a first sprint" (`process-design-demo/app/page.tsx`). It fits the End Note: since "implementing only parts of Scrum ... is not Scrum", the kit should not claim to *be* Scrum. But it makes **no** extra Scrum element visible, so it does not answer the issue's worry that a visitor meets only the word "sprint".
- **Minimal hybrid**: option 2's wording, plus Sprint Goal and Definition of Done (the two missing Guide commitments that belong to the first sprint), plus naming Product Backlog and Sprint Backlog on steps 5–6, and optionally Product Goal on step 2. It makes the most Scrum Guide elements visible, and each one comes with a Guide quote to defend it. It needs no complementary practice and does not misplace the Sprint Goal. Cost: one new text field (Sprint Goal), one checklist or field (DoD), and label changes.
- Separate from the Scrum question: if the team keeps High/Mid/Low, the DSDM critique is worth knowing. MoSCoW is the sourced alternative, but adopting it means teaching DSDM, not Scrum.

## 7. Assignment criteria

Not in the repo yet — to be filled in from the course's criteria.

## 8. Caveats

- **Secondary only:** Beck's 1999 book as the origin of user stories; who invented the value vs effort matrix (no answer found); Scrum.org trainer posts on Design Thinking feeding the backlog.
- **Summarising fetch tool:** the revisions page, Jeffries, Cohn, d.school, GV and Scrum.org pages were read through a tool that limits quote length. Their quotes are exact but short, and two GV sections were elided. The Scrum Guide and DSDM Handbook were read in full text.
- **GV's "sprint" is not a Scrum Sprint.** Do not cite GV as evidence that Design Thinking and Scrum are combined.
- **Roles.** Labelling steps with Scrum artifacts while the kit has no Product Owner could teach that "the team orders the backlog". The Guide says the Product Owner "remains accountable" for ordering. A one-line note on step 5 would cover this.
- **Topic order.** The Guide numbers the Sprint Planning topics but does not say they must run in that order. Putting the Sprint Goal after selection (step 5/6) is my reading of "communicates why the Sprint is valuable", not a rule in the Guide.
- Nothing here was tested with visitors or checked against the course's criteria (§7).
