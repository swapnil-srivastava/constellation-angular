# New component spec: IBAN field (AI-built)

Requirement IDs: CX-04, CX-05, CX-08 (the AI build in the hand-versus-AI comparison; KvK number stays the hand-built baseline)
Status: approved by Swapnil, 2026-12-02

## Purpose
Business Account Opening asks for the company's existing bank account. The SDK's TextInput accepts any text, so a mistyped IBAN only fails later in review. This field groups the IBAN in blocks of 4, checks the length for the country and the ISO 13616 mod-97 checksum, and names the Dutch bank from the bank code, so typing mistakes are caught on the screen.

## Where it is used
- Case type: `DIXL-MediaCo-Work-BusinessAccountOpening` (Pega branch BAO-Feature)
- View and field: the view of screen 6 "Verify existing bank account" → the `IBAN` field. Set by hand in Infinity Studio: Display as "IBAN" (the published component).
- Published to Pega as `DIXL_MediaCo_IBAN` (Field, Text) in ruleset `CustomDXComponents` 01-01-01, from the fork `swapnil-srivastava/angular-sdk`. Only the React preview copy and `config.json` go to Pega.
- Shipped by the npm package: `packages/constellation-angular/src/lib/components/iban-field/`, class `IbanFieldComponent`, selector `cx-iban-field`, mapped in `packageComponentMap` under `DIXL_MediaCo_IBAN`. Swapnil asked for the package change (2026-12-01). Another Pega app maps the exported class under its own name in its `localComponentMap`.

## Config props (from Pega)
The standard field props from the generated `config.json`: label, value, placeholder, helperText, required, readOnly, disabled, visibility, displayMode, testId. No custom props.

## Data
No data page. The stored value is the IBAN without spaces, upper case (`NL91ABNA0417164300`). Spaces are display only.

## Behaviour
- While typing: upper-case letters and show groups of 4 (`NL91 ABNA 0417 1643 00`) when typing at the end of the value.
- On change: if the value differs, `pConn$.clearErrorMessages({ property: propName })`.
- On blur: empty writes back empty (if it changed; `required` handles the rest). Otherwise check:
  - characters other than letters and digits → "Use only letters and digits"
  - unknown or short country code → "Start with the country code, for example NL"
  - wrong length for the country (NL 18; BE 16, DE 22, FR 27, LU 20, GB 22, ES 24, IT 27; others 15 to 34) → "A Dutch IBAN has 18 characters" (country name or "This IBAN" otherwise)
  - mod-97 fails → "This IBAN has a typing error. Check the digits"
  - On an error, show it and do not write back. When valid, write the stored form with `handleEvent(actionsApi, 'changeNblur', propName, value)`.
- For a valid Dutch IBAN with a known bank code, show "Bank: <name>" under the field (ABNA ABN AMRO, ASNB ASN Bank, BUNQ bunq, INGB ING, KNAB Knab, RABO Rabobank, RBRB RegioBank, SNSB SNS, TRIO Triodos Bank, FVLB Van Lanschot Kempen, NNBA Nationale-Nederlanden).
- Server validation messages show the same way as the client message.

## States
- [x] Editable
- [x] Required (visible marker and `required` on the input)
- [x] Read-only / display mode (grouped value through `FieldValueList`)
- [x] Disabled
- [x] Hidden
- [x] Validation message (client and server)
- [x] Empty value

## Look
The package's bank text input: same `bank-field` classes and `--cx-field-*` tokens, by reusing its stylesheet. Monospace digits are not used; the grouping alone makes it readable. `inputmode="text"`, `autocapitalize="characters"`, `autocomplete="off"`, `spellcheck="false"`, `maxlength="42"`.

## Accessibility
- Visible label tied to the input with `for`.
- Helper text, the bank name and the error are linked with `aria-describedby`; the error region is `aria-live="polite"`; `aria-invalid` on error.
- Keyboard: plain text input, no custom keys.
- Errors say what to do.

## Acceptance tests
`apps/demo/src/testing/iban-field.spec.ts` (the package has no test runner).
- [x] Pure helpers: normalize, format, validate (valid NL, checksum error, length, country, characters), bank name.
- [x] Renders the label and the stored value grouped.
- [x] Required: `required` and the visible marker.
- [x] Display mode and read-only show the grouped value.
- [x] Disabled.
- [x] Hidden renders nothing.
- [x] Typing groups the value.
- [x] A wrong checksum on blur shows the error, sets `aria-invalid` and makes no `changeNblur` call.
- [x] A valid IBAN on blur writes the stored form back and shows the bank.
- [x] Change clears errors.
- [x] A server validation message is shown.
- [x] `packageComponentMap` maps `DIXL_MediaCo_IBAN`, and the app's map still wins.

## Out of scope
- Checking that the account exists or belongs to the company (that is the case's VerifyExistingBankAccount step).
- Filling the case's separate BankName field from the IBAN.
