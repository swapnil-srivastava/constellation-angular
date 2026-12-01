# Spec: ASN colour palette across the demo app

Requirement IDs: CX-08 (accessible UI: WCAG 2.1 AA contrast). No new CX ID; this is a visual theme for the host app.

## Ask
Swapnil, 2026-12-01: "Use ASN Color Plate in the website throughout." The website is the demo host app
(`apps/demo`, live at constellation-angular.vercel.app): the live case page, `/story` and `/slides`.

## Scope
- Host app only. The npm package is not changed (it is changed only when Swapnil asks for it).
  The package's bank-style text input already uses ASN's greys and error red, so it matches without a change.
- Colours only. No ASN logo, font, icons or shapes. Typography stays Roboto.

## Source
ASN Bank's public stylesheet `static.asn.nl/style/style.css` (`@asn/style` 1.0.6), light theme custom properties,
read 2026-12-01. Values are copied as hex codes into our own tokens in `apps/demo/src/_asn-theme.scss`.

| ASN token (light) | Value | Our token |
| --- | --- | --- |
| `--color-background-button-primary`, `--color-text-heading-primary` | #1f7d65 | `--mat-sys-primary` |
| `--color-background-button-primary-hover` | #175c4a | `--mat-sys-on-primary-container` |
| `--color-background-header`, `--color-background-panel-secondary` | #ebf7f4 | `--mat-sys-primary-container` |
| `--color-link`, `--color-selected` | #761234 | `--mat-sys-secondary` (links) |
| `--color-link-hover` | #590e27 | `--mat-sys-on-secondary-container` |
| `--color-background-panel-primary` | #fdf3e5 | `--mat-sys-secondary-container` |
| `--color-text-header-link-hover` | #ce3531 | `--mat-sys-tertiary` |
| `--color-background-card-message-hover` | #fadeb8 | `--mat-sys-tertiary-container` |
| `--color-text-primary` | #373737 | `--mat-sys-on-surface`, `--mat-sys-on-background` |
| `--color-border` | #8c8c8c | `--mat-sys-outline` |
| `--color-border-card` | #ddd | `--mat-sys-outline-variant` |
| `--color-background-hover`, `--color-background-footer`, `--color-horizontal-rule-tab-bar` | #f5f5f5, #eee, #e3e3e3 | surface containers |
| `--color-error`, `--color-background-error` | #d21f1e, #ffeded | `--mat-sys-error`, `--mat-sys-error-container` |
| `--color-background-toast` | #272727 | `--mat-sys-inverse-surface` |

One deviation: ASN's small text grey #6e6e6e is 4.4:1 on #eee, below AA, so `--mat-sys-on-surface-variant` is #595959.
ASN's coral `--color-primary` #ed5d4c is 3.3:1 on white, so it is kept for non-text use only (`tertiary-fixed-dim`).

## How it is applied
- `apps/demo/src/_asn-theme.scss` defines `.asn { --mat-sys-*: … }` plus the SDK's `--app-*` variables
  (alert colours, details status, icon filter).
- `styles.scss` loads it after the package styles, and `index.html` puts `asn` on `<body>`, so it wins over the
  package's `.light` (violet) theme with the same specificity.
- Every page already reads `--mat-sys-*` tokens, so the shell, the case form, `/story` and `/slides` all follow.
- Links on `/story` and `/slides` move from primary to secondary, as ASN uses burgundy for links.

## Accessibility (CX-08)
Contrast of every token pair the app uses (WCAG 2.1 relative luminance):

| Pair | Colours | Ratio | Needed |
| --- | --- | --- | --- |
| on-primary / primary (header, CTA) | #fff on #1f7d65 | 5.02:1 | 4.5:1 |
| primary text / background | #1f7d65 on #fff | 5.02:1 | 4.5:1 |
| primary text / surface-container-low | #1f7d65 on #f5f5f5 | 4.61:1 | 4.5:1 |
| on-primary-container / primary-container | #175c4a on #ebf7f4 | 7.18:1 | 4.5:1 |
| secondary (links) / background | #761234 on #fff | 11.02:1 | 4.5:1 |
| on-secondary-container / secondary-container | #590e27 on #fdf3e5 | 12.61:1 | 4.5:1 |
| on-surface / surface | #373737 on #fff | 11.90:1 | 4.5:1 |
| on-surface / surface-container | #373737 on #eee | 10.26:1 | 4.5:1 |
| on-surface-variant / surface | #595959 on #fff | 7.00:1 | 4.5:1 |
| on-surface-variant / surface-container-low | #595959 on #f5f5f5 | 6.42:1 | 4.5:1 |
| on-surface-variant / surface-container | #595959 on #eee | 6.04:1 | 4.5:1 |
| tertiary / surface | #ce3531 on #fff | 5.03:1 | 4.5:1 |
| on-tertiary-container / tertiary-container | #373737 on #fadeb8 | 9.19:1 | 4.5:1 |
| error / surface | #d21f1e on #fff | 5.31:1 | 4.5:1 |
| on-error-container / error-container | #d21f1e on #ffeded | 4.70:1 | 4.5:1 |
| outline / surface (non-text) | #8c8c8c on #fff | 3.36:1 | 3:1 |
| focus ring (primary, on-primary) | #1f7d65 / #fff | 5.02:1 | 3:1 |

Focus rings, labels, keyboard order and `aria-*` are unchanged.

## Acceptance
- [ ] Header, buttons, headings and stat figures are ASN green; links are burgundy; status pills are cream.
- [ ] The Pega case form (flow container, buttons, inputs) uses the same palette.
- [ ] No text pair below 4.5:1; outlines and focus rings at least 3:1.
- [ ] `pnpm verify` passes.
