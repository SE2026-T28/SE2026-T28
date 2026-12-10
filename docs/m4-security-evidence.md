# M4 Security Baseline Evidence — Stage 1

Owner: Phương (mphuong1702), Issue #37. Date: 2026-12-10, Asia/Saigon. **Baseline evidence only; not final M4 acceptance.** [Threat model](threat-model.md) · [50-item checklist](security-checklist.md) · [46-group matrix](m4-security-test-matrix.md).

The initial snapshot, E-B/E-C executions and pre-commit deliverable record below are historical stage 1 evidence at 680da7f. The separately identified E-FO follow-up was executed at f0a850f and uses committed generated output; results from the two executions are not interchangeable.

## Snapshot and workspace protection

- Repository: SE2026-T28/SE2026-T28. GitHub account independently checked with `gh api user`: mphuong1702.
- Current main fetched and checked again after testing: `680da7fe02823127c857f9758f2f267e4062cb0e`, merge of PR #27.
- Branch: `feat/m4-security-acceptance`. Dedicated worktree: `C:/Users/mp/.codex/worktrees/m4-security-acceptance`. HEAD is exactly the baseline, initially clean. No pre-existing branch or worktree at this path was overwritten.
- Original S1 worktree remained on `codex/s1-protected-profile`, `8a8ccd5e92632b5b6d65480a6c1141d6d3cb62d8`; no checkout/reset/stash/clean was performed there. Existing acceptance, S3 and individual-assignment worktrees were not used for test resources.
- Only four new documents are deliverables. No application, test, schema, migration, dependency, lockfile or policy change is proposed. No commit, push, PR, issue or remote mutation was performed.

## Environment and method

Windows; Node.js **24.22.0**, npm **11.19.1**, PostgreSQL **17.11**, Prisma CLI/Client/adapter **7.10.1**, oidc-provider **9.12.2**. Docker executable is unavailable in this shell; Docker driver is **NOT RUN**, no environment installation/change attempted. Native PostgreSQL is the explicitly allowed fallback.

Chrome **158.0.8127.108**, existing executable `C:/Program Files/Google/Chrome/Application/chrome.exe`. Existing repository CDP browser script is used, not Playwright; no browser toolchain was installed. It creates an owned temporary Chrome profile and headless process. Port 5173 availability was checked before starting its owned Vite server. A fresh harness PostgreSQL instance listens only on loopback using a dynamic port and random run-owned credentials. System identifier from control file and live DB, data_directory and startup time were checked before creating app04_test or migrations. No development/shared database was used.

Private ignored logs stay local in `identity-server/node_modules/m4-backend-isolated.log` and `client-demo/node_modules/m4-frontend-test.log`, `m4-frontend-build.log`. PowerShell redirected logs are decoded as text by PowerShell; they are not public artifacts. They may include dependency diagnostics and local resource locations, so publish only the aggregates below. No raw token, password, MFA code, credential or bearer URL is reproduced here.

## Actual executions

Commands ran in each named app directory; on Windows `npm.cmd` invokes npm without the PowerShell npm.ps1 execution-policy issue. Native exit codes were captured with LASTEXITCODE. Backend contains its own build/typecheck, migration, fixtures and headers stages; those are not separately fabricated test executions.

| Evidence | Command / operation | Expected | Actual | Status |
| --- | --- | --- | --- | --- |
| E-I backend | identity-server: `npm.cmd ci` | Locked installation succeeds | 273 packages installed, audit at install reports 0 vulnerabilities; exit 0 | PASS |
| E-I frontend | client-demo: `npm.cmd ci` | Locked installation succeeds | 70 packages installed, audit at install reports 0 vulnerabilities; exit 0 | PASS |
| E-F tests | client-demo: `npm.cmd test` | All frontend assertions pass | **187/187**, 7 files, no failed/skipped tests, exit 0; happy-dom/unit/component | PASS |
| E-F build | client-demo: `npm.cmd run build` | tsc --noEmit and Vite build succeed | Typecheck and production build succeed; exit 0 | PASS |
| E-B / E-C | identity-server: `$env:M3_BROWSER_E2E='1'; $env:M3_CHROME_PATH='C:/Program Files/Google/Chrome/Application/chrome.exe'; npm.cmd run test:isolated -- --driver=native` | Owned migration, all tests, browser and cleanup succeed | **246/246** backend, 0 FAIL / 0 SKIP; browser scenario PASS; harness **exit 0** | PASS |
| E-B generation | Harness `npm run db:generate` | Prisma config/schema load, Client 7.10.1 generated | Succeeded; output drift described in F-04 and restored after tests | PASS with finding |
| E-B safety | Harness `npm run test:safety` | Reject unsafe URLs, identity and CLI/config overrides | **7/7**, 0 FAIL / 0 SKIP | PASS |
| E-B migration | Harness `npm run db:deploy` twice | Fresh schema migrates; second deploy is idempotent | **5 migrations** applied; second reports no pending migrations | PASS |
| E-B schema diff | Harness `npm run db:diff` | Managed schema matches migrations | **No difference detected**, exit 0 | PASS |
| E-B fixtures | Two concurrent registration/fixture processes | Exact ownership and cleanup, no collision | **11/11 each**, 0 FAIL / 0 SKIP each | PASS |
| E-B headers | Harness `npm run test:headers` | Reject unsafe/missing headers and check running server | **2/2**, 0 FAIL / 0 SKIP; real-server discovery/header smoke PASS | PASS |
| E-B cleanup | Harness final user check, audit-scope tests, credential/session cleanup and PostgreSQL stop | No owned user/audit-scope residue; test instance stopped | Audit tests assert owned cleanup; final **remaining users=0**; **session revoked; owned instance stopped**; harness exit 0 | PASS |
| E-A backend | identity-server: `npm.cmd audit --audit-level=high` | No failing high/critical dependency gate | **0 vulnerabilities**, exit 0 | PASS |
| E-A frontend | client-demo: `npm.cmd audit --audit-level=high` | Same | **0 vulnerabilities**, exit 0 | PASS |
| E-S local env | Root: `node tests/security/check-tracked-env.mjs` | Only approved .env.example is tracked | Reports only .env.example permitted; exit 0 | PASS |
| E-S local scanner | Check for available Gitleaks executable | Full local history/source scan if available | Executable not found; no download/install attempted | NOT RUN |
| E-R restoration build | Root: `npm.cmd --prefix identity-server run build` after restoring generated output | Committed generated baseline still typechecks | PASS, exit 0; compilation only, no regression/browser rerun after restore | PASS |
| E-R README policy probe | In-memory Node call to configDatasource with locked deploy plan and no managed session/dev opt-in | Reject before DB access | Controlled rejection confirms missing documented opt-in; no database connection | Expected refusal; F-03 |

The initial README-policy probe imported lockedConfig from the wrong module and stopped at an ESM import error before invoking policy or DB. The corrected probe imports lockedConfig from test-database.mjs and produces the expected refusal above. This diagnostic authoring error is not an application failure or a migration run.

npm ci emitted warnings that four backend package install scripts are not covered by allowScripts. No approval or npm policy configuration was changed; builds and complete tests above succeeded. Test runner skips are zero. No audit fix, dependency upgrade, schema edit or assertion weakening was used.

## Generated-client scope of the regression (DOC-01)

E-B ran the unmodified baseline application/test/schema/migration sources, but the harness executed Prisma generate **before** build, 246 backend tests and E-C browser execution. Those executions therefore used newly generated Prisma 7.10.1 output, not a byte-identical copy of the committed generated directory. CLI/Client/adapter versions and dependency locks were unchanged.

Generation produced content diffs in eight files under identity-server/src/generated/prisma: browser.ts, client.ts, commonInputTypes.ts, internal/class.ts, internal/prismaNamespace.ts, internal/prismaNamespaceBrowser.ts, models.ts and models/AuditEvent.ts. Seven had formatting-only diffs. internal/class.ts:23 additionally changed the embedded inlineSchema string to include the current ignored MFA models and ignored User relations, which are present in schema.prisma but absent from the committed inline metadata. Four further files (enums.ts, models/OidcArtifact.ts, models/OidcRevokedGrant.ts and models/User.ts) had working-tree line-ending/status changes without normalized content diffs. All twelve outputs were returned to the committed baseline after the run. This was not solely a whitespace restoration.

The live managed database matched schema.prisma/migrations (db:diff empty); that result does not prove the committed and regenerated Client metadata are semantically equivalent. No runtime/API regression was observed with regenerated output, but no equivalence claim is made. After restoring the generated directory, only E-R TypeScript build was rerun and passed. The 246 backend tests and browser scenario were **not rerun after restore**. Build PASS establishes compilation with the committed generated output only, not runtime correctness, regression PASS on a byte-exact generated baseline, or absence of metadata effects. Exact-baseline runtime confirmation or generated-metadata synchronization needs separate owner/lead approval. Existing test counts/results remain the observations of the pre-restore execution.

## E-C browser scope and outcome

Existing `identity-server/scripts/m3-browser-e2e.mjs` drove actual React/Vite, Express/Provider and owned PostgreSQL with Chrome headless. It registered an owned account, started authorization, submitted password, waited for the mock MFA page with no premature code in its URL, submitted MFA, accepted consent, required protected API sub to equal the registered UUID, logged out through Provider confirmation, required no protected profile element afterwards and required the exact previous Access Token to receive **401**.

Actual sanitized diagnostic: `M3 browser E2E PASS: password→MFA→consent→callback→profile→revoke→RP logout; same AT 401.`

This is **one existing positive browser scenario**, not the old 13-case M2 suite and not a complete M4 browser suite. It does not independently exercise refresh in-browser, every callback/JWT error, wrong MFA concurrency, every cookie/session state, browser console-error collection or Firefox/WebKit. Related negative JWT, state, logout-storage and refresh tests run at unit/component or HTTP layers, as specified in the matrix. No mock is counted as browser evidence. Chrome E2E uses the actual callback code path, but does not expose/print tokens as evidence.

## Existing CI on this exact main baseline

[Security foundation run 48288800922](https://github.com/SE2026-T28/SE2026-T28/actions/runs/48288800922) has head_sha exactly `680da7fe02823127c857f9758f2f267e4062cb0e`, completed SUCCESS. Read directly via GitHub API in this review:

| Job | Conclusion |
| --- | --- |
| applications | SUCCESS |
| secrets | SUCCESS |
| backend | SUCCESS |
| frontend | SUCCESS |

Secrets job 148250482456 steps explicitly show SUCCESS for tracked-environment rejection, Git history scan and current-source scan. Workflow pins Gitleaks v8.30.1 and scans with --redact. This is existing baseline CI evidence, not a new CI run initiated here. It does not include these uncommitted documents or certify final M4. Local native results and historical Docker CI remain separately labeled; no local Docker execution is claimed.

## Secret-scanning evidence scope (DOC-03)

SC-44 and M4-43 both have aggregate status **PARTIAL**. The existing baseline CI history/source Gitleaks checks are **PASS** at 680da7f (run 48288800922), local check-tracked-env is **PASS**, local Gitleaks is **NOT RUN**, and these four new M4 documents have **not been scanned by a new CI run**. A successful existing baseline scan is not local scanner execution and does not certify uncommitted documents. No scan result or experimental outcome is changed by this scope clarification.

## E-FO targeted audit fail-open follow-up

This is additional local evidence after the historical stage 1 run, not a replacement for E-B/E-C or a new full regression. Execution commit: `f0a850f9789ebc901fc6db32a8dac53ff2e3cb38`, branch `feat/m4-security-acceptance`, worktree `C:/Users/mp/.codex/worktrees/m4-security-acceptance`. Its application/test/schema sources are the M3 baseline `680da7fe02823127c857f9758f2f267e4062cb0e`; the intervening commit adds documentation only. All accounts, credentials and fault details were generated test fixtures on a new owned database.

Environment: Windows, Node **24.22.0**, npm **11.19.1**, native PostgreSQL **17.11**, Prisma **7.10.1**, oidc-provider **9.12.2**. No browser execution or MFA verification is included in E-FO. The probe explicitly disables mock MFA to isolate the representative password-authentication path. Unlike historical E-B/E-C, this targeted run **did not generate Prisma Client**: it built and exercised the committed generated output. It does not retroactively establish full-regression or browser PASS after the earlier restore.

### Method, invocation and meaningful controls

The existing isolated harness was loaded in memory with its native instance creation, live identity/capability checks, database guards, migration and independent cleanup retained. Its generate stage was replaced in memory with `npm run build`; its full-regression/parallel/header/browser stages were replaced with one bounded child execution of `node node_modules/m3-audit-failopen/probe.mjs` under the managed test environment. The in-memory runner was invoked through `node --input-type=module`, with output captured in the private harness log. This is a targeted harness adaptation, not an unchanged execution of the complete `npm run test:isolated` suite. The probe must not be run against an unmanaged/shared database: assertManagedDatabase runs before app/DB work.

The probe uses actual Express/Authentication/oidc-provider HTTP, S256 authorization/code exchange, PostgreSQL and the unchanged protected API. It temporarily makes `getPrisma().auditEvent.create` throw only for the selected event type; all other writes and business responses remain real. The injected exception includes synthetic sensitive details to test redaction. This is a controlled persistence-writer failure, not a demonstrated PostgreSQL outage.

Each case owns a separate registered user and authorization flow. Two healthy controls before/after prove that the same path invokes the producer and persists login.success and token.issued. Fault cases require exactly one intercepted target write, no target audit row, the exact fixed operational message once, successful HTTP operations and a usable actual Access Token. Missing injection, absent producer invocation or a nonworking token cannot satisfy these assertions. The original writer is restored in finally.

| Test case | Expected | Actual | Result |
| --- | --- | --- | --- |
| CONTROL-BEFORE | Real login/token/profile succeed and both target audit events persist | Login 303; token endpoint 200 with Access/Refresh/ID Token; profile 200 with exact user sub; login.success=1 and token.issued=1; no injected failures | PASS |
| AUTH-AUDIT-FAILOPEN | Failure writing login.success does not block Authentication/Provider completion | Target writer throws exactly once; target row count=0; login 303, code exchange 200 and protected profile 200; exactly one fixed stderr message `Interaction audit write failed` | PASS |
| OIDC-AUDIT-FAILOPEN | Failure writing token.issued does not block token issuance or use | Target writer throws exactly once; target row count=0; login 303, token endpoint 200 with Access/Refresh/ID Token and protected profile 200; exactly one fixed stderr message `OIDC audit write failed` | PASS |
| CONTROL-AFTER | Restoring writer restores persistence without changing business behavior | Login 303; token endpoint/profile 200; login.success=1 and token.issued=1 again; no injected failures | PASS |

The probe intercepts Node process.stdout.write/process.stderr.write in the child and checks both captured streams, including the entire captured run, plus owned audit rows for the fixture sensitive values and injected detail. Both fault windows require empty stdout and stderr containing only the expected fixed message. Actual results: stdoutSensitive=false, stderrSensitive=false, auditRowsSensitive=false, fullCapturedStreamsSensitive=false. No raw values are reproduced here. This capture covers Node stream writes in the exercised paths, not every possible native file-descriptor write or all server-entry lifecycle failures. It does not perform an additional secret scan of successful token responses, whose protocol purpose is to carry tokens.

### Isolation, cleanup and artifacts

- Managed PostgreSQL identity was verified before migration. Build PASS; database safety **7/7 PASS, 0 FAIL / 0 SKIP**; five migrations applied to the new instance, second deploy had no pending migrations, db:diff reported **No difference detected**.
- Probe results: **4/4 cases PASS** (two fault cases plus two healthy controls), overall PASS. This count is separate from the historical 246 backend tests.
- Cleanup restores the writer, drains pending audit writes, deletes audit rows only for the four owned actor IDs, closes the fixture context and verifies owned user cleanup. Actual **owned auditRows=0, users=0, patchRestored=true**. Harness final gate also reports users=0.
- Session/capability revoked and owned PostgreSQL stopped. **TARGETED_HARNESS_EXIT=0**. No development/shared DB, schema, migration, dependency or production/test-source edit.
- Private Git-ignored artifacts: `identity-server/node_modules/m3-audit-failopen/probe.mjs` and `harness.private.log` in that directory. Probe SHA-256: `045a36d0308abb0ec56cb3c8da1214882deeaaec66d58aaf2476cbfcae9210ea`. They are ad-hoc verification artifacts, not committed regression tests or CI evidence.

### Scope still unverified

E-FO proves representative fail-open and Node-stream redaction for **login.success** and **token.issued** writer failures only. It does not establish MFA, login.failure, revocation or logout writer-failure behavior over HTTP, actual DB outage/crash recovery, or general startup/shutdown/503/500 process logging. Existing normal-path evidence for seven events and existing unit writer-failure tests remain separate. Nam's PR #38 process-logging work is not replaced or duplicated. New official regression tests require separate approval. No full regression, browser, headers, parallel-fixture suite, dependency audit or CI was rerun in E-FO.

S3-33 and S3-36 remain aggregate PARTIAL with explicit passing subcases. This follow-up does not assert Issue #26 is ready to close or grant final M3/M4 acceptance.

## Audit Retention and Access Verification

### E-RA snapshot, method and execution

Executed 2026-12-10 (Asia/Saigon) at **c872039ec29c636481db81808ef1a8bb2daf8c2c**, branch feat/m4-security-acceptance, initially clean worktree C:/Users/mp/.codex/worktrees/m4-security-acceptance. Main was independently read before and after verification and remains **680da7fe02823127c857f9758f2f267e4062cb0e**. Application, tests, schema, migrations, dependencies and committed generated Client remained unchanged. The following is a new targeted observation, not a replacement for historical stage 1 or E-FO.

GitHub read-only checks: mphuong1702; PR #40 OPEN / Draft / HEAD c872039. Existing [CI run 48538083874](https://github.com/SE2026-T28/SE2026-T28/actions/runs/48538083874) SUCCESS, applications/secrets/backend/frontend 4/4. That run predates these uncommitted document updates and did not run this local ad-hoc probe. No GitHub mutation was performed.

Windows; Node.js 24.22.0, npm 11.19.1, PostgreSQL 17.11 native driver, Prisma CLI/Client/adapter 7.10.1. Docker NOT RUN: unavailable, no installation. The existing harness provisions a fresh loopback app04_test cluster, random run-owned credentials and capability manifest; control-file/live system_identifier, data_directory and startup time must match before migration. No existing/shared/development/production DB was contacted.

Actual command, from identity-server: `node node_modules/m4-retention-access/runner.mjs` (PowerShell private redirection to `node_modules/m4-retention-access/harness.private.log`; LASTEXITCODE **0**). The ignored runner loads the existing isolated harness **in memory**, preserving its provisioning, identity verification, Prisma guards, migrations and final cleanup. It substitutes build for db:generate and the targeted probe for full regression/parallel/header/browser stages; no harness source file was edited. npm_execpath is set to the installed npm CLI. The probe uses actual PostgreSQL SQL, the existing recordAuditEvent and real HTTP createIntegrationTestContext, without mock database results or role/privilege changes.

The execution results below retain their original pre-decision statuses. The later lead approval and current RET-03 simulation alignment are recorded separately below; no test was rerun.

| Operation | Expected | Actual | Status |
| --- | --- | --- | --- |
| Build/typecheck with committed generated output | Compile without generate or metadata drift | npm run build PASS; committed generated tree unchanged | PASS |
| npm run test:safety | Unsafe targets/CLI overrides rejected before DB work | 7/7, 0 FAIL / 0 SKIP | PASS |
| npm run db:deploy twice | Fresh schema, idempotent second deploy | Five migrations applied; second has no pending migrations | PASS |
| npm run db:diff | No schema difference | No difference detected; exit 0 | PASS |
| RET-01/02/04/05/06 | Candidate simulations agree on keep/delete and preserve controls | Five cases PASS as policy simulations only | PASS (simulation) |
| RET-03 | Observe exact-boundary behavior without selecting policy | Both candidate assertions PASS technically; inclusion at exactly 30 days is unspecified | NOT VERIFIED (business decision) |
| Recorder/SQL access observations | Establish current isolated credential behavior | Recorder insert/read PASS; UPDATE/DELETE succeed in rolled-back transaction; catalog permits SELECT/INSERT/UPDATE/DELETE/TRUNCATE | PASS (observation only) |
| Sample HTTP audit surface | No published audit reader/manager or fixture disclosure | 12/12 requests return 404; no owned audit IDs in response | PASS (sample surface only) |
| Cleanup and unrelated data | Exact ownership cleanup; all other rows unchanged; stop instance | Audit rows=0, users=0, six other tables unchanged, session revoked and instance stopped | PASS |

No formal test, full backend/frontend regression, E-FO, browser, header/parallel-fixture suite, npm audit or local Gitleaks was rerun. They are **NOT RUN in E-RA**, not new PASS or runner SKIP results. Build PASS here supports compilation and the listed targeted runtime operations with committed generated output; it does not close DOC-01's full-regression/metadata-equivalence gap.

### E-RA retention boundary cases and controls

The following execution table preserves expectations/statuses at probe time, before the lead selected the boundary. See the subsequent approved-decision section below for current policy alignment; historical NOT VERIFIED is not a claim that the decision is still pending.

Fixed reference **T0=2026-12-10T00:00:00.000000Z**; cutoff **2026-11-10T00:00:00.000000Z**. All calculations/comparisons use UTC and PostgreSQL timestamptz(6), with 1 microsecond boundary spacing. The recorder supplies the real current occurredAt; historical boundary rows are synthetic direct-SQL fixtures confined to this disposable cluster, not a new recorder API.

Synthetic target IDs are `a4460000-0000-4000-8000-000000000001` through `a4460000-0000-4000-8000-000000000006` in RET order. The following table's short suffixes identify only those fake fixtures, never real users.

| Case / ID suffix | Age / occurred_at UTC | Expected under agreed policy | Actual A: occurred_at < cutoff | Actual B: occurred_at <= cutoff | Status |
| --- | --- | --- | --- | --- | --- |
| RET-01 / 001 | 29 days / 2026-11-11T00:00:00.000000Z | Keep unchanged | KEEP | KEEP | PASS (simulation) |
| RET-02 / 002 | 30 days minus 1 microsecond / 2026-11-10T00:00:00.000001Z | Keep unchanged | KEEP | KEEP | PASS (simulation) |
| RET-03 / 003 | Exactly 30 days / 2026-11-10T00:00:00.000000Z | Boundary rule not specified; lead decision required | KEEP | DELETE | NOT VERIFIED |
| RET-04 / 004 | 30 days plus 1 microsecond / 2026-11-09T23:59:59.999999Z | Expired, delete only owned target in simulation | DELETE | DELETE | PASS (simulation) |
| RET-05 / 005 | 31 days / 2026-11-09T00:00:00.000000Z | Expired, delete only owned target in simulation | DELETE | DELETE | PASS (simulation) |
| RET-06 / 006 | New at fixed T0 / 2026-12-10T00:00:00.000000Z | Keep unchanged | KEEP | KEEP | PASS (simulation) |

There is **no official audit retention cleanup function/runbook query** in this repository. server.ts:20-23 cleans OIDC artifacts, not audit rows. The SQL above is a **temporary policy simulation**, not verification of deployed cleanup or approval of either comparison.

Before each candidate: six target rows plus three controls = **9** audit rows. Controls are two old rows (IDs with the same synthetic prefix ending 000000000101 / 000000000102) and one successful recorder-created row. One old control has a different correlation; the other has the target correlation but is outside the explicit six-ID allowlist. Thus an overly broad correlation-only or time-only deletion is detectable.

Candidate A identifies/deletes exactly **004,005**, retains targets **001,002,003,006**: targets **6 -> 4**, total **9 -> 7**. Candidate B identifies/deletes exactly **003,004,005**, retains **001,002,006**: targets **6 -> 3**, total **9 -> 6**. Each DELETE is restricted by both this run's correlation and explicit target IDs; RETURNING IDs must match the expected set. Selected survivor fields (id, event_type, outcome, correlation_id, UTC occurred_at and metadata), including all three controls, remain exactly equal to their pre-delete SQL results. Repeating each DELETE removes **0** rows. Both candidate transactions are **rolled back**, restoring all nine rows before proceeding.

Counts and deterministic whole-row fingerprints were compared before/after both simulations, HTTP probes and final cleanup for six other public tables: _prisma_migrations (5 rows), users (0), oidc_artifacts (0), oidc_revoked_grants (0), mfa_challenges (0), mfa_attempt_limits (0). All unchanged. No user/Provider/MFA business operation was needed for these probes.

### E-RA access: policy, implementation, observation and limits

Policy source: [M3 integration agreement](m3-integration-quang.md), lines 59-68. schema.prisma:51-65 and migration 20261120000000_create_audit_events/migration.sql implement columns, constraints and indexes, but no business-role mapping, GRANT/REVOKE or row-level policies. db/prisma.ts uses the configured DATABASE_URL; the app does not switch to a named team-member DB identity. No deployment-role provisioning evidence was found in this repository.

| Role | Current lead-approved policy (read / write / update / delete) | Implementation and actual check | Result / limit |
| --- | --- | --- | --- |
| Backend audit recorder | INSERT-only via recorder; no SELECT/UPDATE/DELETE; retention DELETE reserved to authorized DBA | service.ts:153-154 invokes auditEvent.create; real recorder insert and SQL visibility PASS. Harness credential also permits reading/updating/deleting, so recorder behavior alone is not a DB authorization boundary | Recorder path PASS; deployment least privilege NOT VERIFIED |
| Team lead | SELECT only; no INSERT/UPDATE/DELETE; event creation reserved to backend and retention DELETE to authorized DBA | No distinct lead DB identity/connection configuration available; no impersonation or permission changes performed | NOT VERIFIED: documented policy, no deployed-role test |
| Authorized DBA | SELECT and manual DELETE where occurred_at <= cutoff; no UPDATE; event creation through backend only | Synthetic deletes and rolled-back UPDATE use the harness owner, not an authorized deployment DBA | Policy feasibility simulation only; actual identity/retention execution NOT VERIFIED |
| Ordinary user | No audit access: no SELECT/INSERT/UPDATE/DELETE | No ordinary-user DB identity/credential in isolated deployment; sample unauthenticated HTTP routes absent | Per-role DB deny assertions NOT VERIFIED; 404 does not prove database denial |
| React client | No audit-log access or management | client-demo/src has no audit consumer; app.ts routes expose no audit reader/manager. GET/POST/PATCH/DELETE on /api/audit, /api/audit/events and /api/audit-events all return 404 with no owned audit IDs | PASS for source inventory + 12 sampled HTTP requests; not exhaustive path fuzzing or per-user DB enforcement |

Actual disposable-instance catalog: only login role **s3review**, also table owner and superuser; audit_events RLS=false, FORCE RLS=false, policy count=0. Effective SELECT/INSERT/UPDATE/DELETE/TRUNCATE all true. Expanded default table ACL lists owner privileges, no PUBLIC table grant. A default owner ACL and superuser bypass do **not** establish least privilege or prove ordinary users are denied. RLS is not inherently required if correctly enforced role/table grants are used; no new mechanism is prescribed here.

Real SELECT succeeded, UPDATE of one owned control and DELETE of the same control each affected exactly one row within a transaction; ROLLBACK restored its empty metadata and presence. TRUNCATE permission was read from catalog only; **TRUNCATE was not executed**. No role was created, no GRANT/REVOKE/ALTER ROLE/RLS/policy was issued. These results characterize this test harness only, not a confirmed misconfiguration of a real deployment. Real deployment permissions remain **NOT VERIFIED**, consistent with the integration agreement's explicit out-of-branch operational requirement.

### E-RA findings, decisions and cleanup

The finding rows retain their initial observation/severity and distinguish the subsequent lead decision from technical verification.

| ID | Severity / confidence | Evidence | Impact and minimal proposed follow-up | State |
| --- | --- | --- | --- | --- |
| RA-01 | LOW policy ambiguity; HIGH confidence | docs/m3-integration-quang.md:59-61 says 30 days but does not choose strict/inclusive cutoff; RET-03 differs between A/B | Initial decision request resolved by subsequent lead approval: occurred_at <= cutoff; authorized DBA manual cleanup; no UPDATE or automatic cleanup. Existing candidate B deletes RET-03 as required | Policy ambiguity RESOLVED; RET-03 aligns PASS (existing simulation only, no rerun); deployed operation not verified |
| RA-02 | MEDIUM assurance gap; HIGH confidence for repo/test observations, deployment unknown | Integration policy:62-68 delegates roles outside branch; migration has no role grants; isolated catalog has one superuser owner and no business-role mapping | Cannot certify lead/DBA read, backend write-only or ordinary-user denial on actual deployment. Lead accepts the unverified database-enforcement limitation for the M4 demo only. Implement/verify the approved role restrictions and no-UPDATE policy before production, using isolated separate-role allow/deny evidence; no production misconfiguration or exploit claimed | DEMO RISK ACCEPTED by lead; technical PARTIAL / deployment NOT VERIFIED |

Manual retention remains an operating policy; automatic scheduling is not introduced or made a new acceptance requirement. The lead has approved the inclusive boundary and prohibited UPDATE; actual manual cleanup and deployed identity enforcement remain unverified. The explicit RA-02 demo-only risk acceptance below is the lead's decision, not an inference from test results; it does not accept other open risks. TM-15/TM-16, SC-40 and M4-46 remain **PARTIAL** with the specified operational gaps; no historical BLOCKED is promoted.

All nine owned audit rows were removed by their exact created IDs after transaction rollback; audit_events **0**, owned audit rows **0**, users **0**. Other public-table fingerprints unchanged. Context/Prisma/SQL connections closed; harness session invalidated, credential references revoked and owned PostgreSQL stopped. **HARNESS_EXIT=0**, session.json absent and owned pgdata/postmaster.pid absent after completion. No shared resources stopped; no persistent roles or permissions changed. Ignored cluster files/logs remain local, without an active owned DB service.

Private ignored artifacts under identity-server/node_modules/m4-retention-access: probe.mjs, runner.mjs, harness.private.log. SHA-256 probe **0985fdf1bef56672bec354811ceb91c7caa247884857f7be63912f9f9887aa7b**; runner **1f5ef22af49b35686fc25c95ec0378327d5e8b27aef4f4241a79f75017139609**. They are reproducibility artifacts, not official tests, a new document deliverable or CI evidence; publish only sanitized aggregates.

E-FO was **not rerun or changed**. Its two HTTP audit-failure cases and two healthy controls remain the reviewed evidence for best-effort/fail-open only. Durable delivery/retry/deduplication/exactly-once are not claimed. S3-33/S3-36 and all prior findings/statuses are unchanged. This follow-up does not declare Issue #26/#37 ready to close or final M4 acceptance.

### Subsequent lead approval — RA-01 and RA-02

Decision recorded from the lead-approved instruction on 2026-12-10, after E-RA execution; no code/configuration change, new test execution or GitHub action accompanies this documentation update.

- **RA-01 approved policy:** an authorized DBA manually deletes rows aged **30 days or more**, using **occurred_at <= cutoff**. Stored audit events must **not be UPDATEd**. No automatic cleanup is approved.
- **RA-02 approved policy:** backend recorder INSERT-only; team lead SELECT; authorized DBA SELECT and retention-scoped DELETE; ordinary users and React no audit access. No role is authorized to UPDATE stored audit events.
- **Risk decision:** the lead accepts the limitation that database-layer enforcement remains unverified **for the M4 demo only**. This is not evidence that permissions are enforced, not a technical PASS, and not production approval. Enforcement and separate-role allow/deny verification, including UPDATE denial, must be completed before production. Phương coordinates evidence with the lead/authorized DBA and module owners; no new RBAC implementation is introduced here.
- **RET-03 current assessment:** the already executed inclusive candidate B deleted the exact-30-day target 003, while retaining valid rows and controls. It therefore matches the newly approved rule: **PASS for existing policy simulation alignment**. The strict candidate A's KEEP result is retained as historical comparison, not an approved cleanup rule. Initial RET-03 NOT VERIFIED in the execution table records the then-unresolved policy; no experiment or output has been changed.
- **All six RET subcases:** existing candidate B now matches the approved retention expectations (RET-01/02/06 KEEP; RET-03/04/05 DELETE). Counts remain six targets to three, all rows nine to six, repeated delete zero, rollback restores nine, final exact-ID cleanup zero. These are the same observed results, not six new test runs or proof of official manual cleanup.
- **Residual risk / follow-up:** accidental or unauthorized read/UPDATE/delete cannot be ruled out from a shared owner/superuser test credential. Before production, the authorized operator must establish approved identity/privilege separation, enforce no UPDATE and validate role-specific allows/denials on an isolated representative deployment. Manual retention execution needs an approved operator procedure and evidence; no scheduler is required or added.
- **Current status:** RA-01 policy ambiguity resolved; RA-02 limitation accepted for the demo with technical enforcement still **NOT VERIFIED**. **TM-15, TM-16, SC-40 and M4-46 remain PARTIAL.** No other finding, historical status, E-FO result or Issue #26/#37 closure decision changes.

## Original S3 scope versus M4 extensions (DOC-05)

S3-33 originally requires actual login/MFA/issuance/revoke/logout events, no secrets and the agreed write-failure policy. E-B contains selected real HTTP-to-DB event assertions; interaction-audit.test.ts and oidc-audit-hooks.test.ts test injected recorder failures at unit level, including EventEmitter-based Provider hooks rather than real failing HTTP operations. E-FO subsequently verifies actual HTTP login.success and token.issued writer failures with successful business operations, fixed Node stderr messages and before/after DB-persistence controls. These two fail-open subcases are PASS. MFA, login.failure, revoke and logout writer failures over HTTP remain unverified, so aggregate S3-33 remains **PARTIAL** and its historical status stays **BLOCKED**. Durable queue, exactly-once delivery, crash recovery and end-to-end tracing are additional assurance/operational topics, not retroactive S3-33 PASS criteria under the agreed best-effort/fail-open policy.

S3-36 originally concerns tested protocol/API/audit error outputs and dependency failures. The cited E-B assertions passed for exact OAuth errors, missing token fields, fixed API/audit errors and selected secret-reflection checks. An exhaustive assertion-to-path inventory for the original broad P1/P2/P3 dependency/error requirement is not established here, so baseline S3-36 remains **PARTIAL**; its historical **PASS** is untouched. This conservative mapping does not declare a failure of the executed assertions. E-FO adds PASS for fixed audit-failure diagnostics and sensitive-value exclusion in the two representative HTTP paths, not an exhaustive original error-path inventory. Node-stream capture is additional **M4-40/F-02** evidence, not a retroactive requirement of the original S3 response-output criterion. Startup/shutdown, MFA and other failure paths remain unverified; no missing evidence is promoted to PASS.

## Findings and coverage gaps

| ID | Severity (F-01 provisional) | Evidence | Impact | Owner / proposed minimal next step | State |
| --- | --- | --- | --- | --- | --- |
| F-01 | HIGH (provisional, pending owner/lead assessment) | interactions/routes.ts:219-263 validates MFA form, awaits verify, later consumes at 236; losing request invalidates at 253. Unlike login at 146/161/212 it has no processingUids MFA claim. mfa/service.ts verifies under DB lock then awaits cleanup before returning. PR #38 review identifies the same schedule. | Potential availability/flow-integrity impact: under the proposed interleaving, a losing HTTP POST could invalidate the form before the winning handoff consumes it, potentially yielding consumed challenge plus 503/restart. This HTTP outcome was not observed or independently reproduced in this run. No authentication bypass is demonstrated or claimed. | Nam with Châu Anh review: per-UID MFA claim or equivalent atomic lifecycle; regression with pending winner, duplicate and failure/terminal cases. | OPEN / runtime NOT VERIFIED. Confidence HIGH for the missing guard and observed code ordering, MEDIUM for the hypothesized interleaving/outcome; independent HTTP reproduction NOT RUN. Service concurrency PASS does not confirm or refute the route outcome |
| F-02 | MEDIUM | src/server.ts:38-59 logs error objects/messages on shutdown/startup; no baseline secret-logging child test. PR #38 proposed child is reviewed as success-only, optional refresh evidence and missing timeout. | E-FO demonstrates Node stdout/stderr redaction for two actual HTTP audit-writer-failure paths. General exceptional-path and server-entry/native logging safety remain unproven; unit response/audit redaction alone is insufficient. No actual secret leak was observed in the recorded executions. | Quang/Nam coordinate with Phương: bounded subprocess tests for 503/500/audit/credential failures and shutdown, safe markers only. | PARTIAL: E-FO login.success/token.issued audit-failure diagnostics PASS; remaining process/error paths NOT VERIFIED. Do not import PR #38 result |
| F-03 | MEDIUM | identity-server/README.md:19-22 runs standalone db:deploy without APP04_ALLOW_DEV_MIGRATIONS. scripts/prisma-policy.mjs:26 rejects without managed proof or opt-in. README-A1.md:59-61 documents the required flag. Safe policy probe confirms refusal. | A fresh reader following the main README literally cannot finish migration; harness success does not prove README reproducibility. | Quang: reconcile safe development opt-in and owned DB instructions, then independent reader replays README. Do not disable guard. | BLOCKED M4-45; no shared DB or dev migration executed |
| F-04 | LOW | Prisma generation rewrites internal/class.ts:23 inlineSchema to include current SQL-owned ignored MFA models/ignored User relations absent from committed inline metadata, plus formatting. Schema itself and migrations did not change; db:diff empty. | Generated output is not reproducible as a clean diff; not demonstrated as runtime/API regression. Treat separately from mere whitespace. | Quang: review/synchronize generated metadata in a separate approved change, with regression; no source repair in this task. | RECORDED; E-B/E-C used regenerated output with metadata drift, then outputs restored; post-restore build PASS only. No post-restore regression/browser execution or metadata-equivalence verification |
| G-01 | MEDIUM coverage | No actual HTTP RT expiry case through 3600s in m3-token-lifecycle.test.ts; generic adapter expiry does not replace it. | S3-25 original requirement remains NOT VERIFIED at baseline. | Quang propose safe expiry strategy/test for separate approval. | NOT VERIFIED |
| G-02 | MEDIUM coverage | helpers.ts restart recreates Provider in same Node process; oidc-adapter.test.ts checks lookup in a separate child. | Not full server-process restart plus browser-session resumption. | Quang propose process-restart/session regression preserving owned DB and stable keys. | PARTIAL S3-28 |
| G-03 | MEDIUM coverage | MFA service/HTTP sequential tests pass, but correct-code after locked/expired HTTP terminal states, cross-process duplicate POST and handoff-failure race lack complete evidence. | No blanket MFA concurrency acceptance. | Nam resolve PR #38 review without fake-code/vacuous assertions or shared fake-clock cleanup. | PARTIAL M4-39 / S3-27 |
| G-04 | LOW coverage | Browser script is Chrome positive scenario; frontend unit tests supply controlled transports/keys. | Cross-browser and full negative browser claims remain unsupported. | Châu Anh add owner evidence under Issue #36 after agreed test scope. | PARTIAL M4-41/42 / S3-37 |

## Issue/PR status and historical evidence boundaries

- Issue #37 OPEN; acceptance boxes not checked by this task. These documents cover S5 design plus S3/S4 baseline assurance, not final delivery acceptance.
- Issue #34 OPEN with owner checklist checked; PR #38 remains OPEN, HEAD `b14114874cd94d51297f746aa1164e4bb90ef894`, review CHANGES_REQUESTED by synaamin. Checked boxes and candidate 257/257 claim are not proof on main. Its future-clock test issue is candidate-specific: main mfa-service.test.ts:329-365 already backdates owned rows. The code-order/missing-guard pattern associated with the proposed MFA route race is present on main; the HTTP race outcome remains NOT VERIFIED, with no authentication bypass demonstrated. Candidate logging, weak locked/fake-code assertions, duplicate no-Origin test and README contradictions await owner resolution/re-review.
- Issue #35 OPEN. PR #39 OPEN at `5961ec067c3aecd699dbf105226059573c1f886c`, documentation-only; README reproducibility still requires independent evidence. Its recorded 246/246, 187/187 and browser evidence is owner evidence, corroborated only to the actual scope of this independent run above.
- Issue #36 OPEN; frontend 187/187 plus Chrome positive flow now independently rerun here. Full Issue #36 acceptance and browser matrix remain owner/lead decisions.
- S3 historical matrix retains **38 groups, 26 PASS / 12 BLOCKED** verbatim. Current results are separate columns in the M4 matrix, never retroactive changes to historical evidence. M2 old 13/13, S1/S2/S3 215/215 and older dependency PR heads/CI are not baseline main runs. No existing evidence document was edited.

## Residual risks and decisions required

Mock MFA is demo-only; development signing keys and production guard remain; audit is best-effort/fail-open with crash/write loss and potential duplicates; retention is manual 30 days and audit role restrictions are operating policy, not application-enforced identity/RBAC. No new risk acceptance is inferred from M3 policy. Refresh rotates with 3600s per-token TTL and no absolute lifetime, session-bound but subject to abandoned/local-only logout. Revocation tombstones grow indefinitely until safe delayed-write/retention policy is approved. Process-local login limits/CSRF state do not establish distributed deployment guarantees. Chrome does not prove all engines. No load/production/hardening readiness is claimed.

Stage 1 result: **recorded pre-restore regressions PASS with regenerated-client scope above; E-FO adds two representative HTTP audit fail-open cases and two controls PASS using committed generated output. Final M4 acceptance remains BLOCKED/PARTIAL pending provisional F-01 verification, the remaining F-02/F-03 scope and coverage/operational gaps. Issue #26 is not declared ready for closure**. Nothing is automatically accepted on behalf of the lead.

## Team review and next steps

1. Nam: resolve MFA route concurrency and PR #38 review; preserve main's owned-row expiry isolation; replace weak candidate assertions and improve bounded process-logging failure coverage. No code was fixed here.
2. Quang: fix README migration guidance under separate approval, review generated drift, propose RT-expiry/process-restart evidence and key/tombstone/absolute-lifetime decisions with lead.
3. Châu Anh: review owner fixes, record full client/browser acceptance and limitations for refresh, callback failures, cookies, bfcache and other engines under Issue #36.
4. Phương: review these four documents, map final owner evidence to exact assertions/SHA, retain gaps; obtain lead risk decisions and final baseline before M4 acceptance. Local Gitleaks NOT RUN must remain explicit unless a later scan executes.

Historical pre-commit stage 1 deliverable record (unchanged): Final deliverable checks PASS: 20 threat rows, SC-01..SC-50 in six specified groups, 38 unchanged inherited rows plus M4-39..46, valid local links, no outside-scope tracked modifications, sanitized evidence, git diff --check and worktree/HEAD verification. Explicit no-index checks also cover the four new documents. Documents remain untracked for review; git diff --stat alone is empty because new files are not included. Including untracked files, the document delta is 4 files / 368 added lines / 0 deleted lines. No commit/push/merge/remote changes were made.
