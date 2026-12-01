import { Component, forwardRef } from '@angular/core';
import { AbstractControl, ReactiveFormsModule, ValidationErrors } from '@angular/forms';
import {
  ComponentMapperComponent,
  FieldBase,
  FieldWarningDirective,
  handleEvent,
  PConnFieldProps
} from '@pega/angular-sdk-components';
import { dutchBankName, formatIban, normalizeIban, validateIban } from './iban';

let nextId = 0;

/**
 * IBAN field for the custom DX component `DIXL_MediaCo_IBAN`: groups the IBAN in
 * blocks of 4, checks the country length and mod-97 checksum on blur, and names the
 * Dutch bank. Store wiring is the SDK's own (extends FieldBase, like TextInput); the
 * look is the package's bank text input. Stores the IBAN without spaces.
 */
@Component({
  selector: 'cx-iban-field',
  imports: [ReactiveFormsModule, FieldWarningDirective, forwardRef(() => ComponentMapperComponent)],
  templateUrl: './iban-field.component.html',
  styleUrls: ['../bank-text-input/bank-text-input.component.scss', './iban-field.component.scss']
})
export class IbanFieldComponent extends FieldBase {
  configProps$!: PConnFieldProps;

  protected readonly inputId = `cx-iban-field-${++nextId}`;
  protected readonly helperId = `${this.inputId}-helper`;
  protected readonly bankId = `${this.inputId}-bank`;
  protected readonly errorId = `${this.inputId}-error`;

  /** The last value seen in the store, so only real store changes overwrite what the user typed. */
  private lastStoreValue: string | undefined;

  constructor() {
    super();
    // A real validator, so Angular keeps the error through enable() and re-validation.
    this.fieldControl.addValidators(ibanValidator);
  }

  override updateSelf(): void {
    this.configProps$ = this.pConn$.resolveConfigProps(this.pConn$.getConfigProps());
    this.updateComponentCommonProperties(this.configProps$);
    // value$ holds the grouped form, which FieldBase also puts in the control.
    const shown = formatIban(this.configProps$.value);
    this.value$ = shown;
    // FieldBase sets the control once in ngOnInit; follow later store changes, but
    // never overwrite what the user is typing when something else in the store changed.
    if (this.lastStoreValue !== undefined && shown !== this.lastStoreValue && this.fieldControl.value !== shown) {
      this.fieldControl.setValue(shown, { emitEvent: false });
    }
    this.lastStoreValue = shown;
  }

  protected get displayValue(): string {
    return formatIban(this.value$);
  }

  protected get bankName(): string | null {
    return this.showError ? null : dutchBankName(this.fieldControl.value);
  }

  protected get showError(): boolean {
    return this.fieldControl.invalid && this.fieldControl.touched;
  }

  protected get filled(): boolean {
    const value: unknown = this.fieldControl.value;
    return value !== null && value !== undefined && `${value}` !== '';
  }

  protected get describedBy(): string | null {
    const ids = [this.helperText ? this.helperId : '', this.bankName ? this.bankId : '', this.showError ? this.errorId : ''];
    const used = ids.filter(Boolean);
    return used.length ? used.join(' ') : null;
  }

  override getErrorMessage(): string {
    const ibanError: unknown = this.fieldControl.getError('iban');
    return typeof ibanError === 'string' && !this.fieldControl.hasError('message') ? ibanError : super.getErrorMessage();
  }

  /** Upper-case and group while typing, unless the caret is inside the value. */
  fieldOnInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.selectionStart !== null && input.selectionStart < input.value.length) return;
    const grouped = formatIban(input.value);
    if (grouped !== input.value) {
      input.value = grouped;
      this.fieldControl.setValue(grouped, { emitEvent: false });
    }
  }

  fieldOnChange(event: Event): void {
    const value = normalizeIban((event.target as HTMLInputElement).value);
    if (value !== normalizeIban(this.value$)) {
      this.pConn$.clearErrorMessages({ property: this.propName });
    }
  }

  fieldOnBlur(event: Event): void {
    const input = event.target as HTMLInputElement;
    const value = normalizeIban(input.value);
    this.fieldControl.markAsTouched();
    if (value && validateIban(value)) return; // the validator shows the message; keep it out of the store
    input.value = formatIban(value);
    this.fieldControl.setValue(input.value, { emitEvent: false });
    if (value !== normalizeIban(this.value$)) {
      handleEvent(this.actionsApi, 'changeNblur', this.propName, value);
    }
  }
}

/** Flags a non-empty value that is not a valid IBAN; the error value is the message. */
function ibanValidator(control: AbstractControl): ValidationErrors | null {
  const value = control.value as string | null | undefined;
  const error = value ? validateIban(value) : null;
  return error ? { iban: error } : null;
}
