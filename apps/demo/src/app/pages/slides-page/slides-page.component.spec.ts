import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { SOURCES } from '../story-page/story-content';
import { SLIDES } from './slides-content';
import { SlidesPageComponent } from './slides-page.component';

describe('SlidesPageComponent', () => {
  let harness: RouterTestingHarness;
  let el: HTMLElement;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([
          { path: 'slides', redirectTo: 'slides/1' },
          { path: 'slides/:n', component: SlidesPageComponent }
        ])
      ]
    });
    harness = await RouterTestingHarness.create();
  });

  async function open(url: string): Promise<void> {
    await harness.navigateByUrl(url, SlidesPageComponent);
    el = harness.routeNativeElement as HTMLElement;
    await harness.fixture.whenStable();
  }

  const title = () => el.querySelector('h1')?.textContent?.trim();
  const counter = () => el.querySelector('.counter')?.textContent?.replace(/\s+/g, ' ').trim();
  const button = (name: string) =>
    Array.from(el.querySelectorAll('button')).find(b => b.textContent?.trim() === name) as HTMLButtonElement | undefined;
  const press = async (key: string) => {
    document.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
    await harness.fixture.whenStable();
  };
  const url = () => TestBed.inject(Router).url;

  it('shows the first slide with one h1 and a counter', async () => {
    await open('/slides');
    expect(el.querySelectorAll('h1').length).toBe(1);
    expect(title()).toBe(SLIDES[0].title);
    expect(counter()).toBe(`1 of ${SLIDES.length}`);
  });

  it('deep links to a slide and clamps out-of-range numbers', async () => {
    await open('/slides/3');
    expect(title()).toBe(SLIDES[2].title);
    await open('/slides/99');
    expect(title()).toBe(SLIDES[SLIDES.length - 1].title);
  });

  it('Next and Previous change the slide and are disabled at the ends', async () => {
    await open('/slides');
    expect(button('Previous')?.getAttribute('aria-disabled')).toBe('true');
    button('Next')!.click();
    await harness.fixture.whenStable();
    expect(url()).toBe('/slides/2');
    expect(title()).toBe(SLIDES[1].title);
    await open(`/slides/${SLIDES.length}`);
    expect(button('Next')?.getAttribute('aria-disabled')).toBe('true');
    button('Previous')!.click();
    await harness.fixture.whenStable();
    expect(title()).toBe(SLIDES[SLIDES.length - 2].title);
  });

  it('pages with the keyboard', async () => {
    await open('/slides');
    await press('ArrowRight');
    expect(title()).toBe(SLIDES[1].title);
    await press('ArrowLeft');
    expect(title()).toBe(SLIDES[0].title);
    await press('End');
    expect(title()).toBe(SLIDES[SLIDES.length - 1].title);
    await press('Home');
    expect(title()).toBe(SLIDES[0].title);
  });

  it('shows citations as plain numbers and keeps placeholders marked', async () => {
    const withPlaceholder = SLIDES.findIndex(s => JSON.stringify(s).includes('placeholder'));
    await open(`/slides/${withPlaceholder + 1}`);
    expect(el.querySelector('mark.placeholder')).not.toBeNull();
    const withCite = SLIDES.findIndex(s => JSON.stringify(s).includes('"cite"'));
    await open(`/slides/${withCite + 1}`);
    expect(el.querySelector('sup')).not.toBeNull();
    expect(el.querySelector('a.cite')).toBeNull();
  });

  it('links every source on the last slide', async () => {
    await open(`/slides/${SLIDES.length}`);
    const links = Array.from(el.querySelectorAll('ol a')) as HTMLAnchorElement[];
    expect(links.length).toBe(SOURCES.length);
  });

  it('announces slide changes in a polite live region, but not on arrival', async () => {
    await open('/slides/2');
    const live = () => el.querySelector('[aria-live="polite"]')?.textContent?.trim();
    expect(live()).toBe('');
    await press('ArrowRight');
    expect(live()).toBe(`Slide 3 of ${SLIDES.length}: ${SLIDES[2].title}`);
  });

  it('renders flow steps, big figures and a link to the live case', async () => {
    await open(`/slides/${SLIDES.findIndex(s => s.layout === 'flow') + 1}`);
    expect(el.querySelectorAll('ol.flow > li').length).toBeGreaterThan(1);
    await open(`/slides/${SLIDES.findIndex(s => s.layout === 'figures') + 1}`);
    expect(el.querySelectorAll('.figures li').length).toBeGreaterThan(1);
    await open(`/slides/${SLIDES.findIndex(s => s.link) + 1}`);
    expect(el.querySelector('.slide a.cta')?.getAttribute('href')).toBe('/');
  });

  it('toggles full screen with F, but not with modifiers or while typing', async () => {
    await open('/slides');
    const deck = el.querySelector('.deck') as HTMLElement;
    let calls = 0;
    deck.requestFullscreen = () => {
      calls++;
      return Promise.resolve();
    };
    await press('f');
    expect(calls).toBe(1);
    await press('F'); // Caps Lock
    expect(calls).toBe(2);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'f', ctrlKey: true, bubbles: true }));
    const input = document.createElement('input');
    document.body.appendChild(input);
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'f', bubbles: true }));
    input.remove();
    expect(calls).toBe(2);
  });

  it('ignores Shift with arrow keys', async () => {
    await open('/slides');
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', shiftKey: true, bubbles: true }));
    await harness.fixture.whenStable();
    expect(title()).toBe(SLIDES[0].title);
  });
});
