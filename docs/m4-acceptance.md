# M4 Security Acceptance — candidate for team review

Source/test SHA: **f5ca06d3f64cf160bdb0299d1ac927a4aa2dcb85**. Branch feat/m4-security-acceptance, PR40. Main57c4da3 plus cherry-picked LOG-01. A later documentation-only commit records this evidence; source trees must match the tested SHA. Refs #26, Refs #37.

**Deliverable: READY FOR REVIEW. Final M4 acceptance: BLOCKED pending the explicit decisions/checks below.** Neither Issue is declared DONE; no new risk acceptance is inferred.

## Evidence and coverage

[Evidence ledger](m4-security-evidence.md#final-integrated-candidate-evidence-final) · [46 groups](m4-security-test-matrix.md) · [50 checklist items](security-checklist.md) · [20 STRIDE threats](threat-model.md). Public sanitized results are embedded in this repository; private local logs are not the sole evidence. New documents/commits have not been pushed in this task, so GitHub reviewers receive them only after an authorized push.

| Set | PASS | FAIL | PARTIAL | SKIP | NOT RUN |
| --- | --- | --- | --- | --- | --- |
| Matrix46 | 40 | 0 | 6 | 0 | 0 |
| Checklist50 | 43 | 0 | 7 | 0 | 0 |

Composite PARTIAL rows explicitly include unrun subchecks (current CI/local scanner, other engines, clean README replay, deployed roles). Runner counts are separate: backend266/266 per timezone, frontend188/188, supplementary11/11 and direct controls2/2; do not add overlapping safety/fixture counts as independent functional cases. Historical26PASS/12BLOCKED S3, 246/187 stage1, E-FO/E-RA and earlier failures remain labeled at their own SHAs.

## Findings and risk decisions

| ID | Severity / scope | Current disposition | Owner / next step | Acceptance blocker? |
| --- | --- | --- | --- | --- |
| LOG-01 / historical logging F-02 | MEDIUM, confirmed synthetic exception disclosure | RESOLVED on candidate; four fixed diagnostics, RED5FAIL/1PASS → six GREEN cases twice | Phương; peer review diff and candidate CI | No remaining runtime failure in exercised paths; review/CI pending |
| Historical provisional MFA F-01 | Previously provisional HIGH, no bypass demonstrated | RESOLVED for missing single-process claim: processingMfaUids/finally,303/409/no503 regression PASS | Nam/Châu Anh confirm scope | No current failure; distributed guarantees not claimed |
| PR43 timestamp consistency | Integration correctness | Current UTC/non-UTC tests PASS; per-connection UTC retained | Quang/DBA review old-data provenance before rollout | No for fresh test/demo evidence; old-data rollout requires separate decision |
| REFRESH-F02 (PR43) | MEDIUM assurance/reliability, historical400 instead of200; root cause unconfirmed | OPEN; original lifecycle and controlled-precondition tests pass, neither proves root cause or all overlaps | Quang + lead classify/resolve or explicitly dispose before final acceptance | YES pending disposition; no new risk accepted here |
| DIRECT-AT-DOC | LOW contract consistency | Healthy/failing writer controls PASS; RT400 current behavior; oldRT200 probe preserved as unsupported expectation; comments contradict Storage wording | Quang confirms proposed text in evidence; no token policy change | Reviewer confirmation gate; not an observed runtime security defect |
| Historical README F-03 | MEDIUM reproducibility assurance | Missing opt-in text fixed; independent fresh literal README replay NOT RUN | Quang + independent reviewer | Open evidence gate for M4 handover; harness success is not literal replay |
| Historical generated F-04 / DOC-01 | LOW reproducibility | Current normalized generation clean; original semantic drift/build-only-after-restore evidence retained | Quang reviews history and new hashes | No new content drift observed |
| CI / scanner | Verification gap | Main CI PASS; exact candidate/doc CI and local Gitleaks NOT RUN | Lead authorizes push; review required checks and source/history scans | YES for merge/final sign-off; no bypass |
| RA-01 | LOW policy ambiguity | RESOLVED: DBA manual DELETE at age>=30days (<=cutoff), noUPDATE/no scheduler; six old simulations align | Lead/authorized DBA owns procedure | No new test PASS claimed |
| RA-02 | MEDIUM enforcement assurance | DEMO RISK ACCEPTED by prior lead decision; DB enforcement NOT VERIFIED, technicalPARTIAL | Lead/DBA enforce separate roles before production | Accepted limitation for demo only; not a new acceptance or production approval |

Mock MFA is not a real independent factor; development signing keys and production guard, best-effort audit loss/duplicates, manual retention, script-readable sessionStorage/XSS exposure, no absolute RT lifetime, unbounded tombstone retention, process-local counters/claims, Chrome-only coverage, old timestamp provenance and untested native/unhandled/OS-service logging remain explicit. These do not silently become new M3 requirements or new accepted risks. The lead must classify any unaccepted residual that affects final demo sign-off. No durable queue/exactly-once, new RBAC, retention scheduler, production MFA or multi-browser requirement is invented for M3.

## Issue26 acceptance criteria

| AC | Evidence / assertions | Status | Remaining condition |
| --- | --- | --- | --- |
| AC01 Protected API | S3-12..24,34/35; live token/grant/account,audience/scope,401/403 and actual revoke→AT401 | PASS (tested scope) | Current CI/reviewer confirmation |
| AC02 audit/secrets | Seven real normal producers and seven writer failures; direct-AT producer healthy/failing; DB validation/redaction; bounded process/lifecycle diagnostics | PASS (MVP tested scope) | Not a global outage/crash/native-output guarantee; retain demo policy |
| AC03 integration | Real Provider/PostgreSQL HTTP, two actual Chrome executions at source SHA; RT expiry response fields; full backend-process restart with same DB/keys | PASS (documented scope) | Cookie jar restart is not Chrome restart; no production persistence guarantee |
| AC04 CI/isolation/cleanup | New native ownership proof,safety,migrations/schema,fixtures,headers,cleanup; main CI5jobs PASS | PARTIAL | CI on candidate not yet run; REFRESH-F02 disposition before closure |

Proposal: KEEP OPEN pending reviewer/lead decision and candidate CI; do not close because code merged or local tests pass.

## Issue37 acceptance criteria

| AC | Requirement | Status | Evidence / pending decision |
| --- | --- | --- | --- |
| 1 | Required security cases pass | PARTIAL | New executions PASS; REFRESH-F02 root-cause disposition open |
| 2 | CI,secret scan,dependency gate | PARTIAL | Both audits0; main CI/secretsPASS; exact candidate CI/scanner pending |
| 3 | Threat model/assets/boundaries/mitigations | PASS (document prepared) | 20 STRIDE rows, source/test links; reviewer approval pending |
| 4 | Checklist reconciled with actual system | PASS (inventory complete) | 50items with current/historical columns and seven explicit PARTIAL items |
| 5 | Residual risks classified/disposed | PARTIAL | RA decisions retained; unaccepted decisions explicitly pending |
| 6 | SHA-bound status/evidence | PASS | Tested sourceSHA, commands/method/controls, old history preserved; no fabricated CI |
| 7 | Final acceptance/handover | PARTIAL | This checklist prepared; final team review/sign-off outstanding |

Proposal: KEEP OPEN. No final M4 or production acceptance in this report.

## Handover checklist

- [x] LOG-01 three-file source/test commit integrated locally; no unrelated production edits.
- [x] Full backend UTC/Bangkok, six lifecycle regressions, frontend/typecheck/build/audits and real Chrome rerun at tested SHA.
- [x] Audit seven-producer fail-open, RT expiry no-token response, backend process restart and direct-AT controls reconciled/rerun as needed.
- [x] Generated content/guards/migrations/schema/fixtures/headers/cleanup verified; demo restored with original build/config/data.
- [x] 20 threats,46groups,50items reconciled without rewriting history; sanitized evidence embedded for reviewers.
- [ ] Quang: REFRESH-F02 root-cause/disposition and direct-AT wording; old-data rollout/key/tombstone/absolute-lifetime limits.
- [ ] Nam/Châu Anh: confirm MFA/lifecycle scope; frontend/browser residuals; no multi-engine claim.
- [ ] Independent reviewer: literal README reproduction or explicit lead decision about this evidence gap.
- [ ] Lead: authorize publication, review current CI/history/source scans and approve any outstanding risk dispositions; no protection bypass.
- [ ] After review/CI, decide PR40 merge and Issue26/37 closure separately.

## Draft PR40 description (not posted)

### M4 security acceptance — integrated candidate

Refs #37; Refs #26. Tích hợp main57c4da3 và LOG-01; bổ sung bốn diagnostic cố định cùng sáu subprocess regressions, giữ nguyên lifecycle/cleanup/exit codes. Hoàn thiện threat model20, matrix46, checklist50 và hồ sơ nghiệm thu.

Source kiểm thử: f5ca06d3f64cf160bdb0299d1ac927a4aa2dcb85. Backend266/266 trên UTC và Asia/Bangkok; frontend188/188, typecheck/build và hai dependency audits PASS; Chrome thật PASS hai lượt; safety7, fixtures14x2, headers2 và cleanup PASS. Audit fail-open11ca (bảy producers,controls,expiry,restart) và direct-AT2controls PASS, phân biệt fault injection với DB outage.

LOG-01 resolved trên candidate; timestamp regression PASS; generated normalized content clean, lịch sử DOC-01/E-FO/E-RA giữ nguyên. REFRESH-F02 vẫn OPEN, direct-AT wording chờ Quang, M4-46 PARTIAL với RA-01RESOLVED/RA-02DEMO RISK ACCEPTED. Matrix40PASS/6PARTIAL; checklist43PASS/7PARTIAL. Exact candidate CI chưa chạy, không tuyên bố M4 đã nghiệm thu.

Reviewer đọc evidence/commands/assertions ngay trong docs/m4-security-evidence.md và docs/m4-acceptance.md sau push được duyệt; không cần dựa duy nhất vào đường dẫn máy local. PR vẫn Draft; chưa yêu cầu merge hoặc đóng Issue.

## Draft Issue updates (not posted)

**Issue26:** Đã chuẩn bị PR40 tích hợp LOG-01 và hồ sơ đối chiếu AC01–04 tại source f5ca06d. Protected API, bảy event audit/fail-open, Provider/PostgreSQL/Chrome và cleanup có evidence mới PASS; direct-AT healthy/failing cùng hành vi revoke200/AT401/RT400. AC04 còn chờ CI trên candidate; refreshF02 và wording direct-AT chờ owner/lead. Đề xuất giữ OPEN đến khi review/CI/decision hoàn tất; không tự đóng.

**Issue37:** Hồ sơ20threats/46groups/50items và checklist bàn giao đã hoàn thiện để review. LOG-01 regressions PASS trên hai timezone, frontend/Chrome/audit PASS; matrix40PASS/6PARTIAL, checklist43PASS/7PARTIAL. Final acceptance BLOCKED bởi các gate đã nêu: REFRESH-F02 disposition, candidate CI/scans và handover review/evidence. RA quyết định cũ giữ nguyên; không có risk acceptance mới. Đề xuất KEEP OPEN, trưởng nhóm quyết định bước publish/review tiếp theo.
