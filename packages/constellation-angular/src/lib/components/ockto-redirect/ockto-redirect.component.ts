import { Component, Injectable, InjectionToken, OnInit, forwardRef, inject, signal } from '@angular/core';
import { ComponentMapperComponent, FieldBase, FieldWarningDirective, handleEvent, PConnFieldProps } from '@pega/angular-sdk-components';

/** The few browser calls the redirect needs, so tests can replace them. */
export interface OcktoRedirectBrowser {
  /** The page's full URL. */
  currentUrl(): string;
  /** Leave the page for another URL. */
  assign(url: string): void;
  /** Change the address bar without reloading. */
  replaceUrl(url: string): void;
  /** Tab-scoped storage that survives the round trip to Ockto (sessionStorage). */
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
  /** A random, unguessable value. */
  randomState(): string;
}

export const OCKTO_REDIRECT_BROWSER = new InjectionToken<OcktoRedirectBrowser>('OCKTO_REDIRECT_BROWSER', {
  providedIn: 'root',
  factory: () => ({
    currentUrl: () => window.location.href,
    assign: url => window.location.assign(url),
    replaceUrl: url => window.history.replaceState(window.history.state, '', url),
    getItem: key => window.sessionStorage.getItem(key),
    setItem: (key, value) => window.sessionStorage.setItem(key, value),
    removeItem: key => window.sessionStorage.removeItem(key),
    randomState: () => crypto.randomUUID()
  })
});

/** Assignments already sent to Ockto or submitted in this page load, so a re-created component does not act twice. */
@Injectable({ providedIn: 'root' })
export class OcktoRedirectRegistry {
  readonly handled = new Set<string>();
}

/** Query parameters the return URL carries. */
export const OCKTO_RETURN_PARAMS = { assignmentId: 'assignmentId', ocktoRef: 'ocktoRef', state: 'ocktoState' } as const;

const STATE_KEY = (assignmentId: string) => `cx-ockto-state:${assignmentId}`;

interface OcktoRedirectProps extends PConnFieldProps {
  ocktoAppUrl?: string;
}

interface CaseInfoLike {
  getAssignmentID(): string;
  getKey(): string;
}

type Phase = 'idle' | 'redirecting' | 'returning' | 'stopped' | 'no-url' | 'submit-failed';

/**
 * Custom DX component `DIXL_MediaCo_OcktoRedirect` (Field, Text, bound to e.g. `.OcktoRef`).
 * On the first visit it sends the browser to the Ockto app with the case and assignment IDs
 * and a return URL. When the browser comes back with `?assignmentId=…&ocktoState=…&ocktoRef=…`
 * for this assignment, and the state matches the one this tab saved before leaving, it writes
 * the reference to the field and submits the step, so Pega moves on.
 * Pega must still confirm the reference with Ockto server to server.
 * Spec: docs/specs/2026-12-11-ockto-redirect.md.
 */
@Component({
  selector: 'cx-ockto-redirect',
  imports: [FieldWarningDirective, forwardRef(() => ComponentMapperComponent)],
  templateUrl: './ockto-redirect.component.html',
  styleUrls: ['./ockto-redirect.component.scss']
})
export class OcktoRedirectComponent extends FieldBase implements OnInit {
  configProps$!: OcktoRedirectProps;

  // Signals: the submit result arrives outside updateSelf, and the app is zoneless.
  protected readonly phase = signal<Phase>('idle');
  protected readonly redirectUrl = signal('');

  private readonly browser = inject(OCKTO_REDIRECT_BROWSER);
  private readonly registry = inject(OcktoRedirectRegistry);
  private ready = false;
  private returnPage?: URL;

  override ngOnInit(): void {
    super.ngOnInit();
    this.ready = true;
    this.act();
  }

  override updateSelf(): void {
    this.configProps$ = this.pConn$.resolveConfigProps(this.pConn$.getConfigProps()) as OcktoRedirectProps;
    this.updateComponentCommonProperties(this.configProps$);
    this.value$ = this.configProps$.value ?? '';
    if (this.phase() === 'no-url') this.phase.set('idle'); // the URL may have arrived since
    if (this.ready) this.act();
  }

  /** Read-only, display mode, no form, disabled or hidden: show the value only, never redirect or submit. */
  protected get passive(): boolean {
    return !!this.displayMode$ || this.bReadonly$ || !this.bHasForm$ || this.bDisabled$ || this.bVisible$ === false;
  }

  /** Submit again after a failed submit. */
  protected retry(): void {
    const page = this.returnPage;
    const ocktoRef = page?.searchParams.get(OCKTO_RETURN_PARAMS.ocktoRef);
    if (page && ocktoRef) this.finish(page, ocktoRef);
  }

  private act(): void {
    if (this.passive || this.phase() !== 'idle') return;
    const caseInfo = (this.pConn$ as unknown as { getCaseInfo(): CaseInfoLike }).getCaseInfo();
    const assignmentId = caseInfo.getAssignmentID();
    if (!assignmentId || this.registry.handled.has(assignmentId)) return;

    const page = new URL(this.browser.currentUrl());
    const target = this.buildRedirectUrl(page, caseInfo.getKey(), assignmentId);

    if (page.searchParams.get(OCKTO_RETURN_PARAMS.assignmentId) === assignmentId) {
      // Back from Ockto. Submit only with a reference and the state this tab saved before leaving,
      // so a crafted link cannot submit the step. Otherwise stay and offer the link, never loop.
      this.registry.handled.add(assignmentId);
      const ocktoRef = page.searchParams.get(OCKTO_RETURN_PARAMS.ocktoRef);
      const state = page.searchParams.get(OCKTO_RETURN_PARAMS.state);
      const saved = this.browser.getItem(STATE_KEY(assignmentId));
      if (ocktoRef && state && saved === state) {
        this.browser.removeItem(STATE_KEY(assignmentId));
        this.finish(page, ocktoRef);
      } else {
        this.redirectUrl.set(target ?? '');
        this.phase.set('stopped');
      }
      return;
    }

    if (!target) {
      this.phase.set('no-url');
      return;
    }
    this.registry.handled.add(assignmentId);
    this.redirectUrl.set(target);
    this.phase.set('redirecting');
    this.browser.assign(target);
  }

  private buildRedirectUrl(page: URL, caseId: string, assignmentId: string): string | null {
    const base = (this.configProps$.ocktoAppUrl ?? '').trim();
    if (!base) return null;
    let target: URL;
    try {
      target = new URL(base, page);
    } catch {
      return null;
    }
    const state = this.browser.randomState();
    this.browser.setItem(STATE_KEY(assignmentId), state);
    const back = new URL(page.toString());
    Object.values(OCKTO_RETURN_PARAMS).forEach(name => back.searchParams.delete(name));
    back.searchParams.set(OCKTO_RETURN_PARAMS.assignmentId, assignmentId);
    back.searchParams.set(OCKTO_RETURN_PARAMS.state, state);
    back.hash = '';
    target.searchParams.set('caseId', caseId);
    target.searchParams.set('assignmentId', assignmentId);
    target.searchParams.set('returnUrl', back.toString());
    return target.toString();
  }

  private finish(page: URL, ocktoRef: string): void {
    this.returnPage = page;
    this.phase.set('returning');
    // Only the reference comes back in the URL; Pega checks it with Ockto before moving on.
    handleEvent(this.actionsApi, 'changeNblur', this.propName, ocktoRef);
    const actions = this.actionsApi as unknown as { finishAssignment(itemKey: string): Promise<unknown> };
    // Let the field change settle in the store before submitting.
    setTimeout(() => {
      actions
        .finishAssignment(this.pConn$.getContextName())
        .then(() => {
          // Clean the address bar only once the step is submitted, so a reload can still retry.
          const clean = new URL(page.toString());
          Object.values(OCKTO_RETURN_PARAMS).forEach(name => clean.searchParams.delete(name));
          this.browser.replaceUrl(clean.toString());
        })
        .catch(err => {
          console.error('[constellation-angular] Ockto step could not be submitted', err);
          this.phase.set('submit-failed');
        });
    });
  }
}
