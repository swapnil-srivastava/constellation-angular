# Design: slide view of the story page

Requirement IDs: as `2026-12-01-business-story-page.md`
Status: Swapnil asked for it on 2026-12-01 ("Can we create a slides on the website itself"). Claude made the design calls below.
Scope: `apps/demo` only. No change to `packages/constellation-angular`.

## Why
Swapnil presents the story to a Dutch bank. A deck inside the live app means one link for slides and the live case, with no separate PowerPoint drifting from the page.

## Goals
1. Add a `/slides` route with one slide per story section, generated from `story-content.ts`, so the page and the deck never disagree.
2. Make it presenter-friendly: arrow keys, Page Up/Down, Home and End, Previous and Next buttons, a "3 of 12" counter, full screen, and a deep link per slide (`/slides/3`).
3. Keep the shell's accessibility rules: each slide is a screen with one `h1`. Entering the deck moves focus to that `h1`; moving between slides leaves focus on the control used and announces the new slide in a polite live region. All controls are real buttons, the controls stay in view (sticky), Page Up/Down, Home and End page only when the slide fits on screen (otherwise they scroll), and nothing depends on colour alone.

## Revision 2 (2026-12-01): make the deck convincing
Swapnil asked: "Make the slides more presentable ... act like a person who is viewing this slide from the demo and are you convinced?" Reviewed as the bank's CTO, version 1 was not convincing: topic titles instead of claims, 50 to 70 words per card (the room reads instead of listening), half-empty slides inside app chrome, no picture of the approach, and the deck ended on a source list instead of an ask.

Changes:
- **Claim titles.** Every slide title states its point ("Every new journey is hand-built Angular work today"), so the deck reads as an argument from titles alone.
- **Slide copy is condensed from the story, not reused verbatim.** Each card body is at most 25 words. Facts, figures, citations and placeholders still come only from `story-content.ts` and its `SOURCES`; no new figure without a source.
- **Narrative:** title, problem, proposal, why now, track 1, track 2, proof, evidence, EU rules, business case, the ask, sources (12).
- **16:9 stage.** Each slide is a 16:9 frame that scales its type with its own width (container query units), so it looks the same on a laptop, a projector and in full screen. Below 700px wide it falls back to normal flow.
- **Layouts per slide:** title, cards, flow (numbered steps joined by arrows), figures (big numbers), and ask. The proof slide links to the live case, so the presenter can switch to the demo from the slide.
- **Presenter key:** F toggles full screen.

## Non-goals
- Speaker notes, transitions, PDF or PPTX export (the browser can print to PDF).
- New facts. Slides condense story content and cite the same sources.

## Approaches considered
- **A. A slides route rendering the same content data (chosen).** One source of truth, the same tests and tokens.
- B. An Artifact or PowerPoint deck. It sits outside the app, so it drifts from the page and can't show the live case beside it.
- C. A CSS scroll-snap mode on the story page. Cheap, but no deep links per slide, and keyboard paging fights normal scrolling.

## Decisions (Claude's calls)
- Slides, in order: see Revision 2 (12 slides).
- Citation numbers stay on slides but are not links, because the sources have their own final slide. The story page keeps its links.
- Slide changes use `replaceUrl`, so the browser Back button leaves the deck instead of stepping through every slide.
- An out-of-range slide number shows the nearest valid slide.
- The header nav gets a "Slides" link, and the story page gets a "Present as slides" button.

## Acceptance tests
- [ ] `/slides` shows slide 1 with its `h1` and "1 of 12".
- [ ] Every slide citation is in `SOURCES`, every card body is at most 25 words, and the second-to-last slide is the ask.
- [ ] No slide overflows its 16:9 frame at 1280x720, 1440x900 and 1920x1080.
- [ ] F toggles full screen; it is ignored with modifier keys and in form fields.
- [ ] `/slides/3` shows slide 3, and `/slides/99` shows the last slide.
- [ ] Next and Previous change the slide; Previous is marked disabled (aria-disabled, so focus is not lost) on the first and Next on the last.
- [ ] ArrowRight and ArrowLeft change the slide; Home and End jump to the first and last.
- [ ] Citations on slides are not links, and placeholders are still marked.
- [ ] The sources slide links every source.
- [ ] The header has a "Slides" link.
- [ ] `pnpm verify` passes.
