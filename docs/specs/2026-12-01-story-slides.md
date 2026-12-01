# Design: slide view of the story page

Requirement IDs: as `2026-12-01-business-story-page.md`
Status: Swapnil asked for it on 2026-12-01 ("Can we create a slides on the website itself"). Claude made the design calls below.
Scope: `apps/demo` only. No change to `packages/constellation-angular`.

## Why
Swapnil presents the story to a Dutch bank. A deck inside the live app means one link for slides and the live case, with no separate PowerPoint drifting from the page.

## Goals
1. Add a `/slides` route with one slide per story section, generated from `story-content.ts`, so the page and the deck never disagree.
2. Make it presenter-friendly: arrow keys, Page Up/Down, Home and End, Previous and Next buttons, a "3 of 11" counter, full screen, and a deep link per slide (`/slides/3`).
3. Keep the shell's accessibility rules: each slide is a screen with one `h1`. Entering the deck moves focus to that `h1`; moving between slides leaves focus on the control used and announces the new slide in a polite live region. All controls are real buttons, the controls stay in view (sticky), Page Up/Down, Home and End page only when the slide fits on screen (otherwise they scroll), and nothing depends on colour alone.

## Non-goals
- Speaker notes, transitions, PDF or PPTX export (the browser can print to PDF).
- New copy. Every slide reuses story content and its sources.

## Approaches considered
- **A. A slides route rendering the same content data (chosen).** One source of truth, the same tests and tokens.
- B. An Artifact or PowerPoint deck. It sits outside the app, so it drifts from the page and can't show the live case beside it.
- C. A CSS scroll-snap mode on the story page. Cheap, but no deep links per slide, and keyboard paging fights normal scrolling.

## Decisions (Claude's calls)
- Slides, in order: title, problem, what we intend, why now, track 1, track 2, proof, evidence, EU rules, business case, sources (11).
- Citation numbers stay on slides but are not links, because the sources have their own final slide. The story page keeps its links.
- Slide changes use `replaceUrl`, so the browser Back button leaves the deck instead of stepping through every slide.
- An out-of-range slide number shows the nearest valid slide.
- The header nav gets a "Slides" link, and the story page gets a "Present as slides" button.

## Acceptance tests
- [ ] `/slides` shows slide 1 with its `h1` and "1 of 11".
- [ ] `/slides/3` shows slide 3, and `/slides/99` shows the last slide.
- [ ] Next and Previous change the slide; Previous is marked disabled (aria-disabled, so focus is not lost) on the first and Next on the last.
- [ ] ArrowRight and ArrowLeft change the slide; Home and End jump to the first and last.
- [ ] Citations on slides are not links, and placeholders are still marked.
- [ ] The sources slide links every source.
- [ ] The header has a "Slides" link.
- [ ] `pnpm verify` passes.
