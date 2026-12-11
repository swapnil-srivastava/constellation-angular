/**
 * Tests for the package's OcktoRedirectComponent (mapped by default as
 * `DIXL_MediaCo_OcktoRedirect`). Spec: docs/specs/2026-12-11-ockto-redirect.md.
 */
import { TestBed } from '@angular/core/testing';
import { Component, Input, provideZonelessChangeDetection } from '@angular/core';
import { FieldWarningDirective } from '@pega/angular-sdk-components';
import {
  OCKTO_REDIRECT_BROWSER,
  OcktoRedirectBrowser,
  OcktoRedirectComponent,
  packageComponentMap
} from '@swapnil-srivastava/constellation-angular';
import { createFakePConnect, FakeFieldConfig, fieldInputs, provideFieldTestProviders } from './pconnect-test-helpers';

const ASSIGNMENT = 'ASSIGN-WORKLIST DIXL-MEDIACO-WORK B-1001!OCKTO_FLOW';
const CASE = 'DIXL-MEDIACO-WORK B-1001';
const OCKTO_APP = 'https://ockto.example/start';

/** Stands in for the SDK's component-mapper, which needs the global PCore. */
// eslint-disable-next-line @angular-eslint/component-selector -- must match the SDK's selector to replace it
@Component({ selector: 'component-mapper', template: '<span class="mapped">{{ name }}:{{ value() }}</span>' })
class FakeMapperComponent {
  @Input() name = '';
  @Input() props: Record<string, unknown> | undefined;
  value(): unknown {
    return this.props?.['value$'];
  }
}

class FakeBrowser implements OcktoRedirectBrowser {
  assigned: string[] = [];
  replaced: string[] = [];
  store = new Map<string, string>();
  constructor(public href: string) {}
  getItem(key: string): string | null {
    return this.store.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.store.set(key, value);
  }
  removeItem(key: string): void {
    this.store.delete(key);
  }
  randomState(): string {
    return 'STATE-1';
  }
  currentUrl(): string {
    return this.href;
  }
  assign(url: string): void {
    this.assigned.push(url);
  }
  replaceUrl(url: string): void {
    this.replaced.push(url);
    this.href = url;
  }
}

interface RenderOptions {
  withForm?: boolean;
  savedState?: string;
  finishFails?: boolean;
}

async function render(config: FakeFieldConfig, pageUrl = 'https://bank.example/?caseType=X', options: RenderOptions = {}) {
  const { withForm = true, savedState, finishFails = false } = options;
  const browser = new FakeBrowser(pageUrl);
  if (savedState) browser.setItem(`cx-ockto-state:${ASSIGNMENT}`, savedState);
  TestBed.configureTestingModule({
    imports: [OcktoRedirectComponent],
    providers: [
      provideZonelessChangeDetection(),
      ...provideFieldTestProviders(),
      { provide: OCKTO_REDIRECT_BROWSER, useValue: browser }
    ]
  });
  TestBed.overrideComponent(OcktoRedirectComponent, { set: { imports: [FieldWarningDirective, FakeMapperComponent] } });
  await TestBed.compileComponents();

  const pConn = createFakePConnect({ ocktoAppUrl: OCKTO_APP, ...config }, '.OcktoRef');
  const finished: string[] = [];
  const actions = pConn.getActionsApi() as ReturnType<typeof pConn.getActionsApi> & { finishAssignment: (key: string) => Promise<void> };
  let failNext = finishFails;
  actions.finishAssignment = (key: string) => {
    finished.push(key);
    if (failNext) {
      failNext = false;
      return Promise.reject(new Error('offline'));
    }
    return Promise.resolve();
  };
  Object.assign(pConn, {
    getCaseInfo: () => ({ getAssignmentID: () => ASSIGNMENT, getKey: () => CASE })
  });

  const fixture = TestBed.createComponent(OcktoRedirectComponent);
  const inputs = fieldInputs(pConn);
  fixture.componentRef.setInput('pConn$', inputs.pConn$);
  if (withForm) fixture.componentRef.setInput('formGroup$', inputs.formGroup$);
  await fixture.whenStable();
  return { fixture, pConn, browser, finished, el: fixture.nativeElement as HTMLElement };
}

function returnUrlFor(page: string, ref: string | null, assignment = ASSIGNMENT, state = 'STATE-1'): string {
  const url = new URL(page);
  url.searchParams.set('assignmentId', assignment);
  url.searchParams.set('ocktoState', state);
  if (ref) url.searchParams.set('ocktoRef', ref);
  return url.toString();
}

/** Lets the component's deferred submit and its promise run. */
const settle = () => new Promise(resolve => setTimeout(resolve, 0)).then(() => Promise.resolve());

describe('OcktoRedirectComponent', () => {
  it('is mapped as DIXL_MediaCo_OcktoRedirect', () => {
    expect(packageComponentMap['DIXL_MediaCo_OcktoRedirect']).toBe(OcktoRedirectComponent);
  });

  it('redirects to the Ockto app with the case ID, assignment ID and return URL on the first visit', async () => {
    const { browser, el, finished } = await render({ label: 'Ockto' });

    expect(browser.assigned).toHaveLength(1);
    const target = new URL(browser.assigned[0]);
    expect(`${target.origin}${target.pathname}`).toBe(OCKTO_APP);
    expect(target.searchParams.get('caseId')).toBe(CASE);
    expect(target.searchParams.get('assignmentId')).toBe(ASSIGNMENT);
    const back = new URL(target.searchParams.get('returnUrl') ?? '');
    expect(back.origin + back.pathname).toBe('https://bank.example/');
    expect(back.searchParams.get('caseType')).toBe('X');
    expect(back.searchParams.get('assignmentId')).toBe(ASSIGNMENT);
    expect(back.searchParams.get('ocktoState')).toBe('STATE-1');
    expect(browser.getItem(`cx-ockto-state:${ASSIGNMENT}`)).toBe('STATE-1');
    expect(finished).toEqual([]);

    const link = el.querySelector('a');
    expect(link?.textContent?.trim()).toBe('Continue to Ockto');
    expect(link?.getAttribute('href')).toBe(browser.assigned[0]);
    expect(el.querySelector('[role="status"]')?.textContent).toContain('Taking you to Ockto');
    expect(el.textContent).toContain('Ockto');
  });

  it('on return writes the reference, cleans the URL and finishes the assignment', async () => {
    const page = returnUrlFor('https://bank.example/?caseType=X', 'OCK-123');
    const { fixture, browser, pConn, finished, el } = await render({ label: 'Ockto' }, page, { savedState: 'STATE-1' });
    expect(el.querySelector('[role="status"]')?.textContent).toContain('Ockto is done');
    await settle();
    await fixture.whenStable();

    expect(browser.assigned).toEqual([]);
    const actions = pConn.getActionsApi();
    expect(actions.calls.updateFieldValue).toContainEqual(['.OcktoRef', 'OCK-123']);
    expect(actions.calls.triggerFieldChange).toContainEqual(['.OcktoRef', 'OCK-123']);
    expect(browser.replaced).toEqual(['https://bank.example/?caseType=X']);
    expect(finished).toEqual(['app/primary_1']);
    expect(browser.getItem(`cx-ockto-state:${ASSIGNMENT}`)).toBeNull();
  });

  it('does not submit a crafted return link whose state this tab did not save', async () => {
    const page = returnUrlFor('https://bank.example/', 'OCK-EVIL', ASSIGNMENT, 'GUESSED');
    const { browser, finished, el } = await render({ label: 'Ockto' }, page, { savedState: 'STATE-1' });
    await settle();

    expect(finished).toEqual([]);
    expect(browser.assigned).toEqual([]);
    expect(el.querySelector('a')?.textContent?.trim()).toBe('Continue to Ockto');
  });

  it('stays on the page with a link when the customer comes back without a reference', async () => {
    const page = returnUrlFor('https://bank.example/', null);
    const { browser, finished, el } = await render({ label: 'Ockto' }, page, { savedState: 'STATE-1' });
    await settle();

    expect(finished).toEqual([]);
    expect(browser.assigned).toEqual([]);
    expect(el.querySelector('[role="status"]')?.textContent).toContain('Ockto was not finished');
    expect(el.querySelector('a')?.getAttribute('href')).toContain(OCKTO_APP);
  });

  it('shows an error with Try again when the submit fails, and keeps the URL until it succeeds', async () => {
    const page = returnUrlFor('https://bank.example/', 'OCK-123');
    const { fixture, browser, finished, el } = await render({ label: 'Ockto' }, page, { savedState: 'STATE-1', finishFails: true });
    await settle();
    await fixture.whenStable();

    expect(el.querySelector('[role="alert"]')?.textContent).toContain('could not continue');
    expect(browser.replaced).toEqual([]);
    (el.querySelector('button') as HTMLButtonElement).click();
    await settle();
    await fixture.whenStable();

    expect(finished).toEqual(['app/primary_1', 'app/primary_1']);
    expect(browser.replaced).toEqual(['https://bank.example/']);
    expect(el.querySelector('[role="alert"]')).toBeNull();
  });

  it('does not submit a return meant for another assignment', async () => {
    const page = returnUrlFor('https://bank.example/', 'OCK-123', 'ASSIGN-WORKLIST OTHER');
    const { browser, finished } = await render({ label: 'Ockto' }, page, { savedState: 'STATE-1' });

    expect(finished).toEqual([]);
    expect(browser.assigned).toHaveLength(1);
  });

  it('acts only once when it re-renders', async () => {
    const { fixture, browser, pConn } = await render({ label: 'Ockto' });
    pConn.setConfig({ helperText: 'changed' });
    fixture.componentInstance.updateSelf();
    await fixture.whenStable();

    expect(browser.assigned).toHaveLength(1);
  });

  it('shows an error and stays when the Ockto app URL is missing', async () => {
    const { browser, el } = await render({ label: 'Ockto', ocktoAppUrl: '' });

    expect(browser.assigned).toEqual([]);
    expect(el.querySelector('[role="alert"]')?.textContent).toContain('Ockto app URL');
  });

  it('shows the value read-only and does not redirect', async () => {
    const { browser, el } = await render({ label: 'Ockto', value: 'OCK-9', readOnly: true });

    expect(browser.assigned).toEqual([]);
    expect(el.querySelector('.mapped')?.textContent).toBe('FieldValueList:OCK-9');
  });

  it('does not redirect without a form', async () => {
    const { browser } = await render({ label: 'Ockto' }, undefined, { withForm: false });

    expect(browser.assigned).toEqual([]);
  });

  it('does not redirect when disabled', async () => {
    const { browser } = await render({ label: 'Ockto', disabled: true });

    expect(browser.assigned).toEqual([]);
  });

  it('renders nothing and does not redirect when hidden', async () => {
    const { browser, el } = await render({ label: 'Ockto', visibility: false });

    expect(browser.assigned).toEqual([]);
    expect(el.textContent?.trim()).toBe('');
  });

  it('shows the helper text', async () => {
    const { el } = await render({ label: 'Ockto', helperText: 'You will log in with DigiD' });

    expect(el.textContent).toContain('You will log in with DigiD');
  });
});
