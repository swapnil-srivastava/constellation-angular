# IbanFieldComponent (custom component `DIXL_MediaCo_IBAN`)

An IBAN field for the Pega custom DX component `DIXL_MediaCo_IBAN` (Field, Text),
mapped by default in `packageComponentMap`. Spec: `docs/specs/2026-12-02-iban-field.md`.

- Groups the IBAN in blocks of 4 while typing and when shown read-only.
- On blur, checks the characters, the country code, the length for the country and the
  ISO 13616 mod-97 checksum. An invalid IBAN shows an error that says what to fix and is
  not written back. A valid one is written back without spaces, upper case.
- Shows "Bank: <name>" under the field for a valid Dutch IBAN with a known bank code.
- Looks like the package's bank text input (same classes and `--cx-field-*` tokens).

It extends the SDK's `FieldBase`, so config is resolved in `updateSelf`, errors are
cleared on change, and the value is written with `handleEvent(actionsApi, 'changeNblur', …)`.

## Using it in another Pega app

Publish a Field/Text component with the DX Component Builder, then map this class under
your published name: `localComponentMap: { MyOrg_MyLib_IBAN: IbanFieldComponent }`.
The helpers `normalizeIban`, `formatIban`, `validateIban` and `dutchBankName` are exported too.

## Config props

`label`, `value`, `placeholder`, `helperText`, `required`, `disabled`, `readOnly`,
`visibility`, `displayMode`, `hideLabel`, `testId`, and the field message.

## States

| State | Rendering |
| --- | --- |
| Editable | Bank-style box, grouped value, bank name under it |
| Required | `required` on the input and a `*` marker |
| Disabled | Grey box, input disabled |
| Read-only, display mode or no form | `FieldValueList` with the grouped value |
| Hidden | Nothing |
| Error (client or server) | Red border and message, `aria-invalid`, linked with `aria-describedby` |
