import { Component, forwardRef } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import {
  ComponentMapperComponent,
  FieldBase,
  FieldWarningDirective,
  handleEvent,
  PConnFieldProps
} from '@pega/angular-sdk-components';

let nextId = 0;

/**
 * Override for the SDK's `TextInput`: same store wiring (extends FieldBase, like the
 * SDK's TextInputComponent), with a bank-style look: a square box with a 2px border,
 * the label inside the box above the value, helper and error text under it.
 * Mapped by default through `packageComponentMap`; an app can still replace it.
 */
@Component({
  selector: 'cx-bank-text-input',
  imports: [ReactiveFormsModule, FieldWarningDirective, forwardRef(() => ComponentMapperComponent)],
  templateUrl: './bank-text-input.component.html',
  styleUrl: './bank-text-input.component.scss'
})
export class BankTextInputComponent extends FieldBase {
  configProps$!: PConnFieldProps;

  protected readonly inputId = `cx-bank-text-input-${++nextId}`;
  protected readonly helperId = `${this.inputId}-helper`;
  protected readonly errorId = `${this.inputId}-error`;

  override ngOnInit(): void {
    super.ngOnInit();
    // FieldBase puts value$ in the control, which is undefined for an empty property.
    if (this.fieldControl.value === null || this.fieldControl.value === undefined) {
      this.fieldControl.setValue(this.lastStoreValue ?? '', { emitEvent: false });
    }
  }

  override updateSelf(): void {
    this.configProps$ = this.pConn$.resolveConfigProps(this.pConn$.getConfigProps());
    this.updateComponentCommonProperties(this.configProps$);
    const { value } = this.configProps$;
    this.value$ = value;
    // FieldBase sets the control once in ngOnInit; follow later changes of the stored
    // value, but never overwrite what the user is typing when something else in the
    // store changed (embedded data fields re-render on every store update).
    const stored = value ?? '';
    // A different pConn$ (the SDK reuses instances) always resyncs.
    const rebound = this.syncedPConn !== this.pConn$;
    // An empty control (null/undefined after FieldBase's first setValue) is always filled in.
    const unset = this.fieldControl.value === null || this.fieldControl.value === undefined;
    if ((rebound || unset || stored !== this.lastStoreValue) && this.fieldControl.value !== stored) {
      this.fieldControl.setValue(stored, { emitEvent: false });
    }
    this.syncedPConn = this.pConn$;
    this.lastStoreValue = stored;
  }

  /** The last stored value this field synced to, and the pConn$ it came from. */
  private lastStoreValue: string | undefined;
  private syncedPConn: unknown;

  /** Errors show once the field was left (or the server flagged it), like the SDK's mat-error. */
  protected get showError(): boolean {
    return this.fieldControl.invalid && this.fieldControl.touched;
  }

  protected get describedBy(): string | null {
    const ids = [this.helperText ? this.helperId : '', this.showError ? this.errorId : ''].filter(Boolean);
    return ids.length ? ids.join(' ') : null;
  }

  protected get filled(): boolean {
    const value: unknown = this.fieldControl.value;
    return value !== null && value !== undefined && `${value}` !== '';
  }

  fieldOnChange(event: Event): void {
    const oldVal = this.value$ ?? '';
    if ((event.target as HTMLInputElement).value.toString() !== oldVal.toString()) {
      this.pConn$.clearErrorMessages({ property: this.propName });
    }
  }

  fieldOnBlur(event: Event): void {
    const oldVal = this.value$ ?? '';
    const value = (event.target as HTMLInputElement).value;
    if (value.toString() !== oldVal.toString()) {
      // Count the written value as last synced, so a store reply that reverts or
      // normalizes it still reaches the input.
      this.lastStoreValue = value;
      handleEvent(this.actionsApi, 'changeNblur', this.propName, value);
    }
  }
}
