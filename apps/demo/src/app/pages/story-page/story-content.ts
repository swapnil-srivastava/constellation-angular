/**
 * Content for the "Why AI for Pega" page. Spec: docs/specs/2026-12-01-business-story-page.md
 *
 * Text is a list of parts so the template can render citations and placeholders without innerHTML:
 * - a string is plain text
 * - { cite: n } is a reference to SOURCES entry n
 * - { placeholder: '…' } marks a missing number; none may ship (the page and slide tests fail on any placeholder)
 * Every source was checked on 2026-12-01. Do not add a figure without a source.
 */

export interface Source {
  readonly id: number;
  readonly title: string;
  readonly publisher: string;
  readonly date: string;
  readonly url: string;
}

export type Part = string | { readonly cite: number } | { readonly placeholder: string };
export type Rich = readonly Part[];

export interface Point {
  readonly title: string;
  readonly body: Rich;
}

export interface ProofPoint extends Point {
  readonly status: 'Live' | 'Published' | 'In use' | 'In progress';
  readonly link?: { readonly label: string; readonly href: string };
}

export interface Track {
  readonly title: string;
  readonly intro: Rich;
  readonly points: readonly Point[];
}

export const SOURCES: readonly Source[] = [
  {
    id: 1,
    title: 'Overview of Constellation SDKs',
    publisher: 'Pega documentation',
    date: 'updated 27 Oct 2026',
    url: 'https://docs.pega.com/bundle/constellation-sdk/page/constellation-sdks/sdks/constellation-sdks.html'
  },
  {
    id: 2,
    title: "Pega Launches Industry's First Agentic Enterprise Transformation Platform (Pega Infinity '25)",
    publisher: 'Pegasystems press release',
    date: '24 Sep 2025',
    url: 'https://www.pega.com/about/news/press-releases/pega-launches-industrys-first-agentic-enterprise-transformation-platform'
  },
  {
    id: 3,
    title: 'Pega Powers AI Agents to Reliably Drive Mission-Critical Work',
    publisher: 'Pegasystems press release',
    date: '8 Jun 2026',
    url: 'https://www.pega.com/about/news/press-releases/pega-powers-ai-agents-reliably-drive-mission-critical-work'
  },
  {
    id: 4,
    title: 'Developing applications with external agents',
    publisher: "Pega documentation, Pega Infinity '26",
    date: 'updated 26 Aug 2026',
    url: 'https://docs.pega.com/bundle/common-data-model/page/platform/gen-ai/building-pega-through-mcp.html'
  },
  {
    id: 5,
    title: 'The Impact of AI on Developer Productivity: Evidence from GitHub Copilot (Peng et al.)',
    publisher: 'arXiv 2302.06590',
    date: 'Feb 2023',
    url: 'https://arxiv.org/abs/2302.06590'
  },
  {
    id: 6,
    title: 'How much does AI impact development speed? An enterprise-based randomized controlled trial (Paradis et al., Google)',
    publisher: 'arXiv 2410.12944',
    date: 'Oct 2024',
    url: 'https://arxiv.org/abs/2410.12944'
  },
  {
    id: 7,
    title: 'Measuring the Impact of Early-2025 AI on Experienced Open-Source Developer Productivity',
    publisher: 'METR',
    date: '10 Jul 2025',
    url: 'https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/'
  },
  {
    id: 8,
    title: 'Announcing the 2025 DORA Report: State of AI-assisted Software Development',
    publisher: 'Google Cloud blog',
    date: '23 Sep 2025',
    url: 'https://cloud.google.com/blog/products/ai-machine-learning/announcing-the-2025-dora-report'
  },
  {
    id: 9,
    title: 'European Accessibility Act (EAA)',
    publisher: 'European Commission',
    date: 'accessed 1 Dec 2026',
    url: 'https://commission.europa.eu/strategy-and-policy/policies/justice-and-fundamental-rights/disability/european-accessibility-act-eaa_en'
  },
  {
    id: 10,
    title: 'Directive (EU) 2019/882 on the accessibility requirements for products and services',
    publisher: 'EUR-Lex',
    date: '17 Apr 2019',
    url: 'https://eur-lex.europa.eu/eli/dir/2019/882/oj'
  },
  {
    id: 11,
    title: 'EU Accessibility Requirements and EAA Compliance (EN 301 549 and WCAG 2.1 AA)',
    publisher: 'Level Access',
    date: '2026',
    url: 'https://www.levelaccess.com/blog/eu-accessibility-requirements-and-eaa-compliance/'
  },
  {
    id: 12,
    title: 'Regulation (EU) 2022/2554 on digital operational resilience for the financial sector (DORA)',
    publisher: 'EUR-Lex',
    date: '14 Dec 2022',
    url: 'https://eur-lex.europa.eu/eli/reg/2022/2554/oj'
  },
  {
    id: 13,
    title: 'Digital Operational Resilience Act (DORA)',
    publisher: 'EIOPA',
    date: 'accessed 1 Dec 2026',
    url: 'https://www.eiopa.europa.eu/digital-operational-resilience-act-dora_en'
  },
  {
    id: 14,
    title: 'Pull request #13: Dutch IBAN custom component, from spec to Pega publish',
    publisher: 'constellation-angular on GitHub',
    date: '1 Dec 2026',
    url: 'https://github.com/swapnil-srivastava/constellation-angular/pull/13'
  },
  {
    id: 15,
    title: 'Commit history of this project, 20 November to 2 December 2026',
    publisher: 'constellation-angular on GitHub',
    date: '2 Dec 2026',
    url: 'https://github.com/swapnil-srivastava/constellation-angular/commits/main'
  },
  {
    id: 16,
    title: 'Business case figures: hand-built estimate and measured AI build time',
    publisher: 'constellation-angular on GitHub',
    date: '2 Dec 2026',
    url: 'https://github.com/swapnil-srivastava/constellation-angular/blob/main/docs/specs/2026-12-02-business-case-figures.md'
  }
];

/** Published version of the Angular package, shared by the story page and the slides. */
export const PACKAGE_VERSION = '0.3.2';

export const HERO = {
  eyebrow: 'Pega Constellation, delivered in Angular, built with AI',
  title: 'Why AI for Pega',
  lead: [
    'Banks with an Angular front end can adopt Pega Constellation without rebuilding every screen by hand. ',
    'AI agents turn Pega case types into production-ready Angular UI, and the same agents speed up traditional Pega work.'
  ] satisfies Rich
};

export const PROBLEM: readonly Point[] = [
  {
    title: 'The problem',
    body: [
      "Constellation's own UI and its custom-component tooling are React-first. Banks that standardised on Angular reach Constellation through Pega's Angular SDK, ",
      'which Pega positions for organisations with their own design system and says comes with "increased costs associated with the project implementation and maintenance".',
      { cite: 1 },
      ' Today every case screen and custom field becomes manual integration work.'
    ]
  },
  {
    title: 'The impact',
    body: [
      'Every Constellation journey (account opening, KYC, client lifecycle) means front-end rework. One custom field alone takes 1 to 3 weeks by hand: about 1 week for a tech lead, 1.5 weeks for a senior and 2 to 3 weeks for a junior developer.',
      { cite: 16 },
      ' Hand-built fields also drift from accessibility and security standards, which a regulated bank then has to fix later.'
    ]
  },
  {
    title: 'Who is affected',
    body: [
      'Front-end and Pega delivery teams, platform owners and architects, and the business customers waiting on onboarding journeys. ',
      'At 1.5 to 3 weeks per field, a senior or junior Angular developer new to custom fields ships only four to eight a quarter, and every new journey queues behind that work.'
    ]
  },
  {
    title: 'What we intend',
    body: [
      'Use AI agents to turn Pega case types into production-ready Angular UI, so a bank ships Constellation journeys in days, not months. ',
      'The bank keeps its Angular stack and design system, Pega stays the system of record, and every change goes through a governed AI workflow.'
    ]
  }
];

export const WHY_NOW: readonly Point[] = [
  {
    title: 'Angular is a supported path',
    body: [
      "Pega ships Constellation SDKs for Angular and React. For Pega Infinity '26 both are in standard support through 31 January 2028.",
      { cite: 1 }
    ]
  },
  {
    title: 'Pega is building AI into the platform',
    body: [
      "Pega Infinity '25 added Blueprint agents that analyse legacy assets, design agents that propose workflows, and an always-on developer assistant. ",
      'Importing a Blueprint now generates workflows, views and data models.',
      { cite: 2 }
    ]
  },
  {
    title: 'Pega opened up to outside agents',
    body: [
      "With Infinity '26, Pega supports the open Model Context Protocol (MCP): authorised third-party agents, including ones built on Anthropic Claude, can discover and run Pega processes.",
      { cite: 3 },
      ' A separate MCP server lets developers build Pega rules from the development environment of their choice.',
      { cite: 4 }
    ]
  }
];

export const TRACKS: readonly Track[] = [
  {
    title: 'Track 1: Constellation in Angular',
    intro: ['From a case type in Pega to a tested, accessible Angular screen.'],
    points: [
      {
        title: '1. Design the case in Pega',
        body: ['Case lifecycle, stages and views are built in Pega, with AI assistance from Blueprint and the Pega MCP.', { cite: 2 }, { cite: 4 }]
      },
      {
        title: '2. Render it in Angular',
        body: [
          "A reusable Angular package starts the case and renders it through Pega's Angular SDK. Styling and content come from the Pega configuration, not from hand-written screens."
        ]
      },
      {
        title: '3. Let AI build the custom parts',
        body: [
          'AI agents write the spec, the tests and the component, run an accessibility check, verify the build and review the code, for example a KvK number field.'
        ]
      },
      {
        title: '4. Release through CI',
        body: ['Merging a version bump publishes the package and creates the release automatically. Nobody publishes by hand.']
      }
    ]
  },
  {
    title: 'Track 2: Traditional Pega development',
    intro: ['The same agents help teams that are not on Constellation yet.'],
    points: [
      {
        title: 'Case and data-model design',
        body: ['Blueprint design agents propose workflows, data models and personas for review by experts.', { cite: 2 }]
      },
      {
        title: 'Rule authoring through MCP',
        body: ["Pega's MCP server lets an external agent author rules from the developer's own tools, guided by Pega-authored skills.", { cite: 4 }]
      },
      {
        title: 'Testing',
        body: ['Agents draft test scenarios from the case design and check edge cases a reviewer would otherwise write by hand.']
      },
      {
        title: 'Documentation',
        body: ['Agents keep case-type documentation, READMEs and handover notes in step with the rules as they change.']
      },
      {
        title: 'Upgrades and migration',
        body: ['Blueprint agents analyse legacy documents, process diagrams, data files and source code to carry functionality into a new workflow app.', { cite: 2 }]
      },
      {
        title: 'Code review',
        body: ['Every change gets an automated review for correctness and security before a person approves it.']
      }
    ]
  }
];

export const PROOF: readonly ProofPoint[] = [
  {
    title: 'Business Account Opening, live in Angular',
    status: 'Live',
    body: ['A Dutch business account opening case, built in Pega and rendered live in this Angular app.'],
    link: { label: 'Open the live case', href: '/' }
  },
  {
    title: 'Reusable Angular package',
    status: 'Published',
    body: [`@swapnil-srivastava/constellation-angular ${PACKAGE_VERSION} on npm, with CI on every change and automatic release on a version bump.`],
    link: { label: 'View the package on npm', href: 'https://www.npmjs.com/package/@swapnil-srivastava/constellation-angular' }
  },
  {
    title: 'Six-step AI workflow',
    status: 'In use',
    body: ['Spec, test-driven build, accessibility check, verify, code review and release. A push is blocked until lint, tests and build pass. This page was built with it.']
  },
  {
    title: 'Custom IBAN field, published to Pega',
    status: 'Live',
    body: [
      'A Dutch IBAN field with grouping, mod-97 check and bank name, built by AI agents in under 30 minutes from the first request: published to Pega through the DX Component Builder, then spec, tests, accessibility check and code review.',
      { cite: 14 },
      ' It ran live in the case the next morning. By hand the same field takes 1 to 3 weeks.',
      { cite: 16 }
    ],
    link: { label: 'See how it was built', href: 'https://github.com/swapnil-srivastava/constellation-angular/pull/13' }
  }
];

export const EVIDENCE = {
  intro: [
    'Independent studies agree that AI changes delivery speed, but not by a single number. The honest range is wide, and the outcome depends on how the work is set up.'
  ] satisfies Rich,
  stats: [
    {
      figure: '55.8% faster',
      body: ['Developers with an AI pair programmer finished one bounded JavaScript task in a controlled experiment.', { cite: 5 }]
    },
    {
      figure: 'About 21% faster',
      body: ['Google engineers on an enterprise task in a randomised controlled trial, with a wide confidence interval.', { cite: 6 }]
    },
    {
      figure: '19% slower',
      body: ['Experienced open-source developers in their own mature codebases with early-2025 tools, although they believed they were faster.', { cite: 7 }]
    },
    {
      figure: '90% use AI, 30% distrust its code',
      body: ['DORA 2025: 90% of technology professionals use AI at work and over 80% believe it raised their productivity, yet 30% report little or no trust in AI-generated code.', { cite: 8 }]
    }
  ] satisfies readonly { figure: string; body: Rich }[],
  takeaway: [
    'DORA describes AI as an amplifier: it magnifies the strengths and weaknesses of the delivery system around it, and a good internal platform is what unlocks its value.',
    { cite: 8 },
    ' That is why our approach puts AI inside a governed workflow with tests, accessibility checks, verification and review, instead of handing out a code assistant on its own.'
  ] satisfies Rich
};

export const REGULATION: readonly Point[] = [
  {
    title: 'European Accessibility Act',
    body: [
      'Consumer banking services are in scope, and the requirements apply from 28 June 2025.',
      { cite: 9 },
      { cite: 10 },
      ' The harmonised standard EN 301 549 incorporates WCAG 2.1 level AA.',
      { cite: 11 },
      ' In our workflow every new or overridden field gets an accessibility review for a visible label, keyboard operation and linked error and help text before it can ship.'
    ]
  },
  {
    title: 'Digital Operational Resilience Act (DORA)',
    body: [
      'Applies to EU financial entities from 17 January 2025 and covers ICT risk management and ICT third-party risk.',
      { cite: 12 },
      { cite: 13 },
      ' Our changes are traceable: each one has a spec, tests, a review and a CI record, and the package depends on Pega’s published SDK instead of a modified copy.'
    ]
  },
  {
    title: 'What this does not claim',
    body: [
      'A workflow does not make a bank compliant on its own. It produces the evidence (test results, accessibility reviews, review records) that the bank’s own compliance process can assess.'
    ]
  }
];

export const BUSINESS_CASE: readonly Point[] = [
  {
    title: 'Today',
    body: ['1 to 3 weeks of developer time for one custom field built by hand: about 1 week for a tech lead, 1.5 weeks for a senior, 2 to 3 weeks for a junior developer.', { cite: 16 }]
  },
  {
    title: 'With AI agents',
    body: ['Under 30 minutes of build time for the Dutch IBAN field, from the first request to a reviewed pull request, including the Pega publish. People then signed in, merged and set it on the view; it was live the next morning.', { cite: 14 }]
  },
  {
    title: 'This project so far',
    body: ['Pega case, Angular package, CI, AI workflow, a bank-style text input and a custom IBAN field delivered in 13 days, from 20 November to 2 December 2026.', { cite: 15 }]
  },
  {
    title: 'Proposed next step',
    body: ['A pilot on one real journey, for example KYC onboarding, measured against the same hand-built baseline over 4 weeks.']
  }
];

/** Every citation number used in the content, for tests. */
export function citedIds(): number[] {
  const all: Rich[] = [
    HERO.lead,
    ...PROBLEM.map(p => p.body),
    ...WHY_NOW.map(p => p.body),
    ...TRACKS.flatMap(t => [t.intro, ...t.points.map(p => p.body)]),
    ...PROOF.map(p => p.body),
    EVIDENCE.intro,
    ...EVIDENCE.stats.map(s => s.body),
    EVIDENCE.takeaway,
    ...REGULATION.map(p => p.body),
    ...BUSINESS_CASE.map(p => p.body)
  ];
  return all.flatMap(r => r.flatMap(part => (typeof part === 'object' && 'cite' in part ? [part.cite] : [])));
}
