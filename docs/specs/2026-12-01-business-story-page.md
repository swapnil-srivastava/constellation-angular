# Design: business story page ("Why AI for Pega")

Requirement IDs: CX-01, CX-02 (the live case the page links to), CX-03 and CX-09 (the AI workflow it describes)
Status: proposed by Claude 2026-12-01, building on Swapnil's request; awaiting Swapnil's approval
Scope: `apps/demo` and `vercel.json` only. No change to `packages/constellation-angular`.

## Why
Swapnil (2026-12-01): "Create a demo page in the deployed app, which can showcase to the business what we are trying to do and how AI can help Constellation development, but also how AI can benefit traditional Pega development. Research the justification of our approach." The audience is a Dutch bank: engineering lead, CTO and platform lead. The page sits next to the live case so the presenter can move from the story to the working case in one click.

## Goals
1. Tell the story in the framing of the earlier slide copy: problem, impact, affected users, solution intent.
2. Show how AI helps in two tracks: Constellation in Angular, and traditional Pega development (case design, rule and data-model authoring through the Pega MCP, testing, documentation, upgrades and migration, code review).
3. Back every claim about Pega, AI productivity and regulation with a numbered, linked source. No invented numbers.
4. Show the project's proof points with their real status (live, published, in progress).
5. Put `[placeholders]` where only Swapnil can supply a number (days spent, developer-weeks per journey, team size, baseline timing).
6. Meet the shell's own accessibility rules: one `h1`, landmarks, keyboard-reachable links, visible focus, `aria-current` on the active nav link, a page title per route.

## Non-goals
- Bank branding or a custom theme (later, per the 2026-11-22 design rule).
- Dutch translation.
- Any package change, new dependency or new font.

## Anti-goals
- Overclaiming: no "compliant with EAA/DORA" statements, no single cherry-picked productivity number. The page shows the range, including the METR slowdown.
- Anything that imitates a real bank's or Pega's branding.
- Breaking the live case flow or the `?caseType=` override on `/`.

## Approaches considered
- **A. New route `/story` in the demo app, content as typed data (chosen).** The live case moves unchanged into a `CasePageComponent` at `/`; `AppComponent` becomes a shell with a header nav and `<router-outlet>`. Content lives in `story-content.ts`, so a test can check that every citation points at a listed source and that placeholders render.
- B. Toggle a second "screen" inside `AppComponent` without the router. No shareable URL for the presenter, and it mixes two jobs in one component.
- C. A separate static HTML page in `public/`. Bypasses the app's tokens, tests and lint, so it would not follow the host app's own guidelines.

## Decisions (Claude's calls, open to change)
- Route paths: `/` (live case, unchanged behaviour) and `/story`. Route titles: "Live case · Constellation demo" and "Why AI for Pega · Constellation demo".
- Vercel needs an SPA rewrite so `/story` loads on a hard refresh: rewrite paths without a file extension to `/index.html`. `auth.html`, `sdk-config.json` and assets keep their extensions and are not rewritten.
- Citation links use `routerLink` with a fragment and router `anchorScrolling`, because a bare `href="#…"` resolves against `<base href="/">` and would leave `/story`.
- External links open in the same tab (no surprise new windows).
- Placeholders render in a `<mark>` with the visually hidden prefix "to be supplied:" so screen readers announce them.

## Sources (verified 2026-12-01)
1. Pega, Overview of Constellation SDKs (docs.pega.com): Angular, React and Web Components SDKs; SDKs suit organisations with their own design system and "willing to incur the increased costs associated with the project implementation and maintenance"; '26 standard support through 31 Jan 2028.
2. Pega press release, 24 Sep 2025: Infinity '25 GA; Blueprint agents for legacy analysis; design agents; developer assistant; Blueprint import autogenerates workflows, views and data models.
3. Pega press release, 8 Jun 2026: MCP support so Pega processes can be discovered and executed by authorised third-party agents including Anthropic Claude; MCP server in Infinity '26.
4. Pega docs, Developing applications with external agents: MCP server to build Rules from a development environment of your choice; plugin plus skills.
5. Peng et al. 2023 (arXiv 2302.06590): Copilot group 55.8% faster on one bounded JavaScript task.
6. Paradis et al. 2024 (arXiv 2410.12944): Google enterprise RCT, about 21% faster, wide confidence interval.
7. METR, July 2025: experienced open-source developers 19% slower with early-2025 tools; they believed they were 20% faster.
8. Google Cloud, 2025 DORA report announcement: 90% use AI at work, over 80% believe it raised productivity, 30% little or no trust in AI-generated code, platform quality correlates with AI value.
9. European Commission, European Accessibility Act page: banking services in scope. Directive (EU) 2019/882 applies from 28 June 2025.
10. EN 301 549 incorporates WCAG 2.1 AA (Level Access summary).
11. DORA, Regulation (EU) 2022/2554, applies from 17 Jan 2025: ICT risk management and third-party risk (EIOPA page, EUR-Lex).

## Acceptance tests
`story-page.component.spec.ts`
- [ ] Renders one `h1` and the problem, why-now, two AI tracks, proof, evidence, regulation, business-case and sources sections, each with an `h2`.
- [ ] Every citation number in the content refers to a listed source, and every listed source has an https URL.
- [ ] Placeholders render as `<mark>` with the "to be supplied" prefix.
- [ ] Proof points show their status text (live, published, in progress).
- [ ] The evidence section shows both a speed-up and the METR slowdown.
- [ ] The call-to-action links to the live case at `/`.

`case-page.component.spec.ts`: the existing `AppComponent` tests, moved unchanged.

`app.component.spec.ts`
- [ ] Header has a nav with links to `/` and `/story`, and the active link has `aria-current="page"`.
- [ ] Renders a `router-outlet` inside `main`.

`pnpm verify` passes.
