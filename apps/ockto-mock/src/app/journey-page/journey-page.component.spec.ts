import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MOCK_BROWSER, OCKTO_DONE_MESSAGE } from '../ockto-config';
import { JourneyPageComponent } from './journey-page.component';

describe('JourneyPageComponent', () => {
  it('goes from login to sharing and tells the parent page it is done', async () => {
    const posted: unknown[] = [];
    TestBed.configureTestingModule({
      imports: [JourneyPageComponent],
      providers: [
        provideZonelessChangeDetection(),
        {
          provide: MOCK_BROWSER,
          useValue: { currentUrl: () => '', assign: () => undefined, postToParent: (m: unknown) => posted.push(m), randomRef: () => 'OCK-42' }
        }
      ]
    });
    const fixture = TestBed.createComponent(JourneyPageComponent);
    const el = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();

    expect(el.querySelector('h1')?.textContent).toContain('DigiD');
    el.querySelector('button')?.click();
    await fixture.whenStable();
    expect(el.querySelectorAll('input[type="checkbox"]').length).toBe(3);
    el.querySelector('button')?.click();
    await fixture.whenStable();

    expect(el.querySelector('[role="status"]')?.textContent).toContain('OCK-42');
    expect(posted).toEqual([{ type: OCKTO_DONE_MESSAGE, ref: 'OCK-42' }]);
  });
});
