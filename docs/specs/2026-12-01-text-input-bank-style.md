# Override spec: TextInput → bank-style text input (in the package)

Requirement IDs: CX-06 (override an SDK component), CX-08 (accessible fields)

Status: approved by Swapnil 2026-12-01; built.

## What is replaced
- SDK component key: `TextInput`
- Override component: `BankTextInputComponent` in `packages/constellation-angular/src/lib/components/bank-text-input/`
- Mapped in the package, not the demo app: a new `packageComponentMap` in
  `packages/constellation-angular/src/lib/component-map.ts`. The bootstrap service passes
  `{ ...packageComponentMap, ...options.localComponentMap }` to `getSdkComponentMap`, so an
  app can still replace `TextInput` with its own component, or turn the package's
  overrides off with `provideConstellation({ useBuiltInOverrides: false })`.
- Package version 0.1.0 → 0.2.0 (`feat`).

## Visual reference
Modelled on the text inputs of a Dutch retail bank's public mortgage calculator
(observed 2026-12-01). Written as our own CSS with our own token names. No logo, font
files or other brand assets are copied. The bank's typeface is proprietary, so the
field uses the system sans-serif stack (no web font download).

| Part | Value |
| --- | --- |
| Box | white background, 2px solid border `#8c8c8c`, square corners (radius 0), full width, min-height 48px |
| Label | inside the box, top left, 13px, text colour `#373737`; value sits under it at 16px / 24px line height; padding 12px 12px 4px |
| Hover and focus | border `#6e6e6e` |
| Keyboard focus (`:focus-visible`) | `box-shadow: 0 0 0 3px #58595b` outside the border |
| Error | border and message `#d21f1e`, background `#ffeded` |
| Disabled | background `#eee`, border and text `#bbb` |
| Helper text | under the box, 13px, muted grey, indented 12px |
| Required | visible `*` after the label, plus `required` on the input |

## Mapping
| SDK / Pega prop | Field part | Notes |
| --- | --- | --- |
| label | `<label for>` inside the box | visible; visually hidden (still read out) when `hideLabel` is set, like the SDK |
| value | `<input>` value | |
| required | `required` + `*` marker | |
| disabled | `FieldBase` disables `fieldControl` | disabled tokens |
| readOnly / no form | SDK `Text` | read-only text, same as the SDK's TextInput |
| displayMode | `FieldValueList` | `DISPLAY_ONLY`, `STACKED_LARGE_VAL` |
| helperText | text under the box | linked by `aria-describedby` |
| validation message | error text under the box | `aria-invalid`, linked by `aria-describedby` |
| placeholder | `placeholder` | |
| testId | `data-test-id` | |

## Behaviour that must not change
- Extends the SDK's `FieldBase`; no change to the store wiring.
- Value written back with `handleEvent(actionsApi, 'changeNblur', propName, value)` on blur.
- Errors cleared with `pConn$.clearErrorMessages` on change.
- Display mode and read-only render the value as text.
- Hidden (`visibility` false) renders nothing.

## Accessibility (CX-08)
- Contrast: border `#8c8c8c` on white 3.4:1 (non-text, ≥ 3:1); text `#373737` 12:1;
  error `#d21f1e` on white 5.3:1 and on `#ffeded` 4.7:1; focus ring `#58595b` 7:1.
- Focus is always visible: 3px ring on keyboard focus, darker border on any focus.
- `aria-describedby` points at helper text and error text when present.

## Acceptance tests
- [ ] Every TextInput in the Business Account Opening and Add-on Services views shows the new look.
- [ ] Same behaviour tests as `apps/demo/src/testing/reference-text-input.spec.ts`: label and value,
      required, read-only or display mode, disabled, hidden, validation message, change clears errors,
      blur writes the value.
- [ ] `aria-describedby` and `aria-invalid` are set as above.
- [ ] An app's own `TextInput` in `localComponentMap` still wins over the package's.
