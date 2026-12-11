import { BankTextInputComponent } from './components/bank-text-input/bank-text-input.component';
import { IbanFieldComponent } from './components/iban-field/iban-field.component';
import { OcktoRedirectComponent } from './components/ockto-redirect/ockto-redirect.component';
import { LocalComponentMap } from './types';

/**
 * Overrides and custom components this package ships and maps by default. Keys are
 * Pega's component names. An app's own `localComponentMap` is applied after this one,
 * so it always wins; an app whose Pega name differs maps `IbanFieldComponent` itself.
 */
export const packageComponentMap: LocalComponentMap = {
  TextInput: BankTextInputComponent,
  DIXL_MediaCo_IBAN: IbanFieldComponent,
  DIXL_MediaCo_OcktoRedirect: OcktoRedirectComponent
};

/**
 * The map handed to the SDK: the package's overrides first (unless turned off), then the app's.
 */
export function buildComponentMap(
  localComponentMap: LocalComponentMap | undefined,
  useBuiltInOverrides = true
): LocalComponentMap {
  return { ...(useBuiltInOverrides ? packageComponentMap : {}), ...(localComponentMap ?? {}) };
}
