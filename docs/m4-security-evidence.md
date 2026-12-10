# M4 Security Baseline Evidence — Stage 1

Owner: Phương (mphuong1702), Issue #37. Date: 2026-12-10, Asia/Saigon. **Baseline evidence only; not final M4 acceptance.** [Threat model](threat-model.md) · [50-item checklist](security-checklist.md) · [46-group matrix](m4-security-test-matrix.md).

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

## Original S3 scope versus M4 extensions (DOC-05)

S3-33 originally requires actual login/MFA/issuance/revoke/logout events, no secrets and the agreed write-failure policy. E-B contains selected real HTTP-to-DB event assertions; interaction-audit.test.ts and oidc-audit-hooks.test.ts test injected recorder failures at unit level, including EventEmitter-based Provider hooks rather than real failing HTTP operations. Coverage of failure policy across every actual producer path has not been established, so baseline S3-33 remains **PARTIAL** and its historical status stays **BLOCKED**. Durable queue, exactly-once delivery, crash recovery and end-to-end tracing are additional assurance/operational topics, not retroactive S3-33 PASS criteria under the agreed best-effort/fail-open policy.

S3-36 originally concerns tested protocol/API/audit error outputs and dependency failures. The cited E-B assertions passed for exact OAuth errors, missing token fields, fixed API/audit errors and selected secret-reflection checks. An exhaustive assertion-to-path inventory for the original broad P1/P2/P3 dependency/error requirement is not established here, so baseline S3-36 remains **PARTIAL**; its historical **PASS** is untouched. This conservative mapping does not declare a failure of the executed assertions. Process stdout/stderr and startup/shutdown failure leakage belong to **M4-40/F-02**, not to the original S3 response-output criterion, and are not themselves a reason to downgrade already covered S3 assertions. No missing evidence is promoted to PASS.

## Findings and coverage gaps

| ID | Severity (F-01 provisional) | Evidence | Impact | Owner / proposed minimal next step | State |
| --- | --- | --- | --- | --- | --- |
| F-01 | HIGH (provisional, pending owner/lead assessment) | interactions/routes.ts:219-263 validates MFA form, awaits verify, later consumes at 236; losing request invalidates at 253. Unlike login at 146/161/212 it has no processingUids MFA claim. mfa/service.ts verifies under DB lock then awaits cleanup before returning. PR #38 review identifies the same schedule. | Potential availability/flow-integrity impact: under the proposed interleaving, a losing HTTP POST could invalidate the form before the winning handoff consumes it, potentially yielding consumed challenge plus 503/restart. This HTTP outcome was not observed or independently reproduced in this run. No authentication bypass is demonstrated or claimed. | Nam with Châu Anh review: per-UID MFA claim or equivalent atomic lifecycle; regression with pending winner, duplicate and failure/terminal cases. | OPEN / runtime NOT VERIFIED. Confidence HIGH for the missing guard and observed code ordering, MEDIUM for the hypothesized interleaving/outcome; independent HTTP reproduction NOT RUN. Service concurrency PASS does not confirm or refute the route outcome |
| F-02 | MEDIUM | src/server.ts:38-59 logs error objects/messages on shutdown/startup; no baseline secret-logging child test. PR #38 proposed child is reviewed as success-only, optional refresh evidence and missing timeout. | Process-level non-disclosure on exceptional paths is unproven; unit response/audit redaction cannot establish stdout/stderr safety. No actual secret leak was observed in this run. | Quang/Nam coordinate with Phương: bounded subprocess tests for 503/500/audit/credential failures and shutdown, safe markers only. | NOT VERIFIED; do not import PR #38 result |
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

Stage 1 result: **recorded pre-restore regressions PASS with regenerated-client scope above; final M4 acceptance remains BLOCKED/PARTIAL pending provisional F-01 verification, F-02/F-03 and coverage/operational gaps**. Nothing is automatically accepted on behalf of the lead.

## Team review and next steps

1. Nam: resolve MFA route concurrency and PR #38 review; preserve main's owned-row expiry isolation; replace weak candidate assertions and improve bounded process-logging failure coverage. No code was fixed here.
2. Quang: fix README migration guidance under separate approval, review generated drift, propose RT-expiry/process-restart evidence and key/tombstone/absolute-lifetime decisions with lead.
3. Châu Anh: review owner fixes, record full client/browser acceptance and limitations for refresh, callback failures, cookies, bfcache and other engines under Issue #36.
4. Phương: review these four documents, map final owner evidence to exact assertions/SHA, retain gaps; obtain lead risk decisions and final baseline before M4 acceptance. Local Gitleaks NOT RUN must remain explicit unless a later scan executes.

Final deliverable checks PASS: 20 threat rows, SC-01..SC-50 in six specified groups, 38 unchanged inherited rows plus M4-39..46, valid local links, no outside-scope tracked modifications, sanitized evidence, git diff --check and worktree/HEAD verification. Explicit no-index checks also cover the four new documents. Documents remain untracked for review; git diff --stat alone is empty because new files are not included. Including untracked files, the document delta is 4 files / 368 added lines / 0 deleted lines. No commit/push/merge/remote changes were made.
