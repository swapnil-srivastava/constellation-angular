/**
 * Slides for /slides: the story page condensed into a 12-slide argument.
 * Spec: docs/specs/2026-12-01-story-slides.md (Revision 2)
 *
 * Rules: every title states the slide's point; card bodies stay at or under 25 words; facts, citations and
 * placeholders come only from story-content.ts and its SOURCES. Do not add a figure without a source.
 */
import { PACKAGE_VERSION, Rich } from '../story-page/story-content';

export interface SlideItem {
  readonly title: Rich;
  readonly body?: Rich;
  /** Short label shown as a badge, such as a proof point's status. */
  readonly tag?: string;
}

export type SlideLayout = 'title' | 'cards' | 'flow' | 'figures' | 'ask' | 'sources';

export interface Slide {
  readonly layout: SlideLayout;
  /** Plain text: it is also announced to screen readers when the slide changes. */
  readonly title: string;
  readonly kicker?: string;
  readonly lead?: Rich;
  readonly items?: readonly SlideItem[];
  readonly footnote?: Rich;
  /** A call to action on the slide itself, such as switching to the live case. */
  readonly link?: { readonly label: string; readonly href: string };
}

export const SLIDES: readonly Slide[] = [
  {
    layout: 'title',
    kicker: 'Why AI for Pega',
    title: 'Constellation journeys in your Angular front end, built by governed AI',
    lead: ['Keep your Angular stack. Let Pega drive the journey. Let AI agents do the integration work.']
  },
  {
    layout: 'cards',
    kicker: 'The problem',
    title: 'Every new Constellation journey is hand-built Angular work today',
    items: [
      {
        title: ['Constellation is React-first'],
        body: ["Angular teams reach it through Pega's Angular SDK, which Pega says brings higher implementation and maintenance costs.", { cite: 1 }]
      },
      {
        title: ['1 to 3 weeks per custom field'],
        body: ['By hand: about 1 week for a tech lead, 1.5 for a senior and 2 to 3 for a junior developer.', { cite: 16 }]
      },
      {
        title: ['Delivery waits on a few people'],
        body: ['At that pace a senior or junior developer ships four to eight fields a quarter, and every new journey queues behind them.']
      }
    ]
  },
  {
    layout: 'flow',
    kicker: 'Our proposal',
    title: 'Pega designs the case, Angular renders it, AI builds the rest',
    items: [
      { title: ['Pega'], body: ['Stays the system of record: case lifecycle, stages, views, data and rules.'] },
      { title: ['Angular'], body: ["One reusable package renders any case through Pega's Angular SDK, in the bank's own design system."] },
      { title: ['Governed AI'], body: ['Agents build custom fields with a spec, tests, an accessibility check and a review, so journeys ship in days, not months.'] }
    ]
  },
  {
    layout: 'cards',
    kicker: 'Why now',
    title: 'Pega now supports exactly this route',
    items: [
      { title: ['Angular is supported'], body: ["Pega's Angular SDK for Infinity '26 is in standard support through 31 January 2028.", { cite: 1 }], tag: "Infinity '26" },
      { title: ['AI is in the platform'], body: ['Importing a Blueprint generates workflows, views and data models, and agents analyse legacy assets.', { cite: 2 }], tag: "Infinity '25" },
      {
        title: ['Outside agents are welcome'],
        body: ['Open MCP support lets authorised agents, including ones built on Claude, run Pega processes and author rules.', { cite: 3 }, { cite: 4 }],
        tag: "Infinity '26"
      }
    ]
  },
  {
    layout: 'flow',
    kicker: 'Track 1: Constellation in Angular',
    title: 'From a Pega case type to a tested Angular screen in four steps',
    items: [
      { title: ['Design in Pega'], body: ['Lifecycle, stages and views, with Blueprint and the Pega MCP.', { cite: 2 }, { cite: 4 }] },
      { title: ['Render in Angular'], body: ['The package starts the case. Styling and content come from Pega, not hand-written screens.'] },
      { title: ['AI builds custom fields'], body: ['Spec, tests, component, accessibility check, verified build and code review. Example: a KvK number field.'] },
      { title: ['CI releases'], body: ['Merging a version bump publishes the package. Nobody publishes by hand.'] }
    ]
  },
  {
    layout: 'cards',
    kicker: 'Track 2: traditional Pega development',
    title: 'The same agents speed up classic Pega work',
    items: [
      { title: ['Case and data design'], body: ['Blueprint proposes workflows, data models and personas for experts to review.', { cite: 2 }] },
      { title: ['Rule authoring'], body: ["Pega's MCP server lets an agent author rules from the developer's own tools.", { cite: 4 }] },
      { title: ['Testing'], body: ['Agents draft test scenarios and edge cases from the case design.'] },
      { title: ['Documentation'], body: ['Case-type docs and handover notes stay in step with the rules.'] },
      { title: ['Upgrades and migration'], body: ['Agents analyse legacy documents, diagrams, data and code to carry functionality forward.', { cite: 2 }] },
      { title: ['Code review'], body: ['Every change gets an automated correctness and security review before a person approves it.'] }
    ]
  },
  {
    layout: 'cards',
    kicker: 'Proof from this project',
    title: 'It already works: a Dutch business account case runs live in Angular',
    items: [
      { title: ['Business Account Opening'], body: ['Built in Pega, rendered live in this Angular app.'], tag: 'Live' },
      { title: ['Reusable Angular package'], body: [`Version ${PACKAGE_VERSION} on npm, tested on every change, released automatically.`], tag: 'Published' },
      { title: ['Six-step AI workflow'], body: ['Spec, tests, accessibility, verify, review, release. These slides were built with it.'], tag: 'In use' },
      { title: ['Custom IBAN field'], body: ['Built by AI in under 30 minutes, published to Pega, live in the case. By hand: 1 to 3 weeks.', { cite: 14 }, { cite: 16 }], tag: 'Live' }
    ],
    link: { label: 'Show the live case', href: '/' }
  },
  {
    layout: 'figures',
    kicker: 'What the evidence says',
    title: 'AI speeds up delivery only inside a good process',
    items: [
      { title: ['55.8% faster'], body: ['One bounded task in a controlled experiment.', { cite: 5 }] },
      { title: ['About 21% faster'], body: ['Google engineers, enterprise task, randomised controlled trial.', { cite: 6 }] },
      { title: ['19% slower'], body: ['Experienced developers in mature codebases, who believed they were faster.', { cite: 7 }] },
      { title: ['30% barely trust AI code'], body: ['They report little or no trust, though 90% of technology professionals use AI at work.', { cite: 8 }] }
    ],
    footnote: ['DORA 2025 calls AI an amplifier of the delivery system around it.', { cite: 8 }, ' So we built the system first: tests, accessibility checks, verification and review.']
  },
  {
    layout: 'cards',
    kicker: 'EU banking rules',
    title: 'Built to produce the evidence EU regulators ask for',
    items: [
      {
        title: ['European Accessibility Act'],
        body: ['Applies to consumer banking since 28 June 2025, via WCAG 2.1 AA.', { cite: 9 }, { cite: 10 }, { cite: 11 }, ' Every field gets an accessibility review before it ships.']
      },
      {
        title: ['DORA'],
        body: ['Applies since 17 January 2025, including ICT third-party risk.', { cite: 12 }, ' Every change has a spec, tests, a review and a CI record.']
      },
      {
        title: ['What we do not claim'],
        body: ["The workflow does not make a bank compliant. It produces evidence the bank's own compliance process can assess."]
      }
    ]
  },
  {
    layout: 'figures',
    kicker: 'The business case',
    title: 'From weeks per custom field by hand to minutes with AI',
    items: [
      { title: ['1 to 3 weeks'], body: ['Today: one custom field built by hand, from tech lead to junior developer.', { cite: 16 }] },
      { title: ['Under 30 minutes'], body: ['With AI agents: build time for the Dutch IBAN field, from request to reviewed pull request and Pega publish.', { cite: 14 }] },
      { title: ['13 days'], body: ['This project so far: Pega case, Angular package, CI, workflow, a text input override and a custom field.', { cite: 15 }] }
    ]
  },
  {
    layout: 'ask',
    kicker: 'Our ask',
    title: 'A pilot on one real journey, measured against today',
    items: [
      { title: ['Pick one journey'], body: ['For example KYC onboarding.'] },
      { title: ['Measure it'], body: ['Against the same hand-built baseline, over 4 weeks.'] },
      { title: ['Decide on the numbers'], body: ['Scale it up if the baseline is beaten, stop if it is not.'] }
    ]
  },
  { layout: 'sources', title: 'Sources' }
];
