# @swapnil-srivastava/constellation-angular

Embed a Pega Constellation case in any Angular 21 app. Built on Pega's `@pega/angular-sdk-components` 26.1.x (Infinity '26), which supplies RootContainer, FlowContainer, Assignment and all field components.

## Install

```bash
pnpm add @swapnil-srivastava/constellation-angular @pega/angular-sdk-components@~26.1.10 @pega/auth @angular/material
pnpm add -D @pega/constellationjs@~26.1.0
```

## Use

```ts
// main.ts
bootstrapApplication(AppComponent, {
  providers: [
    provideZonelessChangeDetection(),
    provideHttpClient(),
    provideAnimations(),
    provideConstellation({ localComponentMap: {} }) // reads ./sdk-config.json, or pass { sdkConfig }
  ]
});
```

```html
<cx-embed-case caseType="ORG-App-Work-MyCase" (completed)="onDone()" (cancelled)="onCancel()" />
```

```scss
// styles.scss
@use '@swapnil-srivastava/constellation-angular/styles/constellation';
```

| API | Purpose |
| --- | --- |
| `provideConstellation(options)` | `sdkConfig` (skip the sdk-config.json fetch), `localComponentMap` (custom and override components), `useBuiltInOverrides` (default true), `mashupRootId`, `appName`. |
| `<cx-embed-case>` | Inputs `caseType`, `startingFields`, `pageName` (default `pyEmbedAssignment`). Outputs `started`, `cancelled`, `completed`, `failed`. |
| `ConstellationBootstrapService.start()` | Login + PCore bootstrap once per page; resolves the root PConnect. |
| `packageComponentMap` | Overrides this package maps by default (see below). |

## Built-in overrides

The package maps these Pega components to its own versions. Your `localComponentMap` is applied after them, so a key there replaces the package's component. To use only Pega's components, pass `provideConstellation({ useBuiltInOverrides: false })`.

| Pega component | Package component | Look |
| --- | --- | --- |
| `TextInput` | `BankTextInputComponent` | Square box, 2px border, label inside the box above the value, helper and error text below. States: hover, focus (3px ring), filled, required, error, warning, disabled, read-only, display-only, hidden. Details in `src/lib/components/bank-text-input/README.md`. |

Retheme it with CSS custom properties (`--cx-field-border`, `--cx-field-focus-ring`, `--cx-field-error`, `--cx-field-font` and others) on `cx-bank-text-input` or any ancestor.

## Host app assets

Copy these in `angular.json` `assets` (see the demo app):

- `@pega/constellationjs/dist/bootstrap-shell.*` and `lib_asset.json` → `constellation/`
- `@pega/constellationjs/dist/constellation-core.*` → `constellation/prerequisite/`, and `dist/js/**` → `constellation/prerequisite/js/`
- this package's `assets/icons/*.svg` → `constellation/assets/icons/`
- `@pega/auth/lib/oauth-client/auth.html` → `/`

## Limits

One embedded case per page: PCore, the bootstrap shell and the component map are window globals.
Not affiliated with Pegasystems. See NOTICE for adapted files and licences.
