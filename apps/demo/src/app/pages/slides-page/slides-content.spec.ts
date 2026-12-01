import { Rich, SOURCES } from '../story-page/story-content';
import { SLIDES } from './slides-content';

const words = (r: Rich) =>
  r
    .map(p => (typeof p === 'string' ? p : 'placeholder' in p ? p.placeholder : ''))
    .join('')
    .split(/\s+/)
    .filter(Boolean).length;
const cites = (r: Rich) => r.flatMap(p => (typeof p === 'object' && 'cite' in p ? [p.cite] : []));
const allRich = SLIDES.flatMap(s => [s.lead ?? [], s.footnote ?? [], ...(s.items ?? []).flatMap(i => [i.title, i.body ?? []])]);

describe('SLIDES', () => {
  it('tells the story in 12 slides, ending with the ask and then the sources', () => {
    expect(SLIDES.length).toBe(12);
    expect(SLIDES[0].layout).toBe('title');
    expect(SLIDES[10].layout).toBe('ask');
    expect(SLIDES[11].layout).toBe('sources');
  });

  it('cites only known sources', () => {
    const ids = new Set(SOURCES.map(s => s.id));
    for (const id of allRich.flatMap(cites)) expect(ids.has(id)).toBe(true);
  });

  it('keeps every card body short enough to read at a glance', () => {
    for (const s of SLIDES) for (const i of s.items ?? []) expect(words(i.body ?? []), `${s.title} / ${JSON.stringify(i.title)}`).toBeLessThanOrEqual(25);
  });

  it('uses claim titles of one line or two', () => {
    for (const s of SLIDES) expect(s.title.length, s.title).toBeLessThanOrEqual(80);
  });

  it('cites every evidence figure', () => {
    const evidence = SLIDES.find(s => s.layout === 'figures' && s.items?.some(i => cites(i.body ?? []).length));
    expect(evidence).toBeDefined();
    for (const i of evidence!.items!) expect(cites(i.body ?? []).length).toBeGreaterThan(0);
  });
});
