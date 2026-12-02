# Business case figures for /story and /slides

Requirement IDs: CX-08 (hand-built baseline vs AI build).

Date: 2 December 2026. Replaces the placeholders on `/story` and `/slides` (spec: `2026-12-01-business-story-page.md`, `2026-12-01-story-slides.md`).

## Hand-built baseline: one custom field

Estimate by the project's architect and tech lead (Swapnil), for one Constellation custom field built by hand, up and running end to end, by someone who does not yet know the steps:

| Role | Time |
| --- | --- |
| Junior developer | 2 to 3 weeks |
| Senior developer | 1.5 weeks |
| Tech lead | 1 week |

The pages round this to "1 to 3 weeks per custom field". It is an estimate, not a measurement. Swapnil's hand build of the KvK number field will give a measured figure later.

## Measured AI build: Dutch IBAN field (PR #13)

From the project thread and GitHub timestamps (UTC):

| Step | Time |
| --- | --- |
| Request and plan | 1 Dec 23:37 |
| Go on the IBAN field | 23:46 |
| `DIXL_MediaCo_IBAN` published to Pega (after Swapnil's sign-in) | 23:54 |
| Spec, tests first, accessibility check, code review (2 findings fixed), `pnpm verify`, version 0.3.0, PR opened | 23:59 |
| Merged by Swapnil, 0.3.0 released to npm and deployed | 2 Dec 06:31 to 06:39 |
| "Display as: IBAN" set in Infinity Studio, field live in the case | about 08:52 |

Build time: about 13 minutes from the go, 22 minutes from the first request, so "under 30 minutes". The waits in between were for people (sign-in, merge, Studio change), not for the build. Two bugs found in live testing were each fixed within about 5 minutes of the report (PR #14, PR #15).

## This project so far

First commit 20 November 2026, today 2 December 2026: 13 days. Delivered: Pega case wired into Angular, the npm package with CI and automatic release, the six-step AI workflow, the bank-style text input override and the IBAN custom field.

## Derived figures

- "Four to eight custom fields a quarter": 13 weeks divided by 1.5 to 3 weeks per field (senior and junior developers new to custom fields; a tech lead at 1 week would do up to 13).
- "4-week pilot": our proposal, long enough to build one real journey both ways and compare.
