# PR #48 — UI and browser verification

The UI changes were verified against the same source tree committed in this PR. Run locally with Node 24.22.0, Chrome 153.0.8010.52, and an owned PostgreSQL 17.11 test instance:

```sh
cd client-demo && npm test && npm run build
cd ../identity-server
M3_BROWSER_E2E=1 M3_EVIDENCE_DIR=.runtime/pr48-evidence npm run test:isolated
```

Results: frontend 189/189 tests and build PASS; backend 297/297 tests PASS; two parallel fixture/registration suites 14/14 each PASS; header checks PASS; Chrome Browser E2E PASS. The isolated harness removed its test database and fixture records after completion.

Browser coverage: registration valid, invalid, duplicate, offline and double submit; login; wrong and correct MFA codes; consent approve and refuse (`access_denied` with no protected session); callback; Protected API; refresh token rotation and refresh failure; both Provider logout choices; reload and Back/Forward without restored tokens or protected data. The browser traversed 27 history stops, including six Provider stops and eleven React bfcache restores.

The browser confirmed computed styles on registration, login, MFA, consent and logout pages. `/assets/auth.css`, `/assets/logout.css`, `/assets/interaction.js`, and `/assets/registration.js` returned HTTP 200 in the browser; observed CSP violation count was 0. [The safe network ledger](network-safe.json) includes only request categories, statuses and MIME types, with no URLs, query strings, credentials or tokens.

Screenshots from the same browser run: [registration desktop](registration-desktop.png), [registration mobile](registration-mobile.png), [login](login-empty.png), [MFA with demo code hidden](mfa-code-redacted.png), [consent](consent.png), and [logout confirmation](logout-confirmation-yes.png). The browser screenshots use a compact viewport; the registration mobile screenshot also checks no horizontal overflow.

This is local browser evidence with mock MFA and an isolated database, not a production deployment test.
