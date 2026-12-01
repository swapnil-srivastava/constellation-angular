import { BankTextInputComponent } from './components/bank-text-input/bank-text-input.component';
import { LocalComponentMap } from './types';

/**
 * Overrides this package ships and maps by default. Keys are Pega's component names.
 * An app's own `localComponentMap` is applied after this one, so it always wins.
 */
export const packageComponentMap: LocalComponentMap = {
  TextInput: BankTextInputComponent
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
