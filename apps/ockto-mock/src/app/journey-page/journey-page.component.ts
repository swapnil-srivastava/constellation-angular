import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { MOCK_BROWSER, OCKTO_DONE_MESSAGE } from '../ockto-config';

type Step = 'login' | 'choose' | 'done';

/**
 * Stands in for Ockto's own journey inside the iframe: a pretend DigiD login, a choice of
 * sources, then a "done" message to the page around it. No real data is collected.
 */
@Component({
  selector: 'app-journey-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './journey-page.component.html',
  styleUrl: './journey-page.component.scss'
})
export class JourneyPageComponent {
  private readonly browser = inject(MOCK_BROWSER);

  protected readonly step = signal<Step>('login');
  protected readonly ref = signal('');
  protected readonly sources = [
    { id: 'income', label: 'Income (Belastingdienst)' },
    { id: 'pension', label: 'Pension (Mijn Pensioenoverzicht)' },
    { id: 'uwv', label: 'Employment history (UWV)' }
  ];

  login(): void {
    this.step.set('choose');
  }

  share(): void {
    const ref = this.browser.randomRef();
    this.ref.set(ref);
    this.step.set('done');
    this.browser.postToParent({ type: OCKTO_DONE_MESSAGE, ref });
  }
}
