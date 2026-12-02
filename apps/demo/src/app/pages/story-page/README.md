# Story page (`/story`, "Why AI for Pega")

The business story behind the live case, for stakeholders: the problem, why now, how AI helps Constellation-in-Angular and traditional Pega development, proof from this project, the evidence, the fit with EU banking rules and the business case. Spec: `docs/specs/2026-12-01-business-story-page.md`.

- All copy is in `story-content.ts`. Text is a list of parts: plain strings, `{ cite: n }` for a numbered source and `{ placeholder: '…' }` for a missing number. Since 2 Dec 2026 every figure is filled in (see `docs/specs/2026-12-02-business-case-figures.md`) and the tests fail on any placeholder.
- Every figure needs a source in `SOURCES`. The spec test fails if a citation points at a missing source.
- `rich-text.component.ts` renders the parts without `innerHTML`. Citations link to `#source-n` through the router, because a bare `#` link resolves against `<base href="/">` and leaves the page.
- Placeholders render as `<mark>` with a visually hidden "to be supplied:" prefix.
- Styles use `--mat-sys-*` tokens only.
