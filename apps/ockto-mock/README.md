# ockto-mock

A stand-in for the Ockto Angular app, for the Ockto redirect demo
(spec: `docs/specs/2026-12-11-ockto-redirect.md`).

- `/?caseId=…&assignmentId=…&returnUrl=…` shows the Ockto journey in an iframe. When it is done,
  "Return to the bank" sends the browser to `returnUrl` with `&ocktoRef=<reference>`.
- `/journey` is the page in the iframe: a pretend DigiD login and a "share" step. It tells the page
  around it with `postMessage` (same origin only). Replace `OCKTO_EMBED_URL` in
  `src/app/ockto-config.ts` with Ockto's web embed URL when we have one.
- `returnUrl` must be on `ALLOWED_RETURN_ORIGINS`, so this app is not an open redirect.

```sh
pnpm --filter ockto-mock start   # http://localhost:3600
```

Deployed as its own Vercel project, `constellation-ockto-mock` (Root Directory `apps/ockto-mock`, see `vercel.json`): https://constellation-ockto-mock.vercel.app
