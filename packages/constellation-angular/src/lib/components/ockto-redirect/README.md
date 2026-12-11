# OcktoRedirectComponent (custom component `DIXL_MediaCo_OcktoRedirect`)

Sends the customer from a Pega step to a separate Ockto app and submits that step when they
come back. Mapped by default in `packageComponentMap`. Spec: `docs/specs/2026-12-11-ockto-redirect.md`.

- First visit: redirects to `ocktoAppUrl?caseId=…&assignmentId=…&returnUrl=…` and shows a
  "Continue to Ockto" link in case the redirect is blocked.
- Return (`?assignmentId=<this assignment>&ocktoRef=…`): writes `ocktoRef` to the field with
  `changeNblur`, removes both parameters from the address bar and calls `finishAssignment`.
- Acts once per assignment per page load. Read-only, display mode, no form or hidden: shows the
  value only.
- Only IDs travel in URLs. Pega must confirm the reference with Ockto server to server.

The host app must reopen the assignment on return: `<cx-embed-case [assignmentId]="…">`.

## Config props
| Prop | Notes |
| --- | --- |
| `label`, `helperText`, `visibility`, `readOnly` | As for any field |
| `ocktoAppUrl` | Start page of the Ockto app |
