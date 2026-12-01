/**
 * Slides for /slides, built from the story page's content so the two never disagree.
 * Spec: docs/specs/2026-12-01-story-slides.md
 */
import { BUSINESS_CASE, EVIDENCE, HERO, PROBLEM, PROOF, REGULATION, Rich, TRACKS, WHY_NOW } from '../story-page/story-content';

export interface SlideItem {
  readonly title: string;
  readonly body: Rich;
  /** Short label shown as a badge, such as a proof point's status. */
  readonly tag?: string;
}

export interface Slide {
  readonly title: string;
  readonly kicker?: string;
  readonly lead?: Rich;
  readonly items?: readonly SlideItem[];
  /** Big-number tiles (evidence). */
  readonly figures?: readonly SlideItem[];
  readonly footnote?: Rich;
  /** The closing slide lists the sources. */
  readonly sources?: boolean;
}

export const SLIDES: readonly Slide[] = [
  { kicker: HERO.eyebrow, title: HERO.title, lead: HERO.lead },
  { title: 'The problem we are solving', items: PROBLEM.slice(0, 3) },
  { title: PROBLEM[3].title, lead: PROBLEM[3].body },
  { title: 'Why now', items: WHY_NOW },
  ...TRACKS.map(t => ({ title: t.title, lead: t.intro, items: t.points })),
  { title: 'Proof from this project', items: PROOF.map(p => ({ title: p.title, body: p.body, tag: p.status })) },
  {
    title: 'What the evidence says',
    lead: EVIDENCE.intro,
    figures: EVIDENCE.stats.map(s => ({ title: s.figure, body: s.body })),
    footnote: EVIDENCE.takeaway
  },
  { title: 'Fit with EU banking rules', items: REGULATION },
  { title: 'The business case', items: BUSINESS_CASE },
  { title: 'Sources', sources: true }
];
