# M4 STRIDE Threat Model

Owner: Phương (mphuong1702), Issue #37. Baseline `680da7fe02823127c857f9758f2f267e4062cb0e`, 2026-12-10 (Asia/Saigon). Stage 1 review only, not final M4 acceptance or new risk approval. See [checklist](security-checklist.md), [46-group matrix](m4-security-test-matrix.md) and [baseline evidence](m4-security-evidence.md).

## Scope and implemented architecture

Local/demo modular monolith: Express + oidc-provider 9.12.2, Authentication/Argon2id, explicit mock MFA, PostgreSQL adapter, protected profile API and asynchronous audit; React public client uses oidc-client-ts and jose. Actual config/source takes precedence over draft architecture wording: API tokens are opaque, artifacts persist in PostgreSQL, refresh/revocation/RP logout and event hooks are integrated on this baseline. No BT3, VPS, external MFA provider, admin API or production deployment is assessed.

```mermaid
flowchart LR
  subgraph TB1[TB1 Browser - untrusted input and script boundary]
    U[Demo user]
    R[React public client - sessionStorage]
    U --> R
  end
  subgraph TB2[TB2 Identity Server process]
    H[Express - headers and CORS]
    A[Authentication and mock MFA]
    O[OIDC Provider - code PKCE token revoke logout]
    P[Protected profile - opaque token lookup]
    L[Audit validation and async writers]
    H --> A
    H --> O
    H --> P
    A --> O
    A --> L
    O --> L
    P --> O
  end
  subgraph TB3[TB3 PostgreSQL and key management]
    D[(users - MFA - encrypted OIDC artifacts - tombstones - audit)]
    K[External cookie adapter and MFA keys]
  end
  subgraph TB4[TB4 Developer and CI control plane]
    G[GitHub reviewed source and lockfiles]
    C[CI - isolated tests - audit - Gitleaks]
    X[Run-owned PostgreSQL test cluster]
    G --> C
    C --> X
  end
  R -->|Browser redirects login MFA consent| H
  O -->|Code and state to registered callback| R
  R -->|Code plus verifier - refresh - revoke| O
  O -->|ID Token - opaque AT - rotating RT| R
  R -->|One Authorization Bearer header| P
  A --> D
  O -->|AES-GCM adapter| D
  L --> D
  K --> TB2
```

TB1: browser input, extensions and script context are not trusted with server keys; sessionStorage does not defeat XSS. TB2: shared process is not an independent service trust boundary between modules; input validation still applies at each route. TB3: SQL connection, operator privileges, backup and external keys are separate controls; this run uses a new loopback-only PostgreSQL 17.11 instance, never a shared database. TB4: repository writers, dependency registry, CI runner and secret access are distinct supply-chain trust boundaries. Demo HTTP loopback is not an HTTPS production guarantee.

Assets: passwords/Argon2 hashes; MFA codes, pepper and binding hashes; authorization codes/verifiers/state/nonce; signing/cookie/adapter keys; bearer AT/RT and Provider grants/sessions; minimal UUID profile and user email; encrypted artifact payloads/revocation fences; redacted audit integrity/availability; source/locks and test evidence. Credentials, OTPs, raw tokens and bearer URLs must not enter published evidence.

## STRIDE register

S = Spoofing, T = Tampering, R = Repudiation, I = Information disclosure, D = Denial of service, E = Elevation of privilege. Impact/likelihood are qualitative review estimates for the local demo before listed controls; residual text describes remaining exposure. Likelihood is not a measured exploit probability. These ratings are distinct from finding severity, confidence in an observation, and runtime verification status.

Impact definitions: **High** = potential compromise of credentials/tokens, unauthorized access, material audit-integrity loss, or loss of the core authentication flow requiring restart/recovery; **Medium** = bounded availability/integrity/privacy degradation or operational disruption without demonstrated account compromise; **Low** = limited local/demo inconvenience or documentation/maintenance effect without demonstrated security-boundary failure. Impact describes a potential consequence if the threat occurs, not a claim that it occurred.

Likelihood definitions: **High** = reachable in ordinary supported use with few prerequisites and repeatable evidence for the relevant behavior; **Medium** = a plausible reachable path with specific timing, user action or configuration prerequisites, whose full outcome may still need reproduction; **Low** = requires trusted/operator access, uncommon conditions or several unverified prerequisites. A Medium/High likelihood rating alone does not establish a reproduced vulnerability. All estimates assume the documented local/demo topology and are subject to owner/lead review. AUTOMATED CONTROL means an executable assertion exists; execution/result is determined only by the linked baseline evidence.

| ID | STRIDE | Threat | Impact | Likelihood | Mitigation | Source under identity-server/src unless qualified | Test under identity-server/test unless qualified | Residual risk | Owner | Review state |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TM-01 | S | Password guessing / account impersonation | High | Medium | Argon2id, uniform credential failures and dummy verify; process-local email/IP reservations | users/authentication.ts; interactions/routes.ts | authentication.test.ts; interactions.test.ts | Rate counters reset on restart and are not distributed; no registration load test | Nam | PARTIAL |
| TM-02 | S/E | MFA bypass, replay or wrong browser/interaction | High | Medium | HMAC challenge/binding; DB row locks, attempt limits, one-time consume; only finish after verify | mfa/service.ts; mfa/repository.ts; mfa/interaction-handoff.ts | mfa-service.test.ts; m3-mfa-provider-flow.test.ts | Mock displays code in same browser; not independent-factor security | Nam | DEMO LIMITATION |
| TM-03 | D/T | Potential concurrent correct MFA submissions invalidate winning handoff | High | Medium | DB consume is atomic, but router lacks per-UID MFA in-flight guard | interactions/routes.ts:219-263; mfa/service.ts:237-239 | PR #38 review; baseline mfa-service concurrency test only | Code-order observation confidence HIGH; proposed interleaving/outcome confidence MEDIUM. Potential losing-POST form invalidation is not independently reproduced over HTTP; no authentication bypass demonstrated | Nam | F-01: provisional HIGH severity; runtime NOT VERIFIED |
| TM-04 | T/E | Authorization code interception/replay / missing PKCE | High | Medium | Public client code flow; required S256; exact OAuth errors and same-code positive controls | app.ts; client-demo/src/auth.ts | oidc-flow.test.ts; s3-protocol-security.test.ts; m2-authorization-boundary.test.ts | 77s expiry assertion depends on pinned provider TTL/tolerance | Quang | AUTOMATED CONTROL |
| TM-05 | S/T | Login/consent/MFA CSRF and callback state substitution | High | Medium | Bound UID/cookies, format-checked timing-safe CSRF, client state and nonce | interactions/routes.ts; mfa/form-security.ts; client-demo/src/session.ts | interactions.test.ts; mfa-service.test.ts; client-demo/src/session.test.ts | Form and login claims are process-local; multi-process UX not proven | Nam / Châu Anh | PARTIAL |
| TM-06 | T/I | Redirect URI or resource manipulation | High | Medium | Registered exact redirects, configured client origin and exact API resource | app.ts; config.ts | m2-authorization-boundary.test.ts; m3-token-lifecycle.test.ts | Only configured localhost demo topology exercised | Quang | AUTOMATED CONTROL |
| TM-07 | S/E | Forged ID Token / wrong issuer, audience, nonce or algorithm | High | Medium | jose signature/JWKS, asymmetric allowlist, iss/aud/azp/exp/iat/sub/nonce checks | client-demo/src/verify.ts; client-demo/src/session.ts | client-demo/src/session.test.ts; m3.test.ts | Browser smoke is positive flow, not all negative JWT cases | Châu Anh | AUTOMATED CONTROL |
| TM-08 | I/E | XSS steals SPA tokens | High | Medium | React rendering, token URL scrubbing, sessionStorage, issuer-side CSP | client-demo/src/App.tsx; runtime.ts; session.ts; identity-server/src/security/headers.ts | App.test.tsx; App.m3.test.tsx; m3.test.ts; security-headers.test.ts | sessionStorage remains script-readable; no dedicated frontend-host CSP/browser injection test | Châu Anh / Phương | PARTIAL |
| TM-09 | S/E | Wrong token type/client/audience/scope accesses protected profile | High | Medium | Exactly one Bearer header; opaque model lookup; live Grant/account; api:read | resources/protected-profile.ts | protected-profile.test.ts; m3-token-lifecycle.test.ts | Model fixtures and real issuance tests have distinct evidence layers | Phương | AUTOMATED CONTROL |
| TM-10 | T/E | Refresh replay or late write resurrects revoked grant | High | Medium | Atomic consume; grant advisory lock and durable revocation tombstone | oidc/postgres-adapter.ts; app.ts | oidc-adapter.test.ts; m3-token-lifecycle.test.ts; m3-f04-late-refresh-logout.test.ts | Rotating RT has no absolute lifetime; tombstones grow without TTL | Quang | PARTIAL |
| TM-11 | S/I | Local logout mistaken for server revocation | High | Medium | Client revoke then confirmed RP logout; session-bound tokens; late refresh epoch | app.ts; client-demo/src/session.ts | m3-f04-late-refresh-logout.test.ts; client-demo/src/logout-failure.test.ts | Abandoned confirmation/local-only logout leaves server tokens usable; explicitly tested residual | Quang / Châu Anh | PARTIAL |
| TM-12 | I/T | PostgreSQL artifact disclosure or tampering | High | Low | AES-256-GCM envelopes; hashed identifiers; parameterized SQL/Prisma | oidc/postgres-adapter.ts; db/prisma.ts; mfa/repository.ts | oidc-adapter.test.ts; mfa-service.test.ts | DB admins/key holders remain trusted; no infrastructure encryption/RBAC audit | Quang / Nam | PARTIAL |
| TM-13 | R/T | Audit omission, duplicates or forged success | High | Medium | Event/outcome/metadata allowlists; actual-operation hooks; controlled write failure; drain on shutdown | audit/service.ts; audit/interaction-events.ts; audit/oidc-events.ts; audit/shutdown.ts | audit.test.ts; audit-integration.test.ts; interaction-audit.test.ts; oidc-audit-hooks.test.ts; audit-shutdown.test.ts; E-FO ad-hoc HTTP probe | E-FO login.success and token.issued persistence-writer failures are fail-open with meaningful controls; best-effort can still lose events, no durable queue/retry/idempotency or exactly-once guarantee | Phương / module owners | DEMO LIMITATION |
| TM-14 | I | Secrets enter logs/audit or error responses | High | Medium | Audit flat allowlist, fixed HTTP failures, redacted test diagnostics | audit/service.ts; app.ts; resources/protected-profile.ts; server.ts:38-59 | audit.test.ts; audit-integration.test.ts; protected-profile.test.ts; E-FO Node-stream capture; PR #38 logging review | E-FO confirms fixed diagnostics and no tested-sensitive-value leakage in two audit-writer-failure HTTP paths; MFA/other exceptional and server-entry/native logging paths remain unverified; server still logs exception objects | Phương / Quang / Nam | OPEN GAP F-02 |
| TM-15 | I/T/R | Audit records read/modified/deleted outside policy | High | Low | No public audit reader; agreed lead/DB-admin read, backend write, admin delete policy | docs/m3-integration-quang.md:59-68; prisma/schema.prisma; db/prisma.ts | E-RA: recorder insert, isolated ACL/CRUD observations, source inventory and 12 HTTP 404 checks; audit-integration.test.ts constraints | Lead approved demo-only RA-02 enforcement limitation; actual DB role enforcement NOT VERIFIED, mandatory before production. Backend INSERT only; lead SELECT; authorized DBA SELECT/retention DELETE; ordinary users/React no access; UPDATE prohibited | Phương / trưởng nhóm / DB admin | PARTIAL |
| TM-16 | D | Unbounded retention, expensive hashing or request flood | Medium | Medium | 10KB body cap, auth throttles, hourly OIDC artifact expiry cleanup; agreed manual audit retention | app.ts; interactions/routes.ts; server.ts; mfa/policy.ts; docs/m3-integration-quang.md:59-61 | registration.test.ts; interactions.test.ts; oidc-adapter.test.ts; E-RA six retention boundary subcases | Approved occurred_at <= cutoff matches existing inclusive simulation for all six RET cases, including RET-03; no rerun. Authorized DBA manual cleanup only, no automation; operational execution/load proof and tombstone growth remain gaps | Quang / Nam / Phương | PARTIAL |
| TM-17 | T/D | Tests or migration target shared/development DB | High | Low | Owned cluster, random capability/credentials, live system identity, locked Prisma CLI/config/schema | scripts/test-database.mjs; scripts/prisma-policy.mjs; scripts/run-isolated-tests.mjs | database-safety.test.ts; isolation.test.ts; fixtures.test.ts; harness-cleanup.test.ts | Not a sandbox against a malicious OS/DB admin; abrupt kill can leave owned resources | Phương | AUTOMATED CONTROL |
| TM-18 | I/E | Leaked keys, vulnerable package or CI supply-chain compromise | High | Medium | Pinned locks/npm ci, high audit gate, Gitleaks history/source scan, read-only workflow permissions | .github/workflows/security.yml; package locks; tests/security/check-tracked-env.mjs | Baseline CI run 48288800922 and local npm audit; tracked-env check | GitHub Actions use version tags; CI success is time-scoped; no local Gitleaks executable | Phương / team | PARTIAL |
| TM-19 | S/T | Unsafe signing keys or wrong deployment config | High | Medium | Mandatory separate cookie/adapter keys; loopback URL config; NODE_ENV=production rejected | config.ts; app.ts; identity-server/README.md | discovery.test.ts; security-headers.test.ts; manual config review | Development signing keys; MFA pepper separation operational only; no approved production deployment | Quang / Nam | DEMO LIMITATION |
| TM-20 | D/I | Browser/session inconsistencies expose stale profile | Medium | Medium | Reverify restore, logout clears/reads back store, bfcache hides protected UI, bounded single-flight refresh | client-demo/src/session.ts; App.tsx; profile.ts | client-demo/src/logout-failure.test.ts; m3.test.ts; App.m3.test.tsx; browser smoke | Chrome only; Firefox/WebKit and negative browser console/CORS matrix not verified | Châu Anh | PARTIAL |

## Risk decisions and follow-up

Additional [E-RA retention/access verification](m4-security-evidence.md#audit-retention-and-access-verification) at c872039 uses a new disposable PostgreSQL instance with committed generated output. The lead subsequently approved deletion at age >= 30 days (occurred_at <= cutoff), manual cleanup by an authorized DBA and no UPDATE of stored events. RET-03 matches the existing inclusive candidate DELETE, so all six cases now align with the approved policy as simulations, without a test rerun. Backend recorder is INSERT-only; lead may read; authorized DBA may read/delete under retention; ordinary users and React have no access. Recorder INSERT and 12 sampled absent HTTP routes PASS, but isolated owner/superuser CRUD does not prove those restrictions. The lead explicitly accepts unverified DB enforcement for the M4 demo only; enforcement and separate-role allow/deny evidence are mandatory before production. RA-01 policy ambiguity is resolved; RA-02 remains technically NOT VERIFIED under that limited risk acceptance. TM-15/TM-16 remain PARTIAL, not technical PASS. E-FO and historical regressions are unchanged.

Additional [E-FO audit fail-open evidence](m4-security-evidence.md#e-fo-targeted-audit-fail-open-follow-up) ran at `f0a850f9789ebc901fc6db32a8dac53ff2e3cb38` with the same M3 application source and committed generated Client. Two real-HTTP writer-failure cases (login.success and token.issued) plus before/after healthy persistence controls PASS, with fixed Node stderr diagnostics and owned cleanup. This supplements TM-13/TM-14 only for those paths. It is not complete process-logging assurance, official regression coverage or approval to close Issue #26.

The M3 demo policy already records mock MFA, best-effort/fail-open audit, manual 30-day retention and operator-managed audit access in [integration policy](m3-integration-quang.md). The later lead approval recorded in E-RA accepts only the stated RA-02 DB-enforcement verification limitation for the M4 demo; it does not accept production deployment or unrelated risks. Refresh lacks an absolute lifetime, tombstones have no safe cleanup TTL, and development signing keys remain unsuitable for production. Browser evidence is engine- and scenario-specific.

PR #38 (`b14114874cd94d51297f746aa1164e4bb90ef894`) is OPEN with CHANGES_REQUESTED. The missing-guard/code-order pattern relevant to the proposed MFA route race also exists on this baseline. Confidence is HIGH for that source observation and MEDIUM for the proposed race outcome; severity is provisionally HIGH pending owner/lead review, and HTTP reproduction is NOT RUN. No authentication bypass or observed race-induced HTTP failure is asserted; its proposed flaky-clock regression, vacuous lock/code checks, success-only logging tests and stale documentation must be resolved by Nam with reviewer Châu Anh. The baseline expiry tests already backdate their own fixture at mfa-service.test.ts:329-365, so the PR #38 future-clock finding is not asserted to exist on main. Do not import the PR's 257/257 result as main evidence. Cross-process MFA, handoff-failure-plus-duplicate, expired/locked concurrent POST and other-browser evidence remain gaps.

The lead must decide final residual-risk disposition after owner fixes/review and evidence on the final integrated SHA. No new risk is accepted here. Phương coordinates assurance; Nam owns Authentication/MFA changes, Quang owns Provider/persistence/key and operational contracts, Châu Anh owns React/browser behavior.
