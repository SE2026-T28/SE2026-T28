# M4 Security Review Checklist

Owner Phương, Issue #37. Baseline `680da7fe02823127c857f9758f2f267e4062cb0e`, 2026-12-10. [Threat register](threat-model.md) · [test matrix](m4-security-test-matrix.md) · [execution evidence](m4-security-evidence.md).

Exactly 50 items. PASS (automated) maps to an executable assertion run in passing evidence E-B/E-F/E-A; E-FO is separately labeled ad-hoc HTTP verification at f0a850f, not an addition to the historical full-suite counts; source existence alone never implies PASS. PARTIAL means a tested subset plus the stated unverified limit. OPEN FINDING/BLOCKED/NOT VERIFIED are not PASS. Test paths default to identity-server/test; source paths default to identity-server/src. Frontend tests use happy-dom and injected transports/keys; classify their evidence as unit/component, not live browser E2E. Only E-C is a real Chrome scenario. All statuses are baseline stage 1, not final M4 approval.

E-FO details, controls, execution SHA, environment and cleanup are in [the evidence follow-up](m4-security-evidence.md#e-fo-targeted-audit-fail-open-follow-up). Its two fault cases and two controls are not a full regression/browser run and do not certify Issue #26 for closure.

[E-RA retention/access evidence](m4-security-evidence.md#audit-retention-and-access-verification) is a separate targeted follow-up at c872039: SQL policy simulations and existing isolated permissions, not deployed cleanup/RBAC or a full regression rerun. SC-40 remains PARTIAL after the subsequent lead decision: inclusive 30-day cutoff and no UPDATE approved; RA-02 DB-enforcement gap accepted for the M4 demo only, with technical enforcement/verification required before production. Approval is not a test PASS.

## Authentication and MFA

| ID | Requirement | Threat IDs | Source | Test / evidence | Status | Limit |
| --- | --- | --- | --- | --- | --- | --- |
| SC-01 | Normalize registration input and enforce unique email | TM-01 | users/registration.ts; users/email.ts | registration.test.ts | PASS (automated) | Registration reveals duplicate email by design; not a verified-email system |
| SC-02 | Store Argon2id hashes and never return hashes/password | TM-01,TM-14 | users/registration.ts | registration.test.ts; authentication.test.ts | PASS (automated) | No password-strength or load audit beyond MVP policy |
| SC-03 | Use uniform credential failure and dummy verification | TM-01 | users/authentication.ts | authentication.test.ts; interactions.test.ts | PASS (automated) | No wall-clock statistical timing proof |
| SC-04 | Reserve email/IP attempts before await and release UID claims | TM-01,TM-03 | interactions/routes.ts:140-215 | interactions.test.ts concurrency and stale form cases | PASS (automated) | Process-local counters/claims |
| SC-05 | Reject login/consent CSRF and malformed Unicode | TM-05 | interactions/routes.ts | interactions.test.ts | PASS (automated) | Not multi-process CSRF persistence |
| SC-06 | Require bound MFA after password, before code issuance | TM-02 | mfa/service.ts; interactions/routes.ts | m3-mfa-provider-flow.test.ts | PASS (automated) | Mock is not independent-factor authentication |
| SC-07 | Expire/lock/consume MFA and bind browser/interaction | TM-02 | mfa/repository.ts; mfa/browser-binding.ts | mfa-service.test.ts | PASS (automated) | Service checks do not establish every route terminal response |
| SC-08 | Serialize concurrent MFA route completion | TM-03 | interactions/routes.ts:219-263 | PR #38 review; mfa-service.test.ts:128 | OPEN FINDING | F-01: provisional HIGH severity; HIGH confidence in source observation, MEDIUM in proposed outcome; HTTP reproduction NOT RUN, no authentication bypass demonstrated |

## OIDC Provider and Token

| ID | Requirement | Threat IDs | Source | Test / evidence | Status | Limit |
| --- | --- | --- | --- | --- | --- | --- |
| SC-09 | Require public-client Authorization Code and S256 | TM-04 | app.ts | oidc-flow.test.ts; m2-authorization-boundary.test.ts | PASS (automated) | Pinned Provider 9.12.2 |
| SC-10 | Reject wrong/missing verifier with valid-code controls | TM-04 | app.ts; oidc-provider authorization_code/checkPKCE dependency | oidc-flow.test.ts M2-04a/b | PASS (automated) | Both negative paths 400 invalid_grant on pinned version |
| SC-11 | Reject missing/unissued/reused/expired code without tokens | TM-04 | oidc/postgres-adapter.ts; app.ts | s3-protocol-security.test.ts | PASS (automated) | Real expiry depends on 60s TTL plus tolerance |
| SC-12 | Enforce redirect URI, client/resource and logout targets | TM-06 | app.ts; config.ts | m2-authorization-boundary.test.ts; m3-token-lifecycle.test.ts | PASS (automated) | Refresh wrong-resource is asserted invalid_target; only approved local client topology tested |
| SC-13 | Use opaque API AT with audience/scope and bounded TTL | TM-09 | app.ts | m3-token-lifecycle.test.ts | PASS (automated) | AT 300s; model/API checks separately verified |
| SC-14 | Rotate RT and reject sequential/concurrent replay correctly | TM-10 | app.ts; oidc/postgres-adapter.ts | m3-token-lifecycle.test.ts | PASS (automated) | No absolute RT lifetime or actual 3600s expiry test |
| SC-15 | Fence revoked grants against late writes | TM-10 | oidc/postgres-adapter.ts | oidc-adapter.test.ts; m3-f04-late-refresh-logout.test.ts | PASS (automated) | Tombstones retained without automatic TTL |
| SC-16 | Persist encrypted artifacts and reject expired lookups | TM-12 | oidc/postgres-adapter.ts | oidc-adapter.test.ts; m3-token-lifecycle.test.ts | PASS (automated) | Adapter child process tested; full server process restart/session recovery not fully proven |
| SC-17 | Separate development keys and refuse production config | TM-19 | config.ts; app.ts | discovery.test.ts; identity-server/README.md manual review | PARTIAL | Development signing keys; external key rotation/backup not verified |

## React Client

| ID | Requirement | Threat IDs | Source | Test / evidence | Status | Limit |
| --- | --- | --- | --- | --- | --- | --- |
| SC-18 | Use state/nonce/PKCE, no public-client secret | TM-04,TM-05 | client-demo/src/auth.ts; session.ts | client-demo/src/auth.test.ts; m3.test.ts | PASS (automated) | Transport mocks in frontend tests are not live Provider evidence |
| SC-19 | Scrub callback URL and handle callback once | TM-05,TM-08 | client-demo/src/runtime.ts; session.ts | client-demo/src/session.test.ts; App.test.tsx | PASS (automated) | Browser smoke only covers positive callback |
| SC-20 | Verify signature/JWKS, issuer/audience/azp/time/alg/nonce | TM-07 | client-demo/src/verify.ts | client-demo/src/session.test.ts; m3.test.ts | PASS (automated) | JWT negative tests use controlled keys |
| SC-21 | Reverify restored session, fail closed on invalid state | TM-07,TM-20 | client-demo/src/session.ts | client-demo/src/session.test.ts | PASS (automated) | Expired ID Token reload requires login despite live RT |
| SC-22 | Send Bearer in header only and match profile sub | TM-08,TM-09 | client-demo/src/profile.ts | client-demo/src/m3.test.ts | PASS (automated) | sessionStorage remains readable by injected scripts |
| SC-23 | Bound refresh/retry, single-flight and hide 401/403 data | TM-10,TM-20 | client-demo/src/profile.ts; session.ts | client-demo/src/m3.test.ts; App.m3.test.tsx | PASS (automated) | No cross-browser verification |
| SC-24 | Clear/read back logout storage and discard late refresh | TM-11,TM-20 | client-demo/src/session.ts; App.tsx | client-demo/src/logout-failure.test.ts; m3.test.ts; App.m3.test.tsx | PASS (automated) | Local-only/abandoned Provider logout does not revoke server tokens |

## Protected Resource API

| ID | Requirement | Threat IDs | Source | Test / evidence | Status | Limit |
| --- | --- | --- | --- | --- | --- | --- |
| SC-25 | Accept exactly one well-formed Bearer header | TM-09 | resources/protected-profile.ts | protected-profile.test.ts duplicate/lowercase/scheme tests | PASS (automated) | Bearer schemes are case-insensitive |
| SC-26 | Reject query credentials with valid-token positive control | TM-09 | resources/protected-profile.ts | protected-profile.test.ts S3-13 including controlled RED | PASS (automated) | Test-only adapter deliberately accepts query to verify assertion sensitivity |
| SC-27 | Reject unknown, expired and wrong-kind/ID Token credentials | TM-09 | resources/protected-profile.ts | protected-profile.test.ts; m3-token-lifecycle.test.ts | PASS (automated) | ID Token rejection is required even when correctly signed |
| SC-28 | Enforce configured API audience and app04-react-demo client | TM-09 | resources/protected-profile.ts | protected-profile.test.ts | PASS (automated) | Only one approved public client in MVP |
| SC-29 | Enforce live matching Grant and account | TM-09,TM-10 | resources/protected-profile.ts | protected-profile.test.ts; m3-token-lifecycle.test.ts | PASS (automated) | AT expiry and session validity also depend on Provider lookup |
| SC-30 | Distinguish 401 invalid_token and 403 insufficient_scope | TM-09 | resources/protected-profile.ts | protected-profile.test.ts | PASS (automated) | Origin rejection also returns 403 with separate code |
| SC-31 | Return only sub, no-store, fixed dependency errors | TM-09,TM-14 | resources/protected-profile.ts | protected-profile.test.ts | PASS (automated) | No sensitive response body accepted as diagnostics |
| SC-32 | Enforce API CORS/preflight and reject revoked HTTP AT | TM-06,TM-10 | resources/protected-profile.ts; app.ts | protected-profile.test.ts; m3-token-lifecycle.test.ts | PASS (automated) | CORS is not authorization; non-browser clients still need Bearer |

## Audit

| ID | Requirement | Threat IDs | Source | Test / evidence | Status | Limit |
| --- | --- | --- | --- | --- | --- | --- |
| SC-33 | Allowlist event types, outcomes and bounded IDs/reasons | TM-13,TM-14 | audit/service.ts | audit.test.ts; audit-contract.types.ts; audit-integration.test.ts | PASS (automated) | Type contract is compile-only; runtime validation separately tested |
| SC-34 | Reject secret-bearing, hidden, Symbol/accessor metadata | TM-14 | audit/service.ts | audit.test.ts | PASS (automated) | No arbitrary string metadata allowed |
| SC-35 | Persist expected JSON/columns under DB constraints | TM-13 | audit/service.ts; prisma/schema.prisma | audit-integration.test.ts | PASS (automated) | No public audit read API |
| SC-36 | Audit completed login/MFA with correlation and safe failure | TM-13 | audit/interaction-events.ts | interaction-audit.test.ts; m3-mfa-provider-flow.test.ts; E-FO | PARTIAL | E-FO real HTTP login.success writer failure PASS with before/after persistence controls; MFA and login.failure writer failures over HTTP remain unverified; no end-to-end correlation guarantee |
| SC-37 | Record actual issuance/revoke/logout without fabricated confirmations | TM-13 | audit/oidc-events.ts | oidc-audit-hooks.test.ts; m3-token-lifecycle.test.ts; E-FO | PARTIAL | E-FO real HTTP token.issued writer failure PASS and issued AT accesses profile; revoke/logout writer-failure paths remain unverified. Unknown-token 200 is not revocation proof; duplicate grant events possible |
| SC-38 | Handle writer failure and drain before DB disconnect | TM-13 | audit/service.ts; audit/shutdown.ts | audit.test.ts; audit-shutdown.test.ts; E-FO | PASS (automated) | Existing service/drain tests unchanged; E-FO adds representative HTTP fail-open PASS, not official regression tests. Crash/write loss and other producer failure paths remain limits |
| SC-39 | Isolate concurrent audit scopes and cleanup exact owned IDs | TM-13,TM-17 | test/s3-audit-isolation.test.ts | s3-audit-isolation.test.ts; audit-integration.test.ts | PASS (automated) | Client reconnection is not full Provider restart |
| SC-40 | Review manual retention and least-privilege audit access | TM-15,TM-16 | docs/m3-integration-quang.md:59-68; db/prisma.ts; audit migration | M4-46 / E-RA: six boundary subcases, isolated ACL/CRUD, recorder insert and 12 HTTP 404 probes | PARTIAL | Approved <= cutoff matches all six existing simulations, including RET-03; no rerun or real manual-operation proof. Backend INSERT only; lead SELECT; authorized DBA SELECT/retention DELETE; no UPDATE; ordinary users/React no access. DB enforcement NOT VERIFIED, accepted for M4 demo only and required before production; no privileges changed |

## Security Infrastructure

| ID | Requirement | Threat IDs | Source | Test / evidence | Status | Limit |
| --- | --- | --- | --- | --- | --- | --- |
| SC-41 | Validate environment/issuer/key separation and production guard | TM-19 | config.ts | discovery.test.ts; manual config/README review | PARTIAL | MFA pepper independence operational; startup error-path logging unverified |
| SC-42 | Apply headers/CSP before all routes | TM-08 | security/headers.ts; app.ts | security-headers.test.ts; tests/security/check-headers.test.mjs | PASS (automated) | Header tests do not prove every browser form redirect |
| SC-43 | Verify browser CSP/redirect path and compatibility limits | TM-08,TM-20 | security/headers.ts; scripts/m3-browser-e2e.mjs | M4-42 Chrome smoke | PARTIAL | No cross-engine or browser console-error collection |
| SC-44 | Keep secrets out of tracked files and scan Git history/source | TM-18 | tests/security/check-tracked-env.mjs; .github/workflows/security.yml | M4-43; baseline CI secrets job | PARTIAL | Baseline CI 48288800922 history/source scans PASS at 680da7f; local tracked-env PASS; local Gitleaks NOT RUN; four new M4 documents not covered by that CI. Overall scope PARTIAL, consistent with M4-43 |
| SC-45 | Keep high dependency gate and reproducible locked installs | TM-18 | identity-server/package-lock.json; client-demo/package-lock.json | npm ci and npm audit in both apps, M4-44 | PASS (automated) | Point-in-time npm registry advisory result |
| SC-46 | Prove isolated DB identity before migration/test | TM-17 | scripts/test-database.mjs; verify-test-database.mjs | database-safety.test.ts; isolation.test.ts | PASS (automated) | A flag alone is insufficient; no shared DB contacted |
| SC-47 | Lock Prisma commands/schema/config and reject overrides | TM-17 | scripts/prisma-policy.mjs; prisma-command.mjs | database-safety.test.ts | PASS (automated) | Project entry-point guard, not protection against arbitrary OS code |
| SC-48 | Apply migrations twice, compare schema and cleanup fixtures | TM-17 | scripts/run-isolated-tests.mjs; test/fixture-scope.ts | harness db:deploy/db:diff; fixtures.test.ts; harness-cleanup.test.ts | PASS (automated) | E-B ran after Prisma generation with F-04 inlineSchema drift; output then restored. Post-restore build PASS is compilation only, not repeated regression or proof of metadata equivalence |
| SC-49 | Capture process-level secret leakage on success and failure | TM-14 | server.ts:38-59; audit/oidc-events.ts | M4-40; E-FO; PR #38 review | PARTIAL | E-FO Node stdout/stderr redaction PASS for login.success/token.issued writer failures only; other failure paths, native output and server-entry lifecycle NOT VERIFIED; exception objects remain |
| SC-50 | Independently reproduce README/demo and complete peer review | TM-19,TM-20 | identity-server/README.md; client-demo/README.md | M4-45; Issues #34-37; PR #38/#39 | BLOCKED | F-03 missing dev migration opt-in; final M4 acceptance not granted |
