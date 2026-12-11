import { Component, Injectable, InjectionToken, OnInit, forwardRef, inject } from '@angular/core';
import { ComponentMapperComponent, FieldBase, FieldWarningDirective, handleEvent, PConnFieldProps } from '@pega/angular-sdk-components';

/** The few browser calls the redirect needs, so tests can replace them. */
export interface OcktoRedirectBrowser {
  /** The page's full URL. */
  currentUrl(): string;
  /** Leave the page for another URL. */
  assign(url: string): void;
  /** Change the address bar without reloading. */
  replaceUrl(url: string): void;
}

export const OCKTO_REDIRECT_BROWSER = new InjectionToken<OcktoRedirectBrowser>('OCKTO_REDIRECT_BROWSER', {
  providedIn: 'root',
  factory: () => ({
    currentUrl: () => window.location.href,
    assign: url => window.location.assign(url),
    replaceUrl: url => window.history.replaceState(window.history.state, '', url)
  })
});

/** Assignments already sent to Ockto or submitted in this page load, so a re-created component does not act twice. */
@Injectable({ providedIn: 'root' })
export class OcktoRedirectRegistry {
  readonly handled = new Set<string>();
}

/** Query parameters the return URL carries. */
export const OCKTO_RETURN_PARAMS = { assignmentId: 'assignmentId', ocktoRef: 'ocktoRef' } as const;

interface OcktoRedirectProps extends PConnFieldProps {
  ocktoAppUrl?: string;
}

interface CaseInfoLike {
  getAssignmentID(): string;
  getKey(): string;
}

type Phase = 'idle' | 'redirecting' | 'returning' | 'error';

/**
 * Custom DX component `DIXL_MediaCo_OcktoRedirect` (Field, Text, bound to e.g. `.OcktoRef`).
 * On the first visit it sends the browser to the Ockto app with the case and assignment IDs
 * and a return URL. When the browser comes back with `?assignmentId=…&ocktoRef=…` for this
 * assignment, it writes the reference to the field and submits the step, so Pega moves on.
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

  protected phase: Phase = 'idle';
  protected redirectUrl = '';
  protected errorText = '';

  private readonly browser = inject(OCKTO_REDIRECT_BROWSER);
  private readonly registry = inject(OcktoRedirectRegistry);
  private ready = false;

  override ngOnInit(): void {
    super.ngOnInit();
    this.ready = true;
    this.act();
  }

  override updateSelf(): void {
    this.configProps$ = this.pConn$.resolveConfigProps(this.pConn$.getConfigProps()) as OcktoRedirectProps;
    this.updateComponentCommonProperties(this.configProps$);
    this.value$ = this.configProps$.value ?? '';
    if (this.ready) this.act();
  }

  /** Read-only, display mode, no form or hidden: show the value only, never redirect or submit. */
  protected get passive(): boolean {
    return !!this.displayMode$ || this.bReadonly$ || !this.bHasForm$ || this.bVisible$ === false;
  }

  private act(): void {
    if (this.passive || this.phase !== 'idle') return;
    const caseInfo = (this.pConn$ as unknown as { getCaseInfo(): CaseInfoLike }).getCaseInfo();
    const assignmentId = caseInfo.getAssignmentID();
    if (!assignmentId || this.registry.handled.has(assignmentId)) return;

    const page = new URL(this.browser.currentUrl());
    const ocktoRef = page.searchParams.get(OCKTO_RETURN_PARAMS.ocktoRef);
    if (ocktoRef && page.searchParams.get(OCKTO_RETURN_PARAMS.assignmentId) === assignmentId) {
      this.registry.handled.add(assignmentId);
      this.finish(page, ocktoRef);
      return;
    }

    const target = this.buildRedirectUrl(page, caseInfo.getKey(), assignmentId);
    if (!target) {
      this.phase = 'error';
      this.errorText = 'The Ockto app URL is not set for this field, so you cannot continue to Ockto.';
      return;
    }
    this.registry.handled.add(assignmentId);
    this.phase = 'redirecting';
    this.redirectUrl = target;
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
    const back = new URL(page.toString());
    back.searchParams.delete(OCKTO_RETURN_PARAMS.ocktoRef);
    back.searchParams.set(OCKTO_RETURN_PARAMS.assignmentId, assignmentId);
    back.hash = '';
    target.searchParams.set('caseId', caseId);
    target.searchParams.set('assignmentId', assignmentId);
    target.searchParams.set('returnUrl', back.toString());
    return target.toString();
  }

  private finish(page: URL, ocktoRef: string): void {
    this.phase = 'returning';
    // Only the reference comes back in the URL; Pega checks it with Ockto before moving on.
    handleEvent(this.actionsApi, 'changeNblur', this.propName, ocktoRef);
    const clean = new URL(page.toString());
    clean.searchParams.delete(OCKTO_RETURN_PARAMS.ocktoRef);
    clean.searchParams.delete(OCKTO_RETURN_PARAMS.assignmentId);
    this.browser.replaceUrl(clean.toString());
    const actions = this.actionsApi as unknown as { finishAssignment(itemKey: string): Promise<unknown> };
    actions.finishAssignment(this.pConn$.getContextName()).catch(err => {
      console.error('[constellation-angular] Ockto step could not be submitted', err);
      this.phase = 'error';
      this.errorText = 'We could not continue after Ockto. Please try again.';
    });
  }
}
