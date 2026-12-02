/**
 * Tests for the package's BankTextInputComponent (the `TextInput` override that
 * @swapnil-srivastava/constellation-angular maps by default). The package has no
 * test runner of its own, so its specs run here against the built package.
 */
import { TestBed } from '@angular/core/testing';
import { Component, Input, provideZonelessChangeDetection } from '@angular/core';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { ReactiveFormsModule } from '@angular/forms';
import { FieldWarningDirective } from '@pega/angular-sdk-components';
import {
  BankTextInputComponent,
  buildComponentMap,
  packageComponentMap
} from '@swapnil-srivastava/constellation-angular';
import { createFakePConnect, FakeFieldConfig, fieldInputs, provideFieldTestProviders } from './pconnect-test-helpers';

/** Stands in for the SDK's component-mapper, which needs the global PCore. */
// eslint-disable-next-line @angular-eslint/component-selector -- must match the SDK's selector to replace it
@Component({ selector: 'component-mapper', template: '<span class="mapped">{{ name }}</span>' })
class FakeMapperComponent {
  @Input() name = '';
  @Input() props: unknown;
}

async function render(config: FakeFieldConfig, state: { validateMessage?: string } = {}, withForm = true) {
  TestBed.configureTestingModule({
    imports: [BankTextInputComponent],
    providers: [provideZonelessChangeDetection(), provideNoopAnimations(), ...provideFieldTestProviders(state)]
  });
  TestBed.overrideComponent(BankTextInputComponent, {
    set: { imports: [ReactiveFormsModule, FieldWarningDirective, FakeMapperComponent] }
  });
  await TestBed.compileComponents();
  const pConn = createFakePConnect(config);
  const fixture = TestBed.createComponent(BankTextInputComponent);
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

describe('BankTextInputComponent', () => {
  it('renders a visible label linked to the input, and the value', async () => {
    const { el, input } = await render({ label: 'Company name', value: 'Polder BV' });
    const label = el.querySelector('label')!;
    expect(label.textContent).toContain('Company name');
    expect(label.getAttribute('for')).toBe(input()!.id);
    expect(input()!.value).toBe('Polder BV');
    expect(el.querySelector('.bank-field')?.classList).toContain('bank-field--filled');
  });

  it('starts with an empty control when the property has no value', async () => {
    const { fixture } = await render({ label: 'Company name', value: undefined });
    expect(fixture.componentInstance.fieldControl.value).toBe('');
  });

  it('shows an empty input, not "undefined", when the property has no value', async () => {
    const { fixture, input } = await render({ label: 'Company name', value: undefined });
    fixture.componentInstance.updateSelf();
    fixture.changeDetectorRef.markForCheck();
    await fixture.whenStable();
    expect(input()!.value).toBe('');
    // The control must hold '' too: an undefined control lets the browser print "undefined".
    expect(fixture.componentInstance.fieldControl.value).toBe('');
  });

  it('follows a value that arrives later from the store', async () => {
    const { fixture, el, pConn, input } = await render({ label: 'Company name', value: '' });
    expect(el.querySelector('.bank-field')?.classList).not.toContain('bank-field--filled');
    pConn.setConfig({ value: 'ACME BV' });
    fixture.componentInstance.updateSelf();
    fixture.changeDetectorRef.markForCheck();
    await fixture.whenStable();
    expect(input()!.value).toBe('ACME BV');
    expect(el.querySelector('.bank-field')?.classList).toContain('bank-field--filled');
  });

  it('shows the placeholder and test id', async () => {
    const { input } = await render({ label: 'IBAN', placeholder: 'NL00 BANK 0123 4567 89', testId: 'iban-1' });
    expect(input()!.placeholder).toBe('NL00 BANK 0123 4567 89');
    expect(input()!.getAttribute('data-test-id')).toBe('iban-1');
  });

  it('marks a required field on the input and with a visible marker', async () => {
    const { el, input } = await render({ label: 'Email', required: true });
    expect(input()!.required).toBe(true);
    expect(el.querySelector('.bank-field__required')?.textContent).toContain('*');
  });

  it('disables the input and styles the disabled state', async () => {
    const { el, input } = await render({ label: 'Email', disabled: true });
    expect(input()!.disabled).toBe(true);
    expect(el.querySelector('.bank-field')?.classList).toContain('bank-field--disabled');
  });

  it('renders nothing when hidden', async () => {
    const { el } = await render({ label: 'Email', visibility: false });
    expect(el.querySelector('input')).toBeNull();
    expect(el.querySelector('.mapped')).toBeNull();
  });

  it('renders the value read-only in display mode', async () => {
    const { el } = await render({ label: 'Email', value: 'a@b.com', displayMode: 'DISPLAY_ONLY' });
    expect(el.querySelector('input')).toBeNull();
    expect(el.querySelector('.mapped')?.textContent).toBe('FieldValueList');
  });

  it('renders read-only text when readOnly is set', async () => {
    const { el } = await render({ label: 'Email', value: 'a@b.com', readOnly: true });
    expect(el.querySelector('input')).toBeNull();
    expect(el.querySelector('.mapped')?.textContent).toBe('Text');
  });

  it('renders read-only text when there is no form', async () => {
    const { el } = await render({ label: 'Email', value: 'a@b.com' }, {}, false);
    expect(el.querySelector('input')).toBeNull();
    expect(el.querySelector('.mapped')?.textContent).toBe('Text');
  });

  it('links helper text with aria-describedby', async () => {
    const { el } = await render({ label: 'KvK number', helperText: '8 digits' });
    expect(el.querySelector('.bank-field__helper')?.textContent).toContain('8 digits');
    expect(describedBy(el)).toEqual(['8 digits']);
  });

  it('shows a field message in the warning style', async () => {
    const { el } = await render({
      label: 'KvK number',
      showFieldMessage: true,
      messageConfig: { visibility: true, content: 'Check this number' }
    });
    const helper = el.querySelector('.bank-field__helper') as HTMLElement;
    expect(helper.textContent).toContain('Check this number');
    expect(helper.style.color).toBe('var(--app-alert-warning-border-color)');
    expect(el.querySelector('.bank-field')?.classList).toContain('bank-field--warning');
  });

  it('shows the required error after the field is left empty', async () => {
    const { fixture, el, input } = await render({ label: 'Email', required: true, helperText: 'Work email' });
    input()!.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
    expect(el.querySelector('.bank-field')?.classList).toContain('bank-field--error');
    expect(input()!.getAttribute('aria-invalid')).toBe('true');
    expect(describedBy(el)).toEqual(['Work email', 'You must enter a value']);
  });

  it('shows a server validation message', async () => {
    const { fixture, el, input } = await render({ label: 'Email' }, { validateMessage: 'Email is not valid' });
    // FieldBase flags the control 100ms after it renders.
    await new Promise(resolve => setTimeout(resolve, 150));
    fixture.detectChanges();
    expect(el.querySelector('.bank-field__error')?.textContent).toContain('Email is not valid');
    expect(input()!.getAttribute('aria-invalid')).toBe('true');
  });

  it('clears error messages when the value changes', async () => {
    const { pConn, input } = await render({ label: 'Email', value: '' });
    input()!.value = 'new';
    input()!.dispatchEvent(new Event('change'));
    expect(pConn.calls.clearErrorMessages).toEqual(['.TestProperty']);
  });

  it('writes the value back on blur', async () => {
    const { pConn, input } = await render({ label: 'Email', value: '' });
    input()!.value = 'a@b.com';
    input()!.dispatchEvent(new Event('blur'));
    const actions = pConn.getActionsApi();
    expect(actions.calls.updateFieldValue).toEqual([['.TestProperty', 'a@b.com']]);
    expect(actions.calls.triggerFieldChange).toEqual([['.TestProperty', 'a@b.com']]);
  });

  it('keeps what the user typed when the store re-renders the field before blur', async () => {
    // Embedded data fields re-render on any store change, e.g. clearErrorMessages on change.
    const { fixture, pConn, input } = await render({ label: 'Company name', value: 'Polder' });
    input()!.value = 'Polder BV';
    input()!.dispatchEvent(new Event('input'));
    input()!.dispatchEvent(new Event('change'));
    fixture.componentInstance.updateSelf();
    await fixture.whenStable();
    expect(input()!.value).toBe('Polder BV');
    input()!.dispatchEvent(new Event('blur'));
    expect(pConn.getActionsApi().calls.updateFieldValue).toEqual([['.TestProperty', 'Polder BV']]);
  });

  it('replaces typed text when the stored value really changes', async () => {
    const { fixture, pConn, input } = await render({ label: 'Company name', value: 'Polder' });
    input()!.value = 'typed';
    input()!.dispatchEvent(new Event('input'));
    pConn.setConfig({ value: 'From server' });
    fixture.componentInstance.updateSelf();
    await fixture.whenStable();
    expect(input()!.value).toBe('From server');
  });

  it('shows the stored value when the store reverts what was written', async () => {
    const { fixture, pConn, input } = await render({ label: 'Company name', value: 'abc' });
    input()!.value = 'ABC';
    input()!.dispatchEvent(new Event('input'));
    input()!.dispatchEvent(new Event('blur'));
    pConn.setConfig({ value: 'abc' });
    fixture.componentInstance.updateSelf();
    await fixture.whenStable();
    expect(input()!.value).toBe('abc');
  });

  it('does not write back on blur when the value did not change', async () => {
    const { pConn, input } = await render({ label: 'Email', value: 'same' });
    input()!.dispatchEvent(new Event('blur'));
    expect(pConn.getActionsApi().calls.updateFieldValue).toEqual([]);
  });
});

describe('package component map', () => {
  it('maps TextInput to the bank-style input', () => {
    expect(packageComponentMap['TextInput']).toBe(BankTextInputComponent);
  });

  it("lets the app's own map win", () => {
    class AppTextInput {}
    const map = buildComponentMap({ TextInput: AppTextInput });
    expect(map['TextInput']).toBe(AppTextInput);
  });

  it('can turn the package overrides off', () => {
    expect(buildComponentMap({}, false)['TextInput']).toBeUndefined();
  });

  it('keeps the package map when the app has none', () => {
    expect(buildComponentMap(undefined)['TextInput']).toBe(BankTextInputComponent);
  });
});
