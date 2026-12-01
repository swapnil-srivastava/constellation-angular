import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RichTextComponent } from './rich-text.component';
import { Rich, SOURCES } from './story-content';

describe('RichTextComponent', () => {
  let fixture: ComponentFixture<RichTextComponent>;
  let el: HTMLElement;
  let target: HTMLLIElement;

  async function render(parts: Rich): Promise<void> {
    fixture.componentRef.setInput('parts', parts);
    await fixture.whenStable();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RichTextComponent],
      providers: [provideZonelessChangeDetection(), provideRouter([])]
    }).compileComponents();
    fixture = TestBed.createComponent(RichTextComponent);
    el = fixture.nativeElement as HTMLElement;
    document.body.appendChild(el);
    target = document.createElement('li');
    target.id = 'source-1';
    target.tabIndex = -1;
    document.body.appendChild(target);
  });

  afterEach(() => {
    el.remove();
    target.remove();
  });

  it('renders plain text without extra spaces before punctuation', async () => {
    await render(['every ', { placeholder: 'sprint' }, '.']);
    expect(el.textContent).toBe('every to be supplied: [sprint].');
  });

  it('renders a citation link named after its source', async () => {
    await render(['Claim.', { cite: 1 }]);
    const a = el.querySelector('a.cite') as HTMLAnchorElement;
    expect(a.textContent).toBe('[1]');
    expect(a.getAttribute('aria-label')).toBe(`Source 1: ${SOURCES[0].title}`);
    expect(a.getAttribute('href')).toMatch(/#source-1$/);
  });

  it('moves focus to the source on every click, not only the first', async () => {
    await render([{ cite: 1 }]);
    const a = el.querySelector('a.cite') as HTMLAnchorElement;
    a.click();
    expect(document.activeElement).toBe(target);
    a.focus();
    a.click();
    expect(document.activeElement).toBe(target);
  });

  it('renders a placeholder with a hidden prefix for screen readers', async () => {
    await render([{ placeholder: 'X days' }]);
    const mark = el.querySelector('mark.placeholder');
    expect(mark?.querySelector('.visually-hidden')?.textContent).toBe('to be supplied: ');
    expect(mark?.textContent).toContain('[X days]');
  });

  it('renders citations as plain numbers when links are off', async () => {
    fixture.componentRef.setInput('links', false);
    await render(['Claim.', { cite: 1 }]);
    expect(el.querySelector('a')).toBeNull();
    expect(el.querySelector('sup')?.textContent).toBe('[1]');
  });
});
