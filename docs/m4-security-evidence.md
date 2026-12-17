# M4 Security Evidence — final main and retained historical ledger

## Integrated baseline after PR46 and PR47

Authoritative update: baseline **bed7fb2fdad584c6d54cf2781216f954864e2fdc**. [PR #46](https://github.com/SE2026-T28/SE2026-T28/pull/46) MERGED at e00820f93953215268171db283176665d6b3a572: Vite **8.3.7**, with its required lockfile updates. [PR #47](https://github.com/SE2026-T28/SE2026-T28/pull/47) MERGED at this baseline: updated React presentation and version documentation. These changes are inherited through merge, not edits by this documentation revision.

| Evidence class | Snapshot / result | Boundary |
| --- | --- | --- |
| Historical PR45 CI | [49960966509](https://github.com/SE2026-T28/SE2026-T28/actions/runs/49960966509), 177d6f40c0604562379bc8fe5e02b5d406358cf9: FAIL, frontend high-audit found 1 critical GHSA-p4f5-76q4-ffq7 (Vite 8.3.0–8.3.6); other 4 jobs PASS | Preserved failure; not caused by documentation patch. Prior d313b18 run 49856931777 SUCCESS is historical, not latest PR45 CI |
| PR46 CI | [50002473902](https://github.com/SE2026-T28/SE2026-T28/actions/runs/50002473902), a02197cbb03c6e45d39a85281ca8248e94a222e7: SUCCESS 5/5 | Dependency fix owned by frontend; no audit bypass |
| PR47 CI | [50037237464](https://github.com/SE2026-T28/SE2026-T28/actions/runs/50037237464), ce9101e154449b16c9bacb972587db6acbe8fa24: SUCCESS 5/5 | UI integration evidence, separate from local Browser E2E |
| Current main CI | [50042394904](https://github.com/SE2026-T28/SE2026-T28/actions/runs/50042394904), bed7fb2fdad584c6d54cf2781216f954864e2fdc: completed SUCCESS 5/5 | applications, secrets history/source/env, frontend tests/build/high-audit, backend UTC/Asia/Bangkok managed harness/high-audit PASS; frontend189/189, audit0; remaining users0 / all managed stages PASS both zones |
| Author-reported local browser/tests | PR46/47 descriptions report native isolated PostgreSQL + Chrome E2E PASS, frontend189/189/typecheck/build PASS | Not independently rerun here; PR47 also reports initial mfa-service cleanup assertion FAIL then rerun PASS, suspected flaky by author. Separately, [author comment on ce9101e](https://github.com/SE2026-T28/SE2026-T28/pull/47#issuecomment-7804113731) reports 9 local backend tests FAIL from child-process spawn timeouts (verifier_spawn_timeout, spawnSync ETIMEDOUT), followed by rerun PASS on the same commit; high machine load is the author’s explanation, not an independently verified root cause. Both historical failures are retained; no new local execution is claimed |
| Pre-publication snapshot (before 7cbdd9a publication) | CI NOT RUN at that preparation time; local application regression and Chrome NOT RUN | Historical snapshot only; superseded by confirmed publication/CI below |
| Confirmed PR45 publication / CI | [PR #45](https://github.com/SE2026-T28/SE2026-T28/pull/45) published; [CI50047030824](https://github.com/SE2026-T28/SE2026-T28/actions/runs/50047030824) SUCCESS 5/5 at 7cbdd9a5315726e300e93794809c2ae401982716 | Immutable evidence for that SHA only. For latest HEAD/checks use [PR45 checks](https://github.com/SE2026-T28/SE2026-T28/pull/45/checks); later documentation revisions do not inherit this CI result |

The previous sections remain a dated ledger for bea92b3/earlier snapshots; references there to “current main”, tree equality or prior PR45 status apply only to their named snapshots and are superseded by this update. In particular, c3d9559 browser evidence does **not** prove the new frontend tree is identical or freshly browser-tested on bed7fb2. Only the new author-reported browser evidence addresses the updated frontend, with the boundary above.

**AC02:** dependency blocker is fixed in integrated main and its CI PASS; PR45 publication is confirmed and CI50047030824 SUCCESS 5/5 at 7cbdd9a is verified. Latest revision CI is tracked through [PR45 checks](https://github.com/SE2026-T28/SE2026-T28/pull/45/checks), not a claim that each future revision already passed. **AC07 PARTIAL:** PR45 is published; merge and final acceptance remain pending, with review/checks required on the latest HEAD. Issue #37 remains OPEN. D-01/D-02 unchanged; MVP/demo only, not production-ready. Matrix **41 PASS / 5 PARTIAL**, checklist **44 PASS / 6 PARTIAL**, **20 threat ID**, REFRESH-F02 OPEN, M4-45/SC-50 PARTIAL. No historical FAIL/SKIP/NOT RUN is promoted or removed.

## Publication and snapshot reading rule

PR45 is published. Confirmed CI evidence: **50047030824 SUCCESS 5/5 at 7cbdd9a5315726e300e93794809c2ae401982716**. Follow [PR #45](https://github.com/SE2026-T28/SE2026-T28/pull/45) and [latest HEAD checks](https://github.com/SE2026-T28/SE2026-T28/pull/45/checks) for live publication/review/CI state. This fixed evidence reference is not a claim about a later commit, and does not require rewriting the ledger after every documentation commit. Local regression/Chrome remain NOT RUN in this documentation task. AC07 remains PARTIAL pending merge/final acceptance.

All following older baseline, publication, handover and CI statements are **dated snapshots** of their named SHA, including headings that retain the word Current for stable anchors. Their pending/unpublished/CI NOT RUN wording is historical, not the present PR45 status. Technical status rows, findings, D-01/D-02 and original evidence remain effective within their stated scope; only superseded publication/CI assertions are historical.



## E-MAIN-49832348561

Baseline tích hợp: **bea92b321751217fd5d8dd2987adb0883a645d54**; cây mã trùng hoàn toàn HEAD PR #44 **bf72b6bbfb39808174cd32135be334088a0220d1**. PR #40 MERGED tại a6d37929d6f42844b1a8b7cacf0e59f68cca12e1; PR #44 MERGED tại baseline này. [CI push main 49832348561](https://github.com/SE2026-T28/SE2026-T28/actions/runs/49832348561) **SUCCESS 5/5**, backend **297/297 mỗi timezone UTC và Asia/Bangkok**, frontend **189/189**. Đây là evidence main đã đọc từ GitHub, không phải lượt regression local mới của bản sửa tài liệu.

### Evidence classes and execution ledger

| ID | Loại / snapshot | Lệnh / expected | Actual đã xác minh | Status và giới hạn |
| --- | --- | --- | --- | --- |
| MAIN-CI | GitHub push main bea92b321751217fd5d8dd2987adb0883a645d54, [49832348561](https://github.com/SE2026-T28/SE2026-T28/actions/runs/49832348561) | .github/workflows/security.yml; npm ci, tests/build, high audit, tracked-env/Gitleaks | applications/secrets/frontend/backend UTC/backend Asia-Bangkok completed SUCCESS | PASS 5/5; không phải CI của tài liệu mới |
| MAIN-B | Same main/run; Linux runner, Node 24.22.0, owned Docker PostgreSQL 17.11 | npm run test:isolated -- --driver=docker --timezone=UTC và --timezone=Asia/Bangkok | 297/297 mỗi timezone; 0 FAIL/SKIP; safety7/7; two parallel fixtures14/14 ×2; headers2/2 và smoke; isolation proof; db:deploy lặp/db:diff no difference | PASS cho các assertions đã thực chạy; không cộng lặp fixture/safety vào297 |
| MAIN-F | Same main/run | client-demo npm ci; npm test; npm run build; npm audit --audit-level=high | 189/189, build/tsc and audit step SUCCESS;0 vulnerabilities | PASS; frontend unit/component không phải Browser E2E |
| MAIN-SCAN | Same main/run | tracked-env, Gitleaks8.30.1 git --all và dir, redacted | Cả ba secrets steps SUCCESS; high-audit steps của backend/frontend SUCCESS, logs0 vulnerabilities | PASS point-in-time; exception fingerprint cũ không mở rộng |
| MAIN-CLEANUP | Same main/run | Owned identity trước migration, exact fixture cleanup và owned shutdown | Logs live timezone/control identity, users=0, session revoked và owned instance stopped ở cả2 backend jobs | PASS; không sử dụng demo/shared DB |
| LOCAL-BF | Local bf72b6b trên Windows/Node24.22.0/PostgreSQL17.11 native | Targeted registration9/9 trước full UTC/Asia-Bangkok một lượt cuối | Targeted9/9, full297/297 mỗi lượt, safety7/7, fixtures14/14 ×2, headers2/2/smoke, schema/cleanup exit0 | PASS từ logs/artifacts sẵn có, không chạy lại ở task tài liệu |
| LOCAL-C3 | Local c3d955950a4a51ff99c21653d66a84448651d2ac, same Windows/native stack; Chrome158.0.8127.108 | M3_BROWSER_E2E=1; M3_CHROME_PATH installed Chrome; M3_CLIENT_PORT=15277; npm.cmd run test:isolated -- --driver=native --timezone=UTC và Asia/Bangkok | 297/297 mỗi lượt và real Chrome E2E PASS;27 history stops/6 Provider mỗi lượt, providerErrors0, cleanup users/audit0; frontend189/189/build/typecheck PASS | PASS của snapshot gốc; inherited vào main qua equality src/client/scripts/helper, không browser mới trên main/CI |
| MANUAL-36 | Phương, assisted business demo57c4da3 + lead website confirmation; [#36](https://github.com/SE2026-T28/SE2026-T28/issues/36#issuecomment-7777521024) | Follow demo nghiệp vụ với mức hỗ trợ đã ghi | MANUAL-DEMO.md/DEMO-RESULT.md có confirmed steps, UX PARTIAL, một số NOT RUN, browser/version thủ công chưa chốt; lead accepts6/6 business scope | Manual lead acceptance; không suy ra độc lập cài đặt mới. M4-45/SC-50 PARTIAL |
| HIST-SUPPLEMENT | FINAL-S/D tại f5ca06d3f64cf160bdb0299d1ac927a4aa2dcb85 | Bounded writer failures/healthy controls, RT expiry redaction, backend process restart, direct-AT healthy/failing writer | supplement.json/direct.json và utc.log/bangkok.log tồn tại, SHA256 khớp ledger cũ; không rerun trên main | Giữ PASS/fault boundaries gốc và FAIL kỳ vọng RT200; không gọi là fresh main fault injection/outage proof |
| DOC-LOCAL | Branch docs/final-m4-acceptance, source main unchanged | ID/status/source/evidence/link/Markdown/diff/env/history/source checks only | Kết quả actual của revision local được bàn giao ngoài repo; không application regression/DB/demo action | Không bịa RED/GREEN; GitHub CI NOT RUN tại thời điểm chuẩn bị local trước publication (historical) |
| DOC-PR45 | PR #45, d313b187e97386f63ec02ad28989ad2e9fa1b4d1 | GitHub Actions Security foundation, [49856931777](https://github.com/SE2026-T28/SE2026-T28/actions/runs/49856931777) | applications/secrets/frontend/backend UTC/backend Asia-Bangkok SUCCESS | PASS 5/5 cho đúng SHA; không Browser E2E mới, không gán cho revision sửa |

Publication: [PR #45](https://github.com/SE2026-T28/SE2026-T28/pull/45) OPEN, [CI PR45 49856931777](https://github.com/SE2026-T28/SE2026-T28/actions/runs/49856931777) **SUCCESS 5/5** tại `d313b187e97386f63ec02ad28989ad2e9fa1b4d1`. Quang REQUEST_CHANGES ngày 2026-12-17 vì trạng thái hồ sơ cũ; bản sửa chỉ đồng bộ tài liệu, chờ re-review và CI theo HEAD mới. Kết quả CI ở SHA đã nêu không tự chuyển sang revision sửa; không có Chrome E2E mới.

Chrome E2E là **evidence local kế thừa tại c3d955950a4a51ff99c21653d66a84448651d2ac**, Windows / Node 24.22.0 / PostgreSQL 17.11 native / Chrome 158.0.8127.108: 27 history stops, gồm 6 Provider mỗi lượt UTC và Asia/Bangkok. Git trees production source, frontend, scripts và test helper trùng main; không gọi đây là Chrome chạy mới trên main hoặc trong CI. Chrome history API chọn entry Provider có sẵn, kết hợp atomic origin/document/data snapshot và JS traversal; review của Châu Anh tại bf72b6b còn nit không chặn về tên log/comment: visitedProviderDuringHistory không chỉ chứng minh riêng vòng JS back/forward. Không suy rộng sang mọi history/engine/console/negative-browser case.

The executed source bytes in main equal PR44 head; main src/client/scripts/helper also equal c3d9559. bf72b6b only adds CORS assertions and risk documents to c3. Reuse does not relabel the prior tests as new executions. The non-blocking review nit about visitedProviderDuringHistory naming means the positive visit includes Chrome history-entry selection, not JS-loop-only proof.

### Manual acceptance and Issue status

[Issue #26](https://github.com/SE2026-T28/SE2026-T28/issues/26#issuecomment-7776741412) **CLOSED, 4/4 trong MVP/demo**; [Issue #36](https://github.com/SE2026-T28/SE2026-T28/issues/36#issuecomment-7777521024) **CLOSED, 6/6 demo nghiệp vụ**. [Issue #25](https://github.com/SE2026-T28/SE2026-T28/issues/25) **CLOSED — Completed, 4/4 M3**, 2026-12-17 02:32 UTC: [Phương xác nhận Protected API](https://github.com/SE2026-T28/SE2026-T28/issues/25#issuecomment-7776722624), [Quang xác nhận Provider](https://github.com/SE2026-T28/SE2026-T28/issues/25#issuecomment-7792787457). Giữ giới hạn Chrome local, LOGOUT-DETAILS chưa tái hiện và REFRESH-F02 OPEN; không suy ra production acceptance. **Issue #37 vẫn OPEN**; [PR #45](https://github.com/SE2026-T28/SE2026-T28/pull/45) đã xuất bản, chờ re-review, merge và nghiệm thu cuối.

Xác nhận trưởng nhóm ở [#36](https://github.com/SE2026-T28/SE2026-T28/issues/36#issuecomment-7777521024) kết hợp demo Phương trực tiếp tại 57c4da325da69fc9890331a57d17441b40a7314c, có Codex chuẩn bị/hướng dẫn, với việc Phương kiểm tra website cải tiến và xác nhận tài liệu đủ cho demo nghiệp vụ. MANUAL-DEMO.md và DEMO-RESULT.md vẫn ghi browser/version thủ công chưa chốt, một số reload/Forward/logout/callback subchecks PARTIAL hoặc NOT RUN và lỗi UX cũ; không xóa/đổi các kết quả này. **Không có bằng chứng một lượt cài đặt hoàn toàn mới, không trợ giúp, chỉ theo README trên main**: M4-45/SC-50 giữ PARTIAL dù AC5 của #36 được lead chấp nhận trong phạm vi nghiệp vụ.

### Historical generated-client and failure boundaries

DOC-01 at historical E-B still records regenerated inlineSchema/metadata drift and post-restore build-only verification; that build PASS does not prove a full regression with restored metadata. Later FINAL/c3/bf artifacts separately establish normalized-identical generated content and bounded restoration; those facts do not rewrite DOC-01. No generation/build is performed by this documentation task. Both GitHub main jobs generate before testing; their PASS is evidence of those actual CI stages, not proof that a generator never changes a file on every environment.

Original REDs, history/CDP/transient-origin probe FAILs, historical main/candidate FAILs (including Gitleaks49546245558 at98d4c20), SKIP/NOT RUN and unsupported direct-AT expected-RT200 probe FAIL remain in the archive below and local artifacts. No new exception or history rewrite is authorized. Audit best-effort/fail-open and real-producer failures remain limited to the documented paths; no exactly-once/native/crash guarantee is inferred from passing tests.

### Current technical limits

Giữ **46 nhóm = 41 PASS / 5 PARTIAL**, **50 mục = 44 PASS / 6 PARTIAL**, **20 threats**. PARTIAL groups: S3-22, M4-41, M4-42, M4-45, M4-46. PARTIAL checklist: SC-14, SC-17, SC-40, SC-41, SC-43, SC-50. Mọi ID/yêu cầu và trạng thái kỹ thuật giữ nguyên; risk acceptance hoặc Issue CLOSED không biến PARTIAL thành PASS.

REFRESH-F02 stays OPEN — TEST ASSUMPTION CORRECTED; HISTORICAL FAILURE CAUSE UNCONFIRMED. RA-01 RESOLVED; RA-02 and registration resource risk DEMO RISK ACCEPTED; risk details/remaining decisions and Issue37 AC01–07 are in [current acceptance](m4-acceptance.md#current-issue37-acceptance-criteria). No automatic promotion from accepted risk or Issue36 closure.

## Lead approval D-01 / D-02 — 2026-12-17

Phương (trưởng nhóm) phê duyệt trong chỉ đạo ngày 2026-12-17: **D-01 / AC01 ACCEPTED trong phạm vi MVP/demo**, dựa trên evidence đã kiểm chứng, không tuyên bố mọi kiểm thử bảo mật PASS hoặc production-ready. **D-02 / AC05 APPROVED dispositions** theo [risk registry và quyết định](m4-acceptance.md#approved-d-01-and-d-02). Đây là quyết định quản trị phạm vi/rủi ro, không phải evidence kiểm thử mới hoặc enforcement đã triển khai. Matrix **41 PASS / 5 PARTIAL**, checklist **44 PASS / 6 PARTIAL**, **20 threat ID** giữ nguyên; M4-45/SC-50 PARTIAL; REFRESH-F02 OPEN. **AC07 đã publication qua PR #45; vẫn chờ re-review, CI trên revision sửa, merge và nghiệm thu cuối**; chưa đóng Issue #37.

<details>
<summary>Historical PR40/PR44 preparation ledger — preserved original snapshots, not current integration gates</summary>

Original document title: M4 Security Baseline Evidence — Stage 1

The complete original body below is retained under its named execution SHA/date. Its pending/open/not-pushed and earlier counts describe those historical snapshots; current status is the authoritative section above. No original FAIL/SKIP/NOT RUN or execution result has been deleted. Existing section anchors remain available.



## Closure handover snapshot — 2026-12-16

At this pre-publication handover, published PR #40 revision: **bed94fc163393c0f49566e31929d9248eaab047d**; [CI49590169925](https://github.com/SE2026-T28/SE2026-T28/actions/runs/49590169925) **SUCCESS 5/5**, backend **269/269 per timezone**, candidate history/source secret scans PASS. PR is OPEN / Ready for review, APPROVED and MERGEABLE/CLEAN at verification. [Quang approved this revision](https://github.com/SE2026-T28/SE2026-T28/pull/40#pullrequestreview-6355791561); Nam/Châu Anh approvals remain valid at 7a3b5ff, not all three at bed94fc. The new document-only update has no GitHub CI result at preparation (**NOT RUN**). Future publication/checks must be identified by their own revision; this dated snapshot is not a live CI-status feed.

Phương approved the [demo decisions](m4-acceptance.md#lead-approved-demo-decisions) in the task instruction on 2026-12-16. REFRESH-F02 stays **OPEN — TEST ASSUMPTION CORRECTED; HISTORICAL FAILURE CAUSE UNCONFIRMED**; owner review and lead confirmation of the test correction are complete, not a root-cause resolution. Matrix **41 PASS / 5 PARTIAL**, checklist **44 PASS / 6 PARTIAL**, and all 20 threats are retained. Approval of demo limits does not promote technical PARTIAL rows.

DEMO-01/02 are implemented at **bfb2ada92a3e5d66238cff35dfa3b2874677cf7c** on the separate local branch feat/final-demo-improvements, based on main 57c4da3. The lead confirms checking that website; its implementation still awaits review/integration. Its local 272/272 backend runs,189 frontend cases and Chrome evidence are **not evidence on main or PR #40**. See [the scoped ledger](m4-security-evidence.md#e-close-approved-demo-boundary). No final M3/M4 acceptance or Issue closure is declared.

The earlier dated notices below are historical preparation records. Their “new revision CI NOT RUN” and pending-owner wording belong to their named earlier snapshots, not a reversal of verified CI/review atbed94fc or the lead decisions above.

> **Historical REFRESH-F02 preparation — 2026-12-15, before publication at bed94fc:** [scope and local verification](m4-security-evidence.md#e-f02-testfix). Fresh-snapshot and consumed-replay cases are separated under the existing contract; REFRESH-F02 remains **OPEN** for Quang/lead confirmation and the untraced historical failure. Baseline7a3b5ff [CI49555372644](https://github.com/SE2026-T28/SE2026-T28/actions/runs/49555372644) is **SUCCESS5/5**, backend268/268 per timezone; that is historical CI, not CI of this local test revision. New revision CI **NOT RUN**; no new residual-risk acceptance or M4/README sign-off.

> **Historical E-GL approved follow-up — 2026-12-15:** [approved exception and verification](m4-security-evidence.md#e-gl-approved). Exactly one historical public-SHA fingerprint is approved and applied. Local v8.30.1 full-ref history/source scans PASS; independent synthetic controls remain detected. New revision CI is NOT RUN. Earlier FAIL/PASS/NOT RUN statements below retain their named historical snapshot. Current matrix **41 PASS / 5 PARTIAL**, checklist **44 PASS / 6 PARTIAL**. REFRESH-F02 remains OPEN; no final M4 or README-replay acceptance.

> **Historical review synchronization — 2026-12-15, candidate6c5e24a:** local source/test SHA `f5ca06d3f64cf160bdb0299d1ac927a4aa2dcb85`; published CI-verified candidate `6c5e24a7b58f9cf171a60fc7550b546c498335fb`, [run 49335797085](https://github.com/SE2026-T28/SE2026-T28/actions/runs/49335797085) **SUCCESS 5/5**, candidate CI secret scanning **PASS**. Local Gitleaks **NOT RUN**. PR #40 is **OPEN / Ready for review**, not Draft. Historical preparation record (2026-12-15, correction c7a4ecf): the comment/docs correction was local and had no CI run at that time. This is not a live publication or CI-status statement; every subsequent run must be attributed to its own SHA.

> **Historical candidate navigation at f5ca06d/6c5e24a:** source kiểm thử `f5ca06d3f64cf160bdb0299d1ac927a4aa2dcb85` (LOG-01 đã tích hợp; main `57c4da3`). Xem [nghiệm thu và quyết định còn chờ](m4-acceptance.md). Phần gốc bên dưới là **lịch sử** tại các SHA được ghi, không phải trạng thái hiện tại của PR/findings. Cột/section **Final candidate** bổ sung và supersede đánh giá hiện hành, không thay kết quả đã chạy. Chưa có phê duyệt nghiệm thu M4.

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

## Final integrated candidate evidence (FINAL)

Historical FINAL execution snapshot (f5ca06d/6c5e24a; later publication/decisions are in E-CLOSE). Local source/test SHA **`f5ca06d3f64cf160bdb0299d1ac927a4aa2dcb85`**; branch feat/m4-security-acceptance. Main57c4da3 already merged; LOG-01 source commit be49688a936d35f97c393bc13c9237b14782ba0d cherry-picked as this SHA. Published candidate **`6c5e24a7b58f9cf171a60fc7550b546c498335fb`** added acceptance documents without changing the tested application trees and subsequently passed candidate CI. At preparation of the review correction, only comments/documents changed and executable-token equivalence/build/typecheck were checked locally; that record is not a new full regression or CI run. The local executions below remain those at f5ca06d, not relabeled E-B/E-C/E-FO/E-RA. Final acceptance is **BLOCKED pending remaining decisions/review**, not by absent CI on the already verified candidate.

### Environment and execution

Windows; Node24.22.0, npm11.19.1, PostgreSQL17.11 native, Prisma CLI/Client/adapter7.10.1, oidc-provider9.12.2, Chrome158.0.8127.108. Dynamic loopback test clusters verify control/live identity and capability before migrations. No shared/dev DB. Docker local and Gitleaks local **NOT RUN** (unavailable; no installation).

| ID | Command / expected | Actual | Status |
| --- | --- | --- | --- |
| FINAL-F install | client-demo npm ci | exit0, locked install | PASS |
| FINAL-F tests | npm test | 188/188,7 files,0 FAIL/0 SKIP | PASS |
| FINAL-F compile | npm run typecheck; npm run build | both exit0; production build succeeds | PASS |
| FINAL-B UTC | identity-server npm run test:isolated -- --driver=native --timezone=UTC | 266/266,0 FAIL/0 SKIP,exit0 | PASS |
| FINAL-B Bangkok | same with --timezone=Asia/Bangkok | 266/266,0 FAIL/0 SKIP,exit0 | PASS |
| FINAL-B LOG-01 | six lifecycle regressions included in each full suite | 6/6 each; fixed diagnostics, expected exit codes and close/drain/disconnect order | PASS |
| FINAL-B safety | harness test:safety | 7/7 each | PASS |
| FINAL-B schema | deploy twice; db:diff | 5 migrations each; second no pending; no difference | PASS |
| FINAL-B fixtures | two concurrent registration/fixture suites | 14/14 x2 per timezone; no FAIL/SKIP | PASS |
| FINAL-B headers | test:headers and real-server smoke | 2/2 + smoke each | PASS |
| FINAL-C | M3_BROWSER_E2E=1; installed Chrome via M3_CHROME_PATH | real Provider/React/API/PostgreSQL scenario PASS twice | PASS |
| FINAL-A | npm audit --audit-level=high in both applications | both0 vulnerabilities,exit0 | PASS |
| FINAL-ENV | node tests/security/check-tracked-env.mjs | only permitted env examples tracked | PASS |
| FINAL-S | bounded adapted harness, actual HTTP writer faults/RT expiry/process restart | 11/11 separate ad-hoc cases PASS | PASS |
| FINAL-D | same managed instance, direct-AT healthy/failing writer | 2/2 separate cases PASS | PASS |
| FINAL-CI | candidate `6c5e24a7b58f9cf171a60fc7550b546c498335fb`; [run49335797085](https://github.com/SE2026-T28/SE2026-T28/actions/runs/49335797085) | SUCCESS5/5; secrets/history/source scans PASS; both backend timezones266/266 | PASS (candidate CI only) |
| FINAL-SCAN | local Gitleaks executable | unavailable | NOT RUN |

Backend npm ci was not rerun in this worktree because ignored node_modules contains the preserved demo database. Installed tree npm ls is valid, and package/lock inputs are identical to the fresh clean install in the LOG-01 worktree; that prior install is historical evidence, not a new command here. Frontend npm ci actually ran now. Source/dependency inputs were not changed to force tests green.

### Browser scope

Actual Chrome sequence: password → mock MFA → consent → verified callback → profile → real AT/RT refresh rotation → revoke/RP logout → exact old ATs401/RTs invalid_grant → reload/history/Back/Forward/burst no protected data → re-login/refresh-failure session clearing and both Provider logout choices. Stored-expiry marker triggers browser refresh, not a real300s wait. Provider consumed-interaction JSON-error pages can appear during history walk; no protected data restored, app usable. No cross-engine or exhaustive console/negative-browser claim.

- utc: M3 browser E2E history: 24 stops (8 Provider, 16 React), bfcache restores of React pages: 13, visited: client/ provider/ provider/interaction/:uid provider/session/end
- bangkok: M3 browser E2E history: 24 stops (8 Provider, 16 React), bfcache restores of React pages: 13, visited: client/ provider/ provider/interaction/:uid provider/session/end

### LOG-01 and timestamp reconciliation

LOG worktree RED: five actual leak assertions FAIL, healthy PASS; tests compiled before changing server and both test hashes stayed unchanged through GREEN. Candidate changes only four diagnostic arguments; original exit codes and cleanup retained. Six official regressions exercise real entrypoint with bounded subprocess/step manifest. IPC invokes installed signal handlers on Windows, not OS/service-manager delivery. Existing process test also exercises wrong password/MFA, Provider503/generic500 and sensitive-value exclusions. LOG-01 **RESOLVED on this candidate**, not on still-unmodified main. PR43 timestamp tests verify multiple pooled connections/reconnect and MFA expiry under both server timezones with Prisma UTC; old persisted timestamps are not backfilled or declared repaired.

### Audit fail-open, expiry and restart evidence

All successful audit fault cases require actual producer invocation, target writer interception, target-row absence, a fixed failure signal, successful or correct-denial HTTP behavior, no injected exception detail in HTTP body/header or Node streams/owned audit rows. Controls before/after require normal persistence. This is writer fault injection, not an actual PostgreSQL-wide outage; no durable queue/retry/exactly-once/crash-recovery claim.

| Case | Status | Intercepted writes | Actual summary |
| --- | --- | --- | --- |
| CONTROL-BEFORE | PASS | 0 | HTTP business controls PASS |
| AUTH-AUDIT-FAILOPEN | PASS | 1 | HTTP business controls PASS |
| OIDC-AUDIT-FAILOPEN | PASS | 1 | HTTP business controls PASS |
| AUDIT-FAILOPEN-login.failure | PASS | 1 | HTTP business controls PASS |
| AUDIT-FAILOPEN-mfa.success | PASS | 1 | HTTP business controls PASS |
| AUDIT-FAILOPEN-mfa.failure | PASS | 1 | HTTP business controls PASS |
| AUDIT-FAILOPEN-token.revoked | PASS | 1 | HTTP business controls PASS |
| AUDIT-FAILOPEN-logout.completed | PASS | 1 | HTTP business controls PASS |
| CONTROL-AFTER | PASS | 0 | HTTP business controls PASS |
| RT-EXPIRY-REDACTION | PASS | n/a | 400 |
| PROCESS-RESTART | PASS | n/a | 200 |

RT-EXPIRY-REDACTION: refresh positive control200, target exact one newly issued RT row, backdate in owned DB only, actual400 invalid_grant, all three token fields absent and Provider lookup undefined. Not a3600s wall-clock wait. PROCESS-RESTART: old process exits0, new PID/same DB/issuer/cookie+adapter keys; old AT200 with exact sub, prompt=none callback code/state, RT refresh200/rotation. HTTP cookie jar, not Chrome process restart; production signing-key continuity not certified. Normal startup/shutdown streams show no fixture-sensitive values.

Seven event coverage: login.success/login.failure/mfa.success/mfa.failure/token.issued/token.revoked/logout.completed all normal producers persist in healthy controls; each has a real HTTP failing-writer case. token.revoked additionally covers direct-AT producer below. Existing unit/EventEmitter tests remain labeled unit evidence and do not substitute for these executions.

### Direct AT controls and owner-confirmed wording

Each control starts with a fresh user/Grant, successful refresh200, newly rotated live AT/RT sharing that Grant and profile200. No replay precedes revocation.

| Writer | Status | Revoke | Exact AT after | Same Grant RT after | Write attempts | Row delta | Fresh profile/refresh |
| --- | --- | --- | --- | --- | --- | --- | --- |
| HEALTHY-WRITER | PASS | 200 | 401 | 400 invalid_grant | 1 | 1 | 200/200 |
| FAILING-WRITER | PASS | 200 | 401 | 400 invalid_grant | 1 | 0 | 200/200 |

Both repeat dead-AT revocation200 with no additional audit attempt/event; old Grant absent; reauthorization creates a distinct Grant; no injected detail in HTTP/streams/DB. Historical probe expectedRT200 FAIL remains unchanged; it was an unsupported expectation, not proof of fail-open failure. Current Storage contract: [line34](m3-token-logout-contract.md), [merged owner explanation](https://github.com/SE2026-T28/SE2026-T28/pull/27#issuecomment-7152322119), adapter fence/delete and pinned dependency support current behavior. The pre-review app.ts comment and m3-integration-quang.md wording contradicted that behavior. [Quang confirmed the proposed wording in review6343295301](https://github.com/SE2026-T28/SE2026-T28/pull/40#pullrequestreview-6343295301); **DIRECT-AT-DOC RESOLVED for owner confirmation and wording**. app.ts comments and the integration explanation are corrected in this revision; no executable configuration, adapter or token policy changed. Owner-confirmed explanation: “Revoking a live AT returns200 and invalidates same-grant token artifacts through the adapter fence, including RT/Grant; a new authorization creates a fresh Grant. Return false from Provider revokeGrantPolicy does not suppress adapter revokeByGrantId. Direct-AT audit is emitted only after confirmed HTTP200 for a live token; repeated/unknown token200 adds no event.”

### Scoped error assertion inventory (S3-36)

| Scope | Executed assertion / evidence |
| --- | --- |
| P1 OAuth | s3-protocol-security: missing/unissued/replayed/expired code and wrong redirect; oidc-flow: both PKCE negatives with same-code controls; exact OAuth errors/no token fields |
| P2 API | protected-profile:401/403 and no reflection; actual injected model dependency error500 with fixed response and no bearer detail |
| P3 recorder | audit.test: invalid input/controlled writer failure; audit-integration: stored row constraints; FINAL-S/D real producers/failed writes/fixed diagnostics/DB exclusion |
| Interaction | secret-logging-child: wrong credentials/MFA, consumed handoff503 and generic500, fixed response/no fixture secret in streams |
| Lifecycle extension | six LOG-01 cases; startup/shutdown/secondary cleanup/HTTP close/drain/healthy, bounded controls and fixed diagnostics |

This supplies the named original P1/P2/P3 scopes and approved extensions; it is not an exhaustive proof about every hypothetical native/unhandled exception. Historical PARTIAL S3-36 is retained, current scoped PASS is justified by this inventory.

### Generated Client, cleanup and reproducibility

Full harness generated Prisma output before its regressions; normalized content including inline metadata is byte-equivalent under Git normalization to committed source at f5ca06d. Raw generated runtime hashes are retained locally; only line-ending/status artifacts restored after comparison. This differs from historical E-B semantic inlineSchema drift and does not rewrite DOC-01. Supplemental harness replaces generation with build and uses committed metadata; it preserves ownership/safety/migrations/schema/cleanup while selecting11 cases and adding2 direct controls, not a full-suite rerun. Ad-hoc scripts remain uncommitted verification artifacts.

Every new owned run ends users0/auditRows0 for its exact IDs, sessions/capabilities invalidated and PostgreSQL stopped; manifests and postmaster.pid absent. Demo build/config/cluster preserved and restored, seven-table fingerprints unchanged across resume; endpoints200. No shared DB, role changes, data backfill or dependency/schema edits. Live demo retains its pre-test build; it is not silently upgraded to LOG-01.

### CI, public evidence and history

Historical main CI49298191152 was SUCCESS at57c4da3; it is not the candidate run. **Candidate CI49335797085** is SUCCESS5/5 at **`6c5e24a7b58f9cf171a60fc7550b546c498335fb`**, verified directly from GitHub on2026-12-15. Secrets steps for tracked environments, Git history and current source are all SUCCESS; backend UTC/Asia-Bangkok each266/266, frontend and both audit gates succeed. PR #40 is **OPEN / Ready for review**, not Draft. Local Gitleaks remains NOT RUN. Historical preparation record: the c7a4ecf comment/docs correction had no CI run when it was drafted locally. Later publication/results require their own SHA/run and are not inferred from run49335797085.

Historical pre-publication snapshot: when this ledger was authored before the push, FINAL-CI was NOT RUN and PR40 was Draft at remote9dd3b33. Those statements describe that earlier snapshot only and are superseded by the verified candidate results above. Local f5ca06d executions, DOC-01, E-FO/E-RA, and the original RT200-expectation FAIL are unchanged.

All sanitized observations/commands/assertions/limits are included in these committed documents, so reviewers can read evidence in the versioned documents without relying on private local paths. Raw private logs, DB files, manifests and credentials are not published. Local frozen-artifact digests bind supplementary records; no claim these private raw logs are already public.

| Evidence | Local artifact basename | SHA256 |
| --- | --- | --- |
| FINAL-B/C UTC | utc.log | `cbb59779b547c792dbfe7a02d6f0d537805107c5388688bffeb82d683dc5b18b` |
| FINAL-B/C Asia/Bangkok | bangkok.log | `25e2ddc95b7e1873b2367b79f50d5f63eb6a3bbad35664bf01e585fe69d4d41b` |
| FINAL-F | frontend-test.log | `63c94c00b9c7e0157feefbb3c3aa26313b194a768d92b0c0cd51e60be6b6cad7` |
| FINAL-S | supplement.json | `9fee208084d5f6a89a499f533e437138e7b9a056629d29c9abd5d1fa05bc53e6` |
| FINAL-D | direct.json | `eff1431fee76906955be06f8e4ba05d792f63bef1ecfeddd49e2388a6cbf5bae` |

Historical PR38/39 OPEN, F-01/F-02/F-03/F-04 states and old execution totals above are an archived record, superseded for current disposition by [acceptance registry](m4-acceptance.md#findings-and-risk-decisions). PR38 merged41cbb4a; PR39 mergedcc61372; PR43 merged57c4da3. E-FO/E-RA/history remain unchanged. RA-01 RESOLVED; RA-02 DEMO RISK ACCEPTED and M4-46 PARTIAL. **REFRESH-F02 stays OPEN**: passing schedules do not establish the historical failure root cause. No new risk acceptance, no Issue closure or final M4 sign-off.

### Review evidence reconciliation — 2026-12-15

| Scope | SHA / evidence | Result |
| --- | --- | --- |
| Local integration tests | `f5ca06d3f64cf160bdb0299d1ac927a4aa2dcb85`; original FINAL-B/F/C/S/D ledgers | Historical local PASS, no full-suite rerun in this review correction |
| Published candidate CI | `6c5e24a7b58f9cf171a60fc7550b546c498335fb`; [49335797085](https://github.com/SE2026-T28/SE2026-T28/actions/runs/49335797085) | SUCCESS5/5: applications, secrets, frontend, backendUTC, backendAsia/Bangkok |
| Candidate secret scanning | Same candidate; tracked-env + history Gitleaks + current-source Gitleaks | PASS in CI |
| Local Gitleaks | No local execution | NOT RUN |
| Review correction preparation (historical) | c7a4ecf; comments/docs only; build/typecheck and executable-token comparison | Local checks at preparation, before publication; later CI must identify its own SHA/run |

DIRECT-AT-DOC owner confirmation resolves the wording issue, not REFRESH-F02 or any residual risk. The old direct-AT probe FAIL remains a historical expectedRT200 mismatch. At the earlier review reconciliation, matrix **41PASS/5PARTIAL** and checklist **44PASS/6PARTIAL** differed from the owner-confirmed40/6 and43/7 baseline solely by recording completed candidate scanning in M4-43 and SC-44; no new runtime test or risk acceptance is fabricated.

### E-SL

ID Token and refreshed-token logging coverage — 2026-12-15.

Review: [Nam 6344558412](https://github.com/SE2026-T28/SE2026-T28/pull/40#pullrequestreview-6344558412). Execution baseline commit: `eb168872d813561e1e90d1791c6bd7d1dac76ff8`.

This was a test-coverage gap; no disclosure was observed. The two test changes below were uncommitted at verification; their later local commit packages those tested bytes. No production/configuration/adapter/policy changes. Historical evidence and CI SHA/run attribution remain unchanged; no CI run is claimed for this local revision.

Environment: Windows, Node24.22.0, npm11.19.1, PostgreSQL17.11 native driver. Each harness creates a fresh app04_test instance, proves control-file/live server identity before migration, uses owned credentials, and revokes the session/stops its owned instance. No existing/demo database is used. Tests use the real HTTP Provider and PostgreSQL; browser E2E is not run in this task.

Spec: the authorization-code response must supply a nonempty ID Token as well as the existing AT/RT/code. Refresh must supply AT and rotated RT; ID Token is optional, but if its property is present it must be a nonempty string and be checked. All collected values cross the existing private fd3 pipe only. Parent assertions inspect stdout and stderr using boolean inclusion checks and field-name-only diagnostics; malformed control JSON and a missing completion marker cannot echo captured values.

| Check | Expected | Actual / result |
| --- | --- | --- |
| RED, baseline child with expanded parent requirements | Fail on omitted token field, without printing token values | Targeted Node24 run: 0/1 PASS, 1 expected FAIL at `missing secret field idToken`; child completed real flow, session revoked and instance stopped |
| Targeted GREEN | Both synthetic controls and real child test execute | 3/3 PASS, 0 FAIL/SKIP; runtime marker confirms code ID Token, refreshed AT, RT rotation and refreshed ID Token present |
| Assertion sensitivity | Detect synthetic token values in each stream, retain clean control | 14 expected assertion rejections (seven token/code fields x two streams), with field-name diagnostics only; clean controls pass. No real token is injected into logs |
| Optional refresh ID Token | Accept absence without inventing a required issuance contract; validate presence | Synthetic absent/present controls pass; missing/empty required fields, missing/empty optional value when marked present, and unmarked optional value are rejected. Real Provider returned refresh ID Token in the verified runs; absence was not observed from a real alternate Provider configuration |
| Full UTC | Existing regressions plus two additional control tests pass | 268/268 PASS, 0 FAIL/SKIP; code/refresh token logging marker executed |
| Full Asia/Bangkok | Same assertions with Prisma UTC sessions on non-UTC server | 268/268 PASS, 0 FAIL/SKIP; code/refresh token logging marker executed |
| Per full harness safety/integration gates | Safety, migrations, schema, fixtures, headers, smoke and cleanup stay enforced | Safety7/7; five migrations deployed then deploy repeated; schema diff empty; parallel fixture/registration14/14 x2; headers2/2 and smoke PASS; users=0, session invalidated, owned PostgreSQL stopped |

Commands from identity-server:

```powershell
# Standalone build/typecheck; also executed by each full harness.
npm.cmd run build
# Full backend with fresh owned databases, sequentially:
npm.cmd run test:isolated -- --driver=native --timezone=UTC
npm.cmd run test:isolated -- --driver=native --timezone=Asia/Bangkok
```

Targeted command: `$env:npm_execpath='C:/Program Files/nodejs/node_modules/npm/bin/npm-cli.js'; node C:/Users/mp/.codex/artifacts/pr40-secret-logging-20261215/targeted-harness.mjs --driver=native --timezone=UTC`.

Targeted runner: external verification copy of run-isolated-tests.mjs, using the same ownership, migration, schema, parallel-fixture and cleanup checks; it selects `node --test dist/test/secret-logging.test.js` instead of the complete backend stage. It is invoked with Node24 and npm_execpath pointing at the installed npm-cli.js. A final targeted rerun includes the safe boolean marker diagnostic; no harness/source file is committed. One exploratory npm-exec invocation selected a different Node version and was interrupted; an initial Node24 attempt was also interrupted. Neither is counted as RED/GREEN evidence. Their owned ports are closed; no fallback to existing databases occurred. The completed RED/GREEN/full runs have successful cleanup evidence.

Tested-file SHA256 (raw working-tree bytes): secret-logging-child.ts `b30116407463e1eeceb6f9c0612ccf69b42c785e87a616222a12e4b791aeeec8`; secret-logging.test.ts `347a30282871610c72e6a44d828aa916e1ceff370806112c8bd561aaf009cdd3`. Local logs/runner/full diff are outside the repository under the dated pr40-secret-logging artifact directory; logs/control payloads and credentials are not published.

Generated Prisma output had no normalized content diff (including inline metadata); after all test runs, only generated line-ending changes were restored from HEAD. This does not replace the historical DOC-01 qualification.

The suite count increases from266 to268 only because of the two synthetic/manifest control tests; historical266/266 results are not rewritten. Existing 30-second child timeout, fd3 channel, all previous secret/path markers and context cleanup are retained. Coverage remains bounded to the exercised success/error paths and exact captured token values, not arbitrary encodings, native/OS output or every hypothetical failure. At E-SL preparation, matrix41PASS/5PARTIAL and checklist44PASS/6PARTIAL were unchanged; the later E-GL gate reassessment is recorded separately. LOG-01 remains scoped RESOLVED; REFRESH-F02 remains OPEN. No new risk acceptance, independent README-replay confirmation, Issue26/37 closure or final M4 acceptance.

### E-GL

Initial pre-approval investigation date: 2026-12-15, Windows; starting revision and PR remote `98d4c2051d9be5b344d03528782a94017d7ab3dc`. This investigation changes documents only; no new CI or final acceptance is claimed.

#### Historical CI failure and exact reproduction

[CI49546245558](https://github.com/SE2026-T28/SE2026-T28/actions/runs/49546245558) on the starting revision is **FAILURE**, four jobs PASS and secrets FAIL. Both Docker backends pass268/268, including the E-SL presence marker and successful ownership/cleanup; frontend/applications PASS. Tracked-env rejection PASS, history scan FAIL, current-source scan SKIPPED. Prior [CI49460186746](https://github.com/SE2026-T28/SE2026-T28/actions/runs/49460186746) at eb16887 is SUCCESS5/5, not evidence for the new revision.

At pre-approval investigation, workflow: fetch-depth0; pinned ghcr.io/gitleaks/gitleaks:v8.30.1; `git /repo --redact --log-opts="--all"`, then `dir /repo --redact`. At that time no repository Gitleaks policy/ignore file or environment configuration override was present. All fetched branches/history are included, not only PR commits. CI checked out merge snapshot `4a2d9d30ffd094abc86bbefde26c0969f0cee10e` (PR revision merged with main57c4da3).

Docker is unavailable locally. Official Windows x64 v8.30.1 binary was downloaded from the upstream release and SHA256 matched its published checksum: `d29144deff3a68aa93ced33dddf84b7fdc26070add4aa0f4513094c8332afc4e`. This is the same scanner version/default rules and flags on Windows, not an execution of the Linux container. A fresh remote clone plus the CI merge ref reproduces125 scanned commits and exactly one identical finding. Local linked-worktree all-ref scanning also identifies the same fingerprint; Git graph object counts are not substituted for scanner patch counts.

| Metadata | Redacted / non-sensitive evidence |
| --- | --- |
| Commit introducing finding | `98d4c2051d9be5b344d03528782a94017d7ab3dc` |
| File / original line | docs/m4-security-evidence.md:392 in that immutable commit |
| RuleID | generic-api-key |
| Fingerprint | `98d4c2051d9be5b344d03528782a94017d7ab3dc:docs/m4-security-evidence.md:generic-api-key:392` |
| Matched context, value withheld | token leakage. Baseline: REDACTED |
| Classification | Confirmed false positive: in-memory equality proves the captured40-hex value is the public baseline Git commit object ID, not a credential |
| Cause | The generic heuristic treats the nearby word and separator as a key declaration and the following public SHA as its high-entropy value |

No credential was used, no rotation is indicated by this particular finding, and no value read from a scanner finding is published. Reports/logs use100% redaction; displayed metadata omits the capture. The baseline ancestry scan is a diagnostic control only, not a reduced replacement for the required --all gate.

#### Local change and results

Minimal wording change separates the baseline identity from the security-description sentence, avoiding the ambiguous key-like wording without dropping evidence or weakening tests. It is applied locally only. Deleting/rewording a later snapshot does not remove the immutable historical finding.

| Check | Actual result |
| --- | --- |
| Original CI merge snapshot history, --all | FAIL, exit1,125 commits, one exact fingerprint |
| Original current-source snapshot | FAIL, exit1, the same rule/file/line |
| Baseline eb16887 reachable ancestry (diagnostic) | PASS, exit0; not the --all acceptance gate |
| New commit range eb16887..98d4c20 (diagnostic) | FAIL, exit1, one identical finding |
| Corrected current-source snapshot | Local PASS, exit0, empty findings report |
| History after local wording change, --all | FAIL, exit1, same immutable fingerprint; blocker NOT resolved |
| Committed environment files | PASS; only .env.example is permitted/tracked |
| Build/typecheck and targeted secret logging | Local PASS: build exit0; targeted3/3, 0FAIL/SKIP; code/refresh token presence marker executes |
| Owned DB verification / cleanup | PostgreSQL17.11 native, fresh app04_test only; ownership, migrations twice/schema diff, safety7, parallel14x2, headers2/smoke PASS, users0; session revoked and owned instance stopped |
| Full backend UTC/Asia-Bangkok this investigation | NOT RUN: no executable/test change; historical CI49546245558 backend268/268 per timezone remains correctly attributed |

Scanner commands use the official local binary with `--redact=100 --report-format=json --report-path <outside-repo> --no-banner`: `git <clean-CI-snapshot> --log-opts="--all"` and `dir <clean-source-snapshot>`. Final source scanning copies all current tracked document revisions to that clean snapshot, excluding ignored local credentials/dependencies/demo databases just as a clean secrets-job checkout does. No tracked source path is omitted. Project gate: `node tests/security/check-tracked-env.mjs`. Build: `npm.cmd run build`. Targeted runner: the E-SL external ownership-preserving harness, invoked with Node24/npm_execpath and `--driver=native --timezone=UTC`; it selects `node --test dist/test/secret-logging.test.js`, not full regression. No harness or test file changes in this investigation. Generated output is normalized-compared before restoring only generation line endings; no metadata semantics change is inferred from a post-restore build alone.

#### Historical proposal — before lead approval

Proposed narrowest option: add only the exact historical fingerprint above to the root .gitleaksignore after lead approval, documenting that this immutable match is a public Git-object ID. The upstream v8.30.1 [fingerprint mechanism](https://github.com/gitleaks/gitleaks/blob/v8.30.1/README.md#gitleaksignore) supports per-finding exceptions. Do not exempt generic-api-key globally, a whole docs path, SHA-shaped values globally or the secret-logging tests; do not shrink --all, disable scans or rewrite pushed history. No ignore file, rule, workflow or history change is made here, and no exception-based PASS is claimed. After approval/implementation, both unchanged-scope scans and SHA-specific CI must be rerun.

Pre-approval final-status counts: matrix40PASS/5PARTIAL/1FAIL and checklist43PASS/6PARTIAL/1FAIL. Only M4-43/SC-44 move from PASS to FAIL because the enforced history gate fails; earlier41/5 and44/6 tallies are retained as historical assessments. TM-18 stays PARTIAL as a broader supply-chain risk assessment, with the failed gate now explicit. Issue26 AC04 and Issue37 CI acceptance are not satisfied. REFRESH-F02 remains OPEN; LOG-01, RA-01/RA-02, E-FO/E-SL, README replay limits and all other residual-risk decisions are unchanged. **Historical verdict before approval: BLOCKED**, pending that policy decision and passing required gates. No commit/push/PR body/comment/re-review action was taken in the initial investigation; the approved follow-up below supersedes readiness only.

### E-GL-approved

Historical local pre-publication verification below was subsequently published and CI-verified at7a3b5ff/bed94fc; its NOT RUN wording is not the current PR40 CI state. The exact approval/fingerprint and test results are preserved.

Lead decision, 2026-12-15: approve only the confirmed public-Git-object-ID false positive from the E-GL investigation. Implemented through the official v8.30.1 fingerprint mechanism in root `.gitleaksignore`, with exactly one active line:

```text
98d4c2051d9be5b344d03528782a94017d7ab3dc:docs/m4-security-evidence.md:generic-api-key:392
```

The exception binds immutable commit, file, RuleID and original line. It does not exempt a path, rule, all public SHA values, future commits, source scans or any other finding. The wording correction from E-GL remains. No global allowlist, scanner flag/scope change, baseline suppression, workflow edit or history rewrite. No production or test logic change. Approval of this known false positive is not acceptance of another residual risk.

Verified upstream v8.30.1 `cmd/root.go` loads `.gitleaksignore` from the source directory as well as the optional ignore-path flag; the unchanged Docker workflow can therefore use the source-root file without a working-directory/workflow edit. Local checks use the checksum-verified Windows v8.30.1 binary described above; Docker is unavailable. All logs/reports use100% redaction. Verification starts at98d4c20 plus the local documents/exception; the handover commit packages that snapshot and is scanned again after commit. No CI result is inferred for the new revision.

| Check | Expected / actual result |
| --- | --- |
| Full-ref history | Same `git <repo> --redact=100 --log-opts="--all"` scope: local PASS, exit0, empty findings after the single approved fingerprint; linked-worktree refs and clean CI-snapshot refs are checked separately |
| Current source | `dir <clean-source>` with every tracked file/document and root exception: local PASS, exit0, empty findings; no ignored credential/runtime/dependency substitution for CI source |
| Committed environment files | PASS: `node tests/security/check-tracked-env.mjs`, only .env.example permitted |
| Integrity: history synthetic control | Independent disposable Git repository, same `generic-api-key` rule, docs path and line392, different immutable commit/fingerprint: expected exit1, exactly one REDACTED finding detected despite the approved ignore file |
| Integrity: source synthetic control | Same harmless deterministic non-credential fixture and approved ignore file: expected exit1, exactly one REDACTED finding; the exception does not mask current/future same-path matches |
| Production/test/workflow scope | Unchanged; no database/demo operation or new regression needed for documents/exception only. Build/targeted3/3 and CI268/268 per timezone remain the correctly attributed earlier E-GL/E-SL evidence, not newly rerun tests |
| New revision CI | NOT RUN: local commit only, no push, PR body/comment or re-review request |

The two control failures are expected evidence of detection sensitivity, not unexplained scanner failures. Synthetic values are generated solely for detection testing and are never printed. The source/history finding metadata is inspected only in redacted form. The original CI FAILURE49546245558 and original pre-exception local failures remain historical; no deletion/rewording-only fix is claimed.

Commands use the official binary, `--redact=100 --report-format=json --report-path <outside-repository> --no-banner`, `git <source> --log-opts="--all"` and `dir <source>`. Scan from outside the source directory verifies the official source-root ignore discovery. No baseline-path, enable-rule filter, reduced commit range or path exclusion is used for acceptance. Supplemental baseline/range diagnostics in E-GL remain diagnostics only. Scanner reports, synthetic-control metadata, full diff and row audit are exported outside the repository in the approved-follow-up artifact directory.

Current matrix41PASS/5PARTIAL and checklist44PASS/6PARTIAL: only M4-43/SC-44 return from intermediate FAIL to PASS for verified local scanning under the approved exact exception. All46/50 rows are recounted; no other status/requirement is changed. TM-18 remains PARTIAL; new revision CI and acceptance gate remain PARTIAL/NOT RUN until authorized publication and successful SHA-specific CI. REFRESH-F02 stays OPEN, independent README replay remains unconfirmed and all existing residual-risk decisions remain unchanged. **READY FOR PUSH** is a local handover recommendation, not permission to push, merge, close Issues or declare final M4 acceptance.

### E-F02-testfix

Historical local preparation below was subsequently published atbed94fc and approved by Quang/lead. Its proposed disposition is now confirmed as OPEN — TEST ASSUMPTION CORRECTED; HISTORICAL FAILURE CAUSE UNCONFIRMED; CI49590169925 SUCCESS5/5 is recorded in E-CLOSE. The old local NOT RUN/results remain historical, not rewritten.

Follow-up date:2026-12-15; execution baseline `7a3b5ff390e7b3a2a7f7e25d035b295fc475d8ca` plus the local test/helper changes packaged by the handover commit. Windows, Node24.22.0/npm11.19.1, PostgreSQL17.11 native, Provider9.12.2, Prisma/adapter7.10.1. No production/configuration/adapter/token-policy change.

#### Before and after, without reducing security assertions

The original lifecycle test used Promise.all and then unconditionally required the winner's successor to refresh200. The earlier investigation proved that simultaneous HTTP dispatch does not guarantee two unconsumed snapshots: an admissible late consumed snapshot invokes the existing replay policy and invalidates the chain. The old historical400 failure remains unchanged; its exact internal ordering is still unconfirmed.

Both existing fresh-race tests now use test-only `raceRefreshSnapshots` in `test/refresh-test-helpers.ts`: two actual original finds must return unconsumed snapshots before either can reach consume. The helper asserts exactly two arrivals, uses bounded gates, waits for both HTTP attempts and restores original find in finally. It does not fake responses, reset tokens, bypass validation, accept arbitrary200/400 or retry. Original pair200/400, invalid_grant loser, winner continuation200, rotation, sequential replay chain invalidation, API and logout assertions remain.

The real HTTP fixture is shared by the controlled test and a new separate consumed-replay regression. The latter begins with live RT/Grant and a profile200 positive control. Both requests must enter before first lookup finishes; request2 performs its original find only after the actual winner200 response and must observe consumed=true. The case requires exact pair200/400, invalid_grant/no AT-RT-IDToken fields/no tested-token reflection, a committed revocation tombstone, zero Grant/associated artifacts, dead successor, continuation400 and protected API401. Snapshot expectations are explicit false,false versus false,true; there is no status-only fallback.

AST audit: all77 legacy lifecycle assertions retained verbatim. The previous controlled test had23 assertions:21 are retained/moved verbatim into caller/shared fixture/helper; the found-value guard and consumed=false guard have equivalent conditions and safe updated messages in the shared helper. Old setup/barrier checks are moved, not deleted. The original two test names remain; one deterministic regression is added. The207-line diagnostic draft and stale generated JS were archived outside the repository; its investigation-only12 natural repetitions and adapter-prototype tracing are not promoted as new acceptance requirements. No committed baseline regression is removed.

#### Actual verification

| Check | Result / scope |
| --- | --- |
| Build/typecheck | PASS, including shared helper and three lifecycle tests |
| Targeted owned PostgreSQL run | 3/3 PASS, 0FAIL/SKIP; fresh winner200 and consumed-replay marker actually executed |
| Full backend UTC, final artifact inventory | 269/269 PASS, 0FAIL/SKIP |
| Full backend Asia/Bangkok | 269/269 PASS, 0FAIL/SKIP |
| Each full harness | Safety7/7, migrations deployed twice/schema diff empty, parallel fixtures14/14x2, headers2/2 and smoke PASS, users0, session revoked/owned PostgreSQL stopped |
| Scanner policy | Unchanged one-fingerprint .gitleaksignore; Gitleaks8.30.1 --all history and full clean-source scans PASS locally; new revision CI NOT RUN |
| Scope/whitespace/links | Only tests/helper and five M4 documents; no production/schema/migration/dependency/workflow changes; checks PASS |

The full suite increases268 to269 only by adding the consumed-replay test. The first UTC attempt is separately preserved as an artifact failure: the runner had enumerated stale compiled investigation JS when it was removed, causing Cannot find module. That run FAILed and cleaned its owned instance; it is not counted as final regression PASS. The stale output was removed before the final UTC/Asia-Bangkok runs; no security assertion or implementation was changed in response.

Commands: `npm.cmd --prefix identity-server run build`; from identity-server `npm.cmd run test:isolated -- --driver=native --timezone=UTC`, then `npm.cmd run test:isolated -- --driver=native --timezone=Asia/Bangkok`. Targeted runner is the external E-SL ownership-preserving harness selecting `node --test dist/test/m3-token-lifecycle.test.js`, with unchanged safety/migration/schema/parallel/header/cleanup stages. No shared/demo database or demo service is used/stopped. Generated Client normalized metadata matches committed content during testing; only generation line endings restored afterwards.

Historical [CI49555372644](https://github.com/SE2026-T28/SE2026-T28/actions/runs/49555372644) at7a3b5ff is verified **SUCCESS5/5**, including history/source secret scans and both Docker backends268/268; this is baseline evidence, not CI for the new269-test local revision. Earlier CI49546245558 FAILURE and E-GL exception approval/history are retained. Frontend/browser are not rerun in this test-only correction.

Proposed finding status for Quang/lead: **OPEN — test assumption corrected; exact historical failure cause remains unconfirmed**. The corrected contract precondition and additional replay regression do not retrospectively supply the old missing trace. Do not mark REFRESH-F02 RESOLVED, accept new residual risks or declare M4/README replay complete. Matrix41PASS/5PARTIAL, checklist44PASS/6PARTIAL and TM-10/SC-14/S3-22 PARTIAL remain unchanged. After owner review and authorized publication, new SHA-specific CI and finding disposition are separate decisions.

## E-CLOSE approved demo boundary

Date2026-12-16. Verification is read-only GitHub/local evidence review plus document/scanner checks, not a new application regression, browser run, migration or demo operation. Main remains57c4da3. Published PR40 at bed94fc includes LOG-01/E-SL/E-GL/E-F02-testfix and has [CI49590169925](https://github.com/SE2026-T28/SE2026-T28/actions/runs/49590169925) SUCCESS 5/5: applications,secrets,frontend,backendUTC,backendAsia/Bangkok; both backend jobs269/269,0FAIL/0SKIP. Secrets tracked-env,full-history and current-source steps SUCCESS. This CI does not apply to the later local documentation commit.

Quang's [approval6355791561](https://github.com/SE2026-T28/SE2026-T28/pull/40#pullrequestreview-6355791561) at bed94fc confirms the corrected fresh/consumed schedules and retained replay/chain assertions. Nam approval6353729586 and Châu Anh approval6352962722 are at 7a3b5ff and remain effective; not all three reviews targetbed94fc. PR is OPEN/Ready,APPROVED,MERGEABLE/CLEAN with zero review threads at verification. Effective ruleset requires PR/one approval/conversation resolution and blocks force pushes/deletion; no bypass is authorized.

### Approved decisions and technical separation

The lead's task instruction approves the [recorded demo decisions](m4-acceptance.md#lead-approved-demo-decisions). REFRESH-F02 regression accepted, OPEN for historical cause; mock MFA/development keys/local HTTP accepted for demo only; Browser/CSP limits retained; best-effort audit policy unchanged; RA-01/RA-02 reaffirmed; absent absolute RT lifetime/tombstone growth retained as operational limits without production deployment. These are governance decisions, not newly executed assertions. No historical FAIL, mandatory requirement, PARTIAL classification, retention/ACL enforcement or unknown historical trace is converted to technical PASS.

### Website implementation outside main and PR40

Separate local branch feat/final-demo-improvements has revision **bfb2ada92a3e5d66238cff35dfa3b2874677cf7c**, tree 63f8aa97af49d281741f9c8c62671112a5d4d652, parent main 57c4da3. The lead explicitly confirms checking the new website; no additional manual step/version/count is invented from that attestation. DEMO-01/02 are implemented but still pending review/integration, not declared delivered on main or PR40. This task does not change that branch.

| Separate-branch evidence | Actual / scope | Attribution |
| --- | --- | --- |
| Registration UI/recovery | Identity Server signup from React; confirmation/pending/error handling; friendly expired interaction; fetch forms avoid credential POST documents | Local implementation, not PR40/main code |
| Environment/commands | Windows,Node24.22.0,npm11.19.1,PG17.11 native,Chrome158.0.8127.108; npm ci/build; isolated native --timezone=UTC and --timezone=Asia/Bangkok with M3_BROWSER_E2E=1 and owned ports | Existing local report/logs reviewed; commands NOT rerun in this docs task |
| Backend/frontend |272/272 per timezone; frontend189/189; targeted11/11;0FAIL/0SKIP in those suites; safety7,parallel14x2,headers2 each timezone | Different test inventory from PR40's269; not a replacement/superset claim |
| Browser/cleanup | Real Provider/API/PostgreSQL; signup,code/PKCE,MFA,consent,profile,refresh/revoke,two logout choices;23 history/direct-route stops per run; scoped audit0/users0 and owned test instances stopped | Automation separate from lead website-check attestation; not an exact unassisted README replay on final main |
| Scanners | Full candidate tracked-source archive PASS with commit-tree binding; branch-policy full-ref scan FAIL on known PR40 public-SHA fingerprint, external approved-fingerprint control PASS; ignored preview .env findings separately redacted | No imported exception/PR40 commit, no new broad allowlist, no CI for that local product branch |
| Historical demo findings | Original main-assisted demo showed INVALID_JSON and cache/resubmit pages without protected-data restoration; INVALID_JSON mapping reproduced on main source; all historical observations retained | Product branch fixes are not retroactive PASS of the old main demo; no claim to erase old browser history |

Sanitized values above are embedded for review; private artifact directories are not the only evidence. Local source references: final-demo-improvements-20261216/REPORT.md,results.json,test-results.csv,baseline-browser-network.json and release browser ledgers; no raw credential/URL query/UID/token is reproduced. Website verification is confirmed by the lead in the current instruction, not invented as a posted GitHub comment or final acceptance record. Review/integration and verification on final main remain required before overall acceptance.

### This documentation-only verification

This update changes only the five M4 documents. Source/tests/schema/migrations/dependencies/workflow/approved fingerprint are unchanged from bed94fc. No full regression, service or database operation is necessary or claimed. Required checks:

- Unique row inventory and identical historical/status columns (46=41/5;50=44/6;20 threats).
- Relative links/anchors, whitespace and scope review.
- Gitleaks version 8.30.1: full-ref history and full clean candidate source under the existing exact fingerprint.
- Tracked-environment-file check.

Final local results and commit/tree binding are exported in the handover REPORT/full.diff/row-audit.csv; no GitHub CI is claimed for this later local update. Historical E-GL FAIL, E-FO/E-RA, DOC-01 and E-SL/E-F02 results remain unchanged.

**Merge boundary:** publishedbed94fc has technical eligibility; this new local closure record still needs lead diff review, authorized publication and SHA-specific CI/rules verification before merge. Product integration/final-main verification and Issue26/37/overall M3/M4 decisions remain separate. No push, PR edit, merge or Issue action is authorized/performed by this update.

</details>
