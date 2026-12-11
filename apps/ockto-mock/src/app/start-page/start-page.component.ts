import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { allowedReturnUrl, MOCK_BROWSER, OCKTO_DONE_MESSAGE, OCKTO_EMBED_URL } from '../ockto-config';

/**
 * The page the bank's Constellation app sends the customer to. Runs the Ockto journey in an
 * iframe and, when it is done, sends the customer back with the Ockto reference. Only IDs
 * travel in the URLs; the real Ockto delivers the data to the bank server to server.
 */
@Component({
  selector: 'app-start-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './start-page.component.html',
  styleUrl: './start-page.component.scss'
})
export class StartPageComponent {
  private readonly browser = inject(MOCK_BROWSER);
  private readonly page = new URL(this.browser.currentUrl());

  protected readonly caseId = this.page.searchParams.get('caseId') ?? '';
  protected readonly assignmentId = this.page.searchParams.get('assignmentId') ?? '';
  private readonly returnUrl = allowedReturnUrl(this.page.searchParams.get('returnUrl'));
  protected readonly canReturn = this.returnUrl !== null && !!this.assignmentId;
  protected readonly embedUrl = inject(DomSanitizer).bypassSecurityTrustResourceUrl(OCKTO_EMBED_URL);
  protected readonly ocktoRef = signal<string | null>(null);

  constructor() {
    const onMessage = (event: MessageEvent) => this.onMessage(event);
    window.addEventListener('message', onMessage);
    inject(DestroyRef).onDestroy(() => window.removeEventListener('message', onMessage));
  }

  /** Accepts the journey's "done" message from this app's own origin only. */
  onMessage(event: Pick<MessageEvent, 'origin' | 'data'>): void {
    const data = event.data as { type?: unknown; ref?: unknown } | null;
    if (event.origin !== this.page.origin || data?.type !== OCKTO_DONE_MESSAGE || typeof data.ref !== 'string') return;
    this.ocktoRef.set(data.ref);
  }

  returnToBank(): void {
    const ref = this.ocktoRef();
    if (!ref || !this.returnUrl) return;
    const back = new URL(this.returnUrl.toString());
    back.searchParams.set('ocktoRef', ref);
    this.browser.assign(back.toString());
  }
}
