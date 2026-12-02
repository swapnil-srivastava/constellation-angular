/**
 * Tests for the package's IbanFieldComponent (mapped by default as `DIXL_MediaCo_IBAN`)
 * and its IBAN helpers. The package has no test runner of its own, so its specs run
 * here against the built package. Spec: docs/specs/2026-12-02-iban-field.md.
 */
import { TestBed } from '@angular/core/testing';
import { Component, Input, provideZonelessChangeDetection } from '@angular/core';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { ReactiveFormsModule } from '@angular/forms';
import { FieldWarningDirective } from '@pega/angular-sdk-components';
import {
  buildComponentMap,
  dutchBankName,
  formatIban,
  IbanFieldComponent,
  normalizeIban,
  packageComponentMap,
  validateIban
} from '@swapnil-srivastava/constellation-angular';
import { createFakePConnect, FakeFieldConfig, fieldInputs, provideFieldTestProviders } from './pconnect-test-helpers';

const VALID = 'NL91ABNA0417164300';
const BAD_CHECKSUM = 'NL91ABNA0417164301';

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

async function render(config: FakeFieldConfig, state: { validateMessage?: string } = {}, withForm = true) {
  TestBed.configureTestingModule({
    imports: [IbanFieldComponent],
    providers: [provideZonelessChangeDetection(), provideNoopAnimations(), ...provideFieldTestProviders(state)]
  });
  TestBed.overrideComponent(IbanFieldComponent, {
    set: { imports: [ReactiveFormsModule, FieldWarningDirective, FakeMapperComponent] }
  });
  await TestBed.compileComponents();
  const pConn = createFakePConnect(config);
  const fixture = TestBed.createComponent(IbanFieldComponent);
  const inputs = fieldInputs(pConn);
  fixture.componentRef.setInput('pConn$', inputs.pConn$);
  if (withForm) fixture.componentRef.setInput('formGroup$', inputs.formGroup$);
  await fixture.whenStable();
  const el = fixture.nativeElement as HTMLElement;
  return { fixture, pConn, el, input: () => el.querySelector('input') };
}

function describedBy(el: HTMLElement): string[] {
  const ids = el.querySelector('input')?.getAttribute('aria-describedby') ?? '';
  return ids.split(' ').filter(Boolean).map(id => el.querySelector(`#${id}`)?.textContent?.trim() ?? `missing #${id}`);
}

async function typeAndBlur(fixture: { whenStable(): Promise<unknown> }, input: HTMLInputElement, text: string) {
  input.value = text;
  input.dispatchEvent(new Event('input'));
  input.dispatchEvent(new Event('change'));
  input.dispatchEvent(new Event('blur'));
  await fixture.whenStable();
}

describe('IBAN helpers', () => {
  it('normalizes spaces and case', () => {
    expect(normalizeIban(' nl91 abna 0417 1643 00 ')).toBe(VALID);
  });

  it('groups in blocks of 4', () => {
    expect(formatIban(VALID)).toBe('NL91 ABNA 0417 1643 00');
    expect(formatIban('nl91ab')).toBe('NL91 AB');
  });

  it('accepts a valid IBAN', () => {
    expect(validateIban(VALID)).toBeNull();
    expect(validateIban('BE68 5390 0754 7034')).toBeNull();
  });

  it('rejects a wrong checksum', () => {
    expect(validateIban(BAD_CHECKSUM)).toBe('This IBAN has a typing error. Check the digits');
  });

  it('rejects the wrong length for the country', () => {
    expect(validateIban('NL91ABNA041716430')).toBe('A Dutch IBAN has 18 characters');
  });

  it('rejects a missing country code', () => {
    expect(validateIban('9100ABNA0417164300')).toBe('Start with the country code, for example NL');
  });

  it('rejects other characters', () => {
    expect(validateIban('NL91-ABNA-0417164300')).toBe('Use only letters and digits');
  });

  it('names Dutch banks from the bank code', () => {
    expect(dutchBankName(VALID)).toBe('ABN AMRO');
    expect(dutchBankName('NL44RABO0123456789')).toBe('Rabobank');
    expect(dutchBankName('BE68539007547034')).toBeNull();
  });
});

describe('IbanFieldComponent', () => {
  it('renders a visible label linked to the input, and the value grouped', async () => {
    const { el, input } = await render({ label: 'IBAN', value: VALID });
    const label = el.querySelector('label')!;
    expect(label.textContent).toContain('IBAN');
    expect(label.getAttribute('for')).toBe(input()!.id);
    expect(input()!.value).toBe('NL91 ABNA 0417 1643 00');
  });

  it('marks a required field on the input and with a visible marker', async () => {
    const { el, input } = await render({ label: 'IBAN', required: true });
    expect(input()!.required).toBe(true);
    expect(el.querySelector('.bank-field__required')?.textContent).toContain('*');
  });

  it('disables the input', async () => {
    const { el, input } = await render({ label: 'IBAN', disabled: true });
    expect(input()!.disabled).toBe(true);
    expect(el.querySelector('.bank-field')?.classList).toContain('bank-field--disabled');
  });

  it('renders nothing when hidden', async () => {
    const { el } = await render({ label: 'IBAN', visibility: false });
    expect(el.querySelector('input')).toBeNull();
    expect(el.querySelector('.mapped')).toBeNull();
  });

  it('shows the grouped value in display mode', async () => {
    const { el } = await render({ label: 'IBAN', value: VALID, displayMode: 'DISPLAY_ONLY' });
    expect(el.querySelector('input')).toBeNull();
    expect(el.querySelector('.mapped')?.textContent).toBe('FieldValueList:NL91 ABNA 0417 1643 00');
  });

  it('shows the grouped value when read-only', async () => {
    const { el } = await render({ label: 'IBAN', value: VALID, readOnly: true });
    expect(el.querySelector('input')).toBeNull();
    expect(el.querySelector('.mapped')?.textContent).toBe('FieldValueList:NL91 ABNA 0417 1643 00');
  });

  it('groups the value while typing', async () => {
    const { input } = await render({ label: 'IBAN', value: '' });
    input()!.value = 'nl91abna04';
    input()!.dispatchEvent(new Event('input'));
    expect(input()!.value).toBe('NL91 ABNA 04');
  });

  it('shows the checksum error on blur and does not write it back', async () => {
    const { fixture, el, pConn, input } = await render({ label: 'IBAN', value: '', helperText: 'Your current account' });
    await typeAndBlur(fixture, input()!, BAD_CHECKSUM);
    expect(input()!.getAttribute('aria-invalid')).toBe('true');
    expect(el.querySelector('.bank-field')?.classList).toContain('bank-field--error');
    expect(describedBy(el)).toEqual(['Your current account', 'This IBAN has a typing error. Check the digits']);
    expect(pConn.getActionsApi().calls.updateFieldValue).toEqual([]);
  });

  it('writes a valid IBAN back without spaces and names the bank', async () => {
    const { fixture, el, pConn, input } = await render({ label: 'IBAN', value: '' });
    await typeAndBlur(fixture, input()!, 'nl91 abna 0417 1643 00');
    const actions = pConn.getActionsApi();
    expect(actions.calls.updateFieldValue).toEqual([['.TestProperty', VALID]]);
    expect(actions.calls.triggerFieldChange).toEqual([['.TestProperty', VALID]]);
    expect(input()!.getAttribute('aria-invalid')).toBeNull();
    expect(describedBy(el)).toEqual(['Bank: ABN AMRO']);
  });

  it('writes an emptied value back so required can catch it', async () => {
    const { fixture, pConn, input } = await render({ label: 'IBAN', value: VALID });
    await typeAndBlur(fixture, input()!, '');
    expect(pConn.getActionsApi().calls.updateFieldValue).toEqual([['.TestProperty', '']]);
  });

  it('does not write back on blur when the value did not change', async () => {
    const { fixture, pConn, input } = await render({ label: 'IBAN', value: VALID });
    input()!.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
    expect(pConn.getActionsApi().calls.updateFieldValue).toEqual([]);
  });

  it('keeps the error when the field re-renders', async () => {
    const { fixture, el, input } = await render({ label: 'IBAN', value: '' });
    await typeAndBlur(fixture, input()!, BAD_CHECKSUM);
    fixture.componentInstance.updateSelf();
    fixture.changeDetectorRef.markForCheck();
    await fixture.whenStable();
    expect(input()!.getAttribute('aria-invalid')).toBe('true');
    expect(el.querySelector('.bank-field__error')?.textContent).toContain('typing error');
  });

  it('does not overwrite what the user typed when something else in the store changes', async () => {
    const { fixture, input } = await render({ label: 'IBAN', value: VALID });
    input()!.value = 'NL44 RABO';
    input()!.dispatchEvent(new Event('input'));
    fixture.componentInstance.updateSelf();
    await fixture.whenStable();
    expect(input()!.value).toBe('NL44 RABO');
  });

  it('follows a new value from the store', async () => {
    const { fixture, pConn, input } = await render({ label: 'IBAN', value: VALID });
    pConn.setConfig({ value: 'NL44RABO0123456789' });
    fixture.componentInstance.updateSelf();
    fixture.changeDetectorRef.markForCheck();
    await fixture.whenStable();
    expect(input()!.value).toBe('NL44 RABO 0123 4567 89');
  });

  it('clears error messages when the value changes', async () => {
    const { pConn, input } = await render({ label: 'IBAN', value: '' });
    input()!.value = 'NL';
    input()!.dispatchEvent(new Event('change'));
    expect(pConn.calls.clearErrorMessages).toEqual(['.TestProperty']);
  });

  it('shows a server validation message', async () => {
    const { fixture, el, input } = await render({ label: 'IBAN' }, { validateMessage: 'IBAN not found' });
    // FieldBase flags the control 100ms after it renders.
    await new Promise(resolve => setTimeout(resolve, 150));
    fixture.detectChanges();
    expect(el.querySelector('.bank-field__error')?.textContent).toContain('IBAN not found');
    expect(input()!.getAttribute('aria-invalid')).toBe('true');
  });
});

describe('package component map: IBAN', () => {
  it('maps DIXL_MediaCo_IBAN to the IBAN field', () => {
    expect(packageComponentMap['DIXL_MediaCo_IBAN']).toBe(IbanFieldComponent);
  });

  it("lets the app's own map win", () => {
    class AppIban {}
    expect(buildComponentMap({ DIXL_MediaCo_IBAN: AppIban })['DIXL_MediaCo_IBAN']).toBe(AppIban);
  });
});
