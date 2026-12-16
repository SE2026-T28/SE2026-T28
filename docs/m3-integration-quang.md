# M3 integration snapshot — Quang

This review branch starts at PR #27 `3871b0d` and merges PR #31 `e490e44`,
PR #29 `8a8ccd5` and PR #30 `05725c5`. It is an integration candidate, not an
M3 acceptance claim.

## Reconciliation and behavior

- The combined Prisma schema retains `OidcArtifact`, `OidcRevokedGrant`, and
  `AuditEvent`. Both independent migrations are present. Prisma Client was
  regenerated from the combined schema. The MFA tables remain SQL-managed as
  specified in PR #31; a future schema migration must account for them.
- When `MFA_MOCK_ENABLED=true` in local/test and Authentication is configured,
  password success creates a bound challenge and renders a new CSRF-protected
  MFA form. It does not call `interactionFinished`. Successful one-time MFA
  verification is the only path to Provider completion. A failed Provider
  handoff consumes the challenge and requires a fresh authorization flow.
  `MFA_CODE_PEPPER` must be configured; demo-code exposure requires the separate
  local/test switch. The prior M2 flow remains available when MFA is disabled.
- The same HTTP flow now proves resource Access Token → Protected Profile 200,
  ID Token and UserInfo token → 401, and live Refresh Token revocation → the
  same API Access Token returns 401. This is stronger than model-only tests.
- Provider `grant.success`, `grant.revoked`, and `end_session.success` feed
  Phuong's audit recorder using only allowlisted IDs and metadata. Event
  correlation IDs are new server UUIDs; no token, code, password or cookie is
  copied. Tests exercise safe mapping and write failure.
- Direct Access Token revocation now records `token.revoked` after the Provider
  has destroyed a live token and the HTTP operation finishes with 200. The
  custom `revokeGrantPolicy` keeps the Provider 9.12.2 default return values,
  but returning false does not skip token-model `revokeByGrantId()` calls.
  Our adapter fences the grant and deletes its artifacts, including the Grant
  row, so the same-grant RT cannot continue (`invalid_grant`). A new
  authorization creates a fresh Grant. An unknown/already revoked token returns
  RFC 7009's 200 without a duplicate audit event. This is the existing runtime
  behavior [confirmed by Quang](https://github.com/SE2026-T28/SE2026-T28/pull/40#pullrequestreview-6343295301),
  not a change to Provider configuration, adapter logic or token policy.
- Interaction password failures and completed Provider login feed the same
  audit recorder. MFA verification success/failure is mapped from Nam's safe
  event channel; an internal interaction UID selects one correlation UUID but
  is never persisted. Background expiry without an interaction UID gets a
  separate correlation UUID. `login.success` is submitted only after
  `interactionFinished` resolves. A failed handoff cannot produce that event.
- The opt-in Chrome scenario drives the actual React client through password,
  MFA, consent, OIDC callback, Protected Profile, revocation and RP logout. It
  captures the browser Access Token internally without printing it, then checks
  that the same token receives 401 from the API after logout.

## Audit policy accepted for the M3 demo

Provider events are synchronous EventEmitter notifications, not awaited hooks.
The team accepted **best-effort, fail-open** writes for the M3 demo: login,
MFA, token issuance/revocation and logout proceed if audit storage fails; a
fixed operational message signals the failure without secret data. The event
handler can still lose events on storage failure or process crash. M3 does not
require a durable queue, retry, deduplication, exactly-once delivery or
end-to-end OIDC correlation. `grant.revoked`
covers Grant revocation, including a live Refresh Token revocation; direct
Access Token revocation is audited separately after successful HTTP completion.
Login/MFA events now persist for the exercised password and MFA paths. The
bridge still uses asynchronous best-effort writes. Correlation is per
interaction for login/MFA and per event for Provider token/logout hooks; it is
not an end-to-end trace.

**Retention and access agreed for the M3 demo:** retain audit rows for 30 days
from `occurred_at`; an authorized DB administrator performs cleanup manually.
This is an operational policy, not an automatic deletion job in this branch.
Only the team lead and authorized DB administrators may read audit records.
Only the backend, through the audit recorder, may write them; an authorized DB
administrator may delete them under the retention policy. The React client has
no audit-log access. These role limits require deployment/database permissions
outside this integration branch; the current code does not enforce team-member
identity or run scheduled cleanup. The policy applies to the M3 demo only and
is not a production audit guarantee.

## Verification

From `identity-server/` on Node 24.22.0 with owned Docker PostgreSQL 17.11:

```sh
npm ci
npm run test:isolated -- --driver=docker
# After `cd ../client-demo && npm ci && npm test && npm run build`, return here:
M3_BROWSER_E2E=1 npm run test:isolated -- --driver=docker
```

The harness verifies server identity and database isolation before migration,
deploys migrations twice, runs backend and safety suites, parallel fixtures,
headers, then checks remaining users=0 and stops its owned container. The
integration test file is `test/m3-mfa-provider-flow.test.ts`; the API/revoke
assertions are in `test/m3-token-lifecycle.test.ts`; audit mapping/failure
tests are in `test/oidc-audit-hooks.test.ts`.
The same HTTP lifecycle test checks one direct AT revoke audit event, no
duplicate for a repeat RFC 7009 request, and successful re-authorization.

Review follow-up for Phuong's F-01: `test/m3-mfa-provider-flow.test.ts`
asserts persisted `login.failure`, `mfa.failure`, `mfa.success`, and
`login.success` on one correlation, correct actor/client, and no password or
MFA code in metadata. Its second HTTP interaction forces Provider completion
to fail after MFA verification and asserts the matching correlation has zero
`login.success` rows. `test/interaction-audit.test.ts` checks that MFA success
alone does not imply login success, rejected Provider completion cannot create
login success, and audit write failure cannot alter a completed interaction.
The existing MFA handoff regression checks that a
failed Provider callback consumes the challenge and requires a new flow.

Final local run after the F-01 bridge: 237/237 backend
tests PASS, 7/7 database safety PASS, parallel fixture suites 11/11 each PASS,
headers 2/2 PASS and Chrome browser E2E PASS on the F-01 tree. The owned
database had zero user residue and its container stopped. React `npm test` was
187/187 PASS on the earlier integration snapshot and its
build passed. `npm ci` on both applications reported zero npm audit
vulnerabilities. The local logs are under `/tmp` and are not part of the PR.

This snapshot does not include a durable audit queue or browser cross-browser
coverage. Audit rows can be lost if storage fails or the process stops before
the asynchronous write completes. There is no durable retry or exactly-once
deduplication; the current bridge emits one server UUID per event and shares an
interaction UUID only across the exercised login/MFA path. Failed writes emit a
fixed operational error message without secrets. The 30-day manual cleanup and
database access controls above are assigned operational responsibilities; their
execution in a deployed environment has not been verified by these tests.

## PR #32 review follow-up

R-01 now has a Provider HTTP regression: after user A receives a pending MFA
challenge, removing the browser binding exposes the login form on the same
interaction; user B logs in and receives a new challenge. The test checks HTTP
200, the old row `SUPERSEDED` and the new row `PENDING`. F-05 has a shutdown
test that holds an audit write pending and verifies the DB disconnect happens
only after drain; disconnect is still attempted if drain rejects. The historical
PR #29 S3 matrix is labeled as such, and `docs/ci.md` now describes the actual
scoped dependency override. Docker PostgreSQL isolated harness on this
follow-up: backend 238/238, safety 7/7, fixture suites 11/11 each, headers
2/2, no remaining users; separate shutdown tests 2/2 PASS. PR #33 adds the
F-04 Provider regression and was reviewed separately before integration.

R-04 follow-up: ignored Prisma models now mirror the SQL-managed MFA tables'
defaults, cascading user relations and ordinary indexes. `migration_lock.toml`
records PostgreSQL as the migration provider. The owned PostgreSQL harness
runs a read-only `db:diff` after applying migrations; any proposed schema
change fails the run. The partial unique indexes and CHECK constraints remain
SQL-managed and are not represented by these Prisma models.

## F-04: late refresh and logout

Review finding F-04 (a refresh response arriving after the client's bounded logout
wait, so the client revokes and ends the session with a stale RT1/id_token1) is
covered by `identity-server/test/m3-f04-late-refresh-logout.test.ts` against the
real Provider and PostgreSQL. The Provider now sets `expiresWithSession: () => true`
so every token, including `offline_access` Refresh Tokens, is bound to the Provider
session. Results: T1 revoking only the consumed RT1 kills RT2/AT2 PASS; T2 full
logout sequence with stale tokens PASS; T3 revocation fails, end_session alone kills
RT2/AT2 PASS; T4 no refresh, revocation fails, end_session alone kills RT1/AT1 PASS;
T5 "No, stay signed in" also revokes the client grant PASS; T6 abandoned
confirmation leaves tokens alive PASS (pins the residual risk below). Mutation check:
with the `expiresWithSession` line removed, T3, T4 and T5 fail and T1, T2, T6 pass.
Backend count after F-04: 243/243 (isolated harness, all stages PASS); React 187/187.
The 237/237 figure above is historical and unchanged.

Integration check after combining PR #33 with PR #32: isolated PostgreSQL
backend 246/246, safety 7/7, fixture suites 11/11 twice, headers 2/2,
remaining users 0; React 187/187 and production build PASS. Opt-in Chrome E2E
PASS for password → MFA → consent → callback → profile → revoke → RP logout.
With `expiresWithSession`, a Refresh Token carrying `offline_access` expires
when its Provider session ends; the user must authenticate again. The late
refresh regression models an outstanding response at logout, not a real
five-second network delay.

Residual risk: the `local_only` path (Provider unreachable) and an abandoned
confirmation page revoke nothing. A Refresh Token can be chained until the Provider
session or grant ends, because the fixed 3600-second `RefreshToken` TTL is renewed on
each rotation and so removes any absolute cap for the SPA; this is a follow-up. A
completed logout after a successful client revocation may record a second
`token.revoked` audit row (known duplicate, no deduplication).
