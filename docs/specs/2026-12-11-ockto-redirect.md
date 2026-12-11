# New component spec: OcktoRedirectComponent

Requirement IDs: CX-04, CX-05, OR-01 to OR-08 (below). Team doc: https://claude.ai/artifact/PexDDSmaDPbo1htLHTViuy

## Purpose
Sends the customer from a Pega step (screen 2) to a separate Ockto app and, when they come back,
saves the Ockto reference and submits that step, so Pega moves on to screen 3.

## Where it is used
- Case type: `DIXL-MediaCo-Work-BusinessAccountOpening`
- View and field: a screen 2 view → text property `.OcktoRef`, Display as "Ockto Redirect"
- Registered as: `DIXL_MediaCo_OcktoRedirect` (in the package's `packageComponentMap`)

## Config props (from Pega)
| Prop | Type | Required | Notes |
| --- | --- | --- | --- |
| label | string | yes | Shown above the status text |
| value | string | | The Ockto reference, empty until the customer returns |
| ocktoAppUrl | string | yes | Start page of the Ockto app, e.g. `https://constellation-ockto-mock.vercel.app/` |
| helperText | string | | |

## Behaviour
- OR-01 First visit (no `ocktoRef` for this assignment in the page URL): redirect the browser to
  `ocktoAppUrl?caseId=<case key>&assignmentId=<assignment ID>&returnUrl=<this page>?assignmentId=<assignment ID>`.
  The page's other query parameters (such as `caseType`) are kept in the return URL.
- OR-02 A "Continue to Ockto" link to the same URL is shown in case the redirect is blocked.
- OR-03 Return visit (`assignmentId` equals this assignment, `ocktoRef` is set, and `ocktoState` equals
  the random state this tab saved in sessionStorage before leaving): write `ocktoRef` to the field with
  `changeNblur`, then `finishAssignment` on the field's context. Pega's response brings screen 3.
  The return parameters are removed from the address bar only after the submit succeeds.
- OR-03a A return for this assignment without a reference or with a wrong state does not submit and
  does not redirect again: it shows "Ockto was not finished" and the "Continue to Ockto" link.
- OR-03b A failed submit shows an error with a "Try again" button.
- OR-04 It acts once per assignment per page load, so a re-render does not redirect or submit twice.
- OR-05 No `ocktoAppUrl`: show an error, do not redirect.
- OR-06 Read-only, display mode, disabled or no form: show the value with `FieldValueList`, never redirect.
- OR-07 Hidden: render nothing, never redirect.
- OR-08 Only IDs go in URLs. Pega must still confirm the reference with Ockto server to server.

The host app opens the assignment again on return: `<cx-embed-case [assignmentId]>` calls the
Mashup API `openAssignment` instead of `createCase`. The demo's case page reads `?assignmentId=`.

## Accessibility
Status text is in a `role="status"` live region. The fallback link is keyboard reachable and named
"Continue to Ockto". Errors use `role="alert"`.

## Acceptance tests
- [ ] First visit redirects to the Ockto URL with case ID, assignment ID and return URL
- [ ] Return visit writes `ocktoRef` (changeNblur), cleans the URL and finishes the assignment
- [ ] A return URL for another assignment does not submit; it redirects again
- [ ] Missing `ocktoAppUrl` shows an error and does not redirect
- [ ] Read-only shows the value, does not redirect
- [ ] Hidden renders nothing, does not redirect
- [ ] A crafted return link (state not saved in this tab) does not submit
- [ ] A return without a reference shows the link and does not loop
- [ ] A failed submit shows an error and Try again works
- [ ] Disabled does not redirect
- [ ] Mapped as `DIXL_MediaCo_OcktoRedirect` in `packageComponentMap`

Required, client validation and "change clears errors" do not apply: the field has no input the
customer types in. Server validation messages from Pega's post-processing show on the step as usual.

## Out of scope
- The real Ockto journey and its server-to-server check in Pega (flow action post-processing).
