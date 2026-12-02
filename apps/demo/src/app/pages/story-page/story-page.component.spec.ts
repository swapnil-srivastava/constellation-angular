import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SOURCES, citedIds } from './story-content';
import { StoryPageComponent } from './story-page.component';

describe('StoryPageComponent', () => {
  let fixture: ComponentFixture<StoryPageComponent>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StoryPageComponent],
      providers: [provideZonelessChangeDetection(), provideRouter([])]
    }).compileComponents();
    fixture = TestBed.createComponent(StoryPageComponent);
    el = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  });

  const section = (id: string) => el.querySelector(`section[aria-labelledby="${id}"]`);

  it('renders one h1 and every story section with its own h2', () => {
    expect(el.querySelectorAll('h1').length).toBe(1);
    expect(el.querySelector('h1')?.textContent).toContain('Why AI for Pega');
    for (const id of ['problem', 'why-now', 'tracks', 'proof', 'evidence', 'regulation', 'business-case', 'sources']) {
      const s = section(id);
      expect(s, id).not.toBeNull();
      expect(s?.querySelector(`h2#${id}`), id).not.toBeNull();
    }
  });

  it('only cites listed sources, and every source has an https link', () => {
    const ids = new Set(SOURCES.map(s => s.id));
    for (const id of citedIds()) expect(ids.has(id), `source ${id}`).toBe(true);
    const links = Array.from(section('sources')!.querySelectorAll('li a')) as HTMLAnchorElement[];
    expect(links.length).toBe(SOURCES.length);
    for (const a of links) expect(a.getAttribute('href')).toMatch(/^https:\/\//);
  });

  it('renders citations as links to the source list with an accessible name', () => {
    const cite = el.querySelector('a.cite') as HTMLAnchorElement;
    expect(cite).not.toBeNull();
    expect(cite.getAttribute('href')).toMatch(/#source-\d+$/);
    expect(cite.getAttribute('aria-label')).toMatch(/^Source \d+/);
    const n = cite.getAttribute('href')!.split('#source-')[1];
    expect(el.querySelector(`#source-${n}`)).not.toBeNull();
  });

  it('has every figure filled in, with no placeholders left for the presenter', () => {
    expect(el.querySelectorAll('mark.placeholder').length).toBe(0);
    expect(section('business-case')?.textContent ?? '').toContain('Under 30 minutes');
  });

  it('shows each proof point with its status', () => {
    const text = section('proof')!.textContent ?? '';
    for (const status of ['Live', 'Published', 'In use']) expect(text).toContain(status);
    const iban = Array.from(section('proof')!.querySelectorAll('li, article')).find(c => c.textContent?.includes('Custom IBAN field'));
    expect(iban?.textContent).toContain('Live');
  });

  it('shows the full range of evidence, including the slowdown', () => {
    const text = section('evidence')!.textContent ?? '';
    expect(text).toContain('faster');
    expect(text).toContain('19% slower');
  });

  it('links to the live case', () => {
    const live = Array.from(el.querySelectorAll('a')).find(a => a.textContent?.trim() === 'Open the live case');
    expect(live?.getAttribute('href')).toBe('/');
  });
});
