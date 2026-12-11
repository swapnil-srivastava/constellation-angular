import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MOCK_BROWSER, MockBrowser, OCKTO_DONE_MESSAGE } from '../ockto-config';
import { StartPageComponent } from './start-page.component';

const RETURN = 'https://constellation-angular.vercel.app/?caseType=X&assignmentId=ASSIGN-1';

class FakeBrowser implements MockBrowser {
  assigned: string[] = [];
  constructor(private readonly href: string) {}
  currentUrl = () => this.href;
  assign = (url: string) => void this.assigned.push(url);
  postToParent = () => undefined;
  randomRef = () => 'OCK-TEST';
}

async function render(query: Record<string, string>) {
  const url = new URL('https://ockto-mock.example/');
  Object.entries(query).forEach(([k, v]) => url.searchParams.set(k, v));
  const browser = new FakeBrowser(url.toString());
  TestBed.configureTestingModule({
    imports: [StartPageComponent],
    providers: [provideZonelessChangeDetection(), { provide: MOCK_BROWSER, useValue: browser }]
  });
  const fixture = TestBed.createComponent(StartPageComponent);
  await fixture.whenStable();
  return { fixture, browser, el: fixture.nativeElement as HTMLElement };
}

const valid = { caseId: 'B-1', assignmentId: 'ASSIGN-1', returnUrl: RETURN };

describe('StartPageComponent', () => {
  it('shows the journey in a titled iframe and keeps Return disabled until it is done', async () => {
    const { el } = await render(valid);
    expect(el.querySelector('iframe')?.getAttribute('title')).toBe('Ockto journey');
    expect(el.textContent).toContain('B-1');
    expect(el.querySelector('button')?.disabled).toBe(true);
  });

  it('sends the customer back with the Ockto reference once the journey is done', async () => {
    const { fixture, browser, el } = await render(valid);
    fixture.componentInstance.onMessage({ origin: 'https://ockto-mock.example', data: { type: OCKTO_DONE_MESSAGE, ref: 'OCK-1' } });
    await fixture.whenStable();

    expect(el.querySelector('[role="status"]')?.textContent).toContain('OCK-1');
    el.querySelector('button')?.click();
    const back = new URL(browser.assigned[0]);
    expect(back.origin).toBe('https://constellation-angular.vercel.app');
    expect(back.searchParams.get('assignmentId')).toBe('ASSIGN-1');
    expect(back.searchParams.get('caseType')).toBe('X');
    expect(back.searchParams.get('ocktoRef')).toBe('OCK-1');
  });

  it('ignores messages from another origin', async () => {
    const { fixture, el } = await render(valid);
    fixture.componentInstance.onMessage({ origin: 'https://evil.example', data: { type: OCKTO_DONE_MESSAGE, ref: 'X' } });
    await fixture.whenStable();
    expect(el.querySelector('button')?.disabled).toBe(true);
  });

  it('refuses a return URL that is not on the allow-list', async () => {
    const { el } = await render({ ...valid, returnUrl: 'https://evil.example/' });
    expect(el.querySelector('[role="alert"]')).toBeTruthy();
    expect(el.querySelector('iframe')).toBeNull();
  });

  it('refuses a missing assignment ID', async () => {
    const { el } = await render({ caseId: 'B-1', returnUrl: RETURN });
    expect(el.querySelector('[role="alert"]')).toBeTruthy();
  });
});
