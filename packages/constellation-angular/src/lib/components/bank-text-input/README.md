# BankTextInputComponent (`TextInput` override)

Replaces the SDK's `TextInput` with a bank-style field. Mapped by default in
`packageComponentMap`; put your own `TextInput` in `localComponentMap` to replace it.
Spec: `docs/specs/2026-12-01-text-input-bank-style.md` (CX-06, CX-08).

It extends the SDK's `FieldBase`, so the store wiring is the SDK's own: config is
resolved in `updateSelf`, errors are cleared on change, and the value is written back
with `handleEvent(actionsApi, 'changeNblur', …)` on blur.

## Config props

`label`, `value`, `placeholder`, `helperText`, `required`, `disabled`, `readOnly`,
`visibility`, `displayMode`, `hideLabel`, `testId`, and the field message
(`showFieldMessage` + `messageConfig`).

## States

| State | Look |
| --- | --- |
| Default | white box, 2px `#8c8c8c` border, square corners, label 13px inside the box, value 16px under it |
| Hover | border `#6e6e6e` |
| Focus | border `#6e6e6e` and a 3px `#58595b` ring outside the box |
| Filled | `bank-field--filled` class on the wrapper |
| Required | `required` on the input and a red `*` after the label |
| Error (after blur, or a server message) | red border, light red fill, bold red message under the box; `aria-invalid="true"` |
| Warning (field message) | helper text and border in the SDK's warning colour |
| Disabled | grey fill, light grey border and text |
| Read-only or no form | SDK `Text` component |
| Display only | SDK `FieldValueList` component |
| Hidden | nothing rendered |

Helper text and the error message are linked to the input with `aria-describedby`.
The error area is `aria-live="polite"`.

## Theming

All colours, the font, the radius and the space under each field are custom properties
with defaults (`--cx-field-*`), for example `--cx-field-gap` (24px). Set them on `:root`
or any wrapper. The gap is 0 after the last field of a region, inside SDK editable tables
and inside list-view filter grids, which space their items already. Hidden, read-only and
display-only fields add no gap. The font falls back to the system sans-serif stack; no web
font is loaded.
