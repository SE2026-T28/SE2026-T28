# M4 Security Acceptance — candidate for team review

> **REFRESH-F02 test-assumption correction — 2026-12-15:** [scope and local verification](m4-security-evidence.md#e-f02-testfix). Fresh-snapshot and consumed-replay cases are separated under the existing contract; REFRESH-F02 remains **OPEN** for Quang/lead confirmation and the untraced historical failure. Baseline7a3b5ff [CI49555372644](https://github.com/SE2026-T28/SE2026-T28/actions/runs/49555372644) is **SUCCESS5/5**, backend268/268 per timezone; that is historical CI, not CI of this local test revision. New revision CI **NOT RUN**; no new residual-risk acceptance or M4/README sign-off.

> **Historical E-GL approved follow-up — 2026-12-15:** [approved exception and verification](m4-security-evidence.md#e-gl-approved). Exactly one historical public-SHA fingerprint is approved and applied. Local v8.30.1 full-ref history/source scans PASS; independent synthetic controls remain detected. New revision CI is NOT RUN. Earlier FAIL/PASS/NOT RUN statements below retain their named historical snapshot. Current matrix **41 PASS / 5 PARTIAL**, checklist **44 PASS / 6 PARTIAL**. REFRESH-F02 remains OPEN; no final M4 or README-replay acceptance.

> **Review synchronization — 2026-12-15:** local source/test SHA `f5ca06d3f64cf160bdb0299d1ac927a4aa2dcb85`; published CI-verified candidate `6c5e24a7b58f9cf171a60fc7550b546c498335fb`, [run 49335797085](https://github.com/SE2026-T28/SE2026-T28/actions/runs/49335797085) **SUCCESS 5/5**, candidate CI secret scanning **PASS**. Local Gitleaks **NOT RUN**. PR #40 is **OPEN / Ready for review**, not Draft. Historical preparation record (2026-12-15, correction c7a4ecf): the comment/docs correction was local and had no CI run at that time. This is not a live publication or CI-status statement; every subsequent run must be attributed to its own SHA.

Local source/test SHA: **f5ca06d3f64cf160bdb0299d1ac927a4aa2dcb85**. Published candidate verified by CI: **6c5e24a7b58f9cf171a60fc7550b546c498335fb**. Branch feat/m4-security-acceptance, PR #40, main57c4da3 plus LOG-01. At6c5e24a the application trees match f5ca06d; this subsequent local review revision changes comments/docs only, with executable-token equivalence checked locally. At preparation of c7a4ecf no CI was available for that correction; this is a time-bound record, not a live CI-status statement. Refs #26, Refs #37.

**Deliverable: READY FOR PUSH after approved local exception/scanner verification; new revision CI NOT RUN. Final M4 acceptance: BLOCKED pending the explicit decisions/checks below.** Neither Issue is declared DONE; no new risk acceptance is inferred.

## Evidence and coverage

[Evidence ledger](m4-security-evidence.md#final-integrated-candidate-evidence-final) · [46 groups](m4-security-test-matrix.md) · [50 checklist items](security-checklist.md) · [20 STRIDE threats](threat-model.md). Public sanitized results are embedded in this repository; private local logs are not the sole evidence. Candidate6c5e24a and its evidence are already published on PR #40, which is OPEN / Ready for review. Historical preparation record: the subsequent comment/docs correction and replacement body were local drafts before publication approval. Their later publication and CI status are tracked by the PR and SHA-specific run, not by this snapshot.

| Set | PASS | FAIL | PARTIAL | SKIP | NOT RUN |
| --- | --- | --- | --- | --- | --- |
| Matrix46 | 41 | 0 | 5 | 0 | 0 |
| Checklist50 | 44 | 0 | 6 | 0 | 0 |

Composite PARTIAL rows include the remaining unverified subchecks/decisions (other engines, clean README replay, deployed roles and REFRESH-F02). Earlier candidate CI scanning PASS and local NOT RUN are historical. CI49546245558 history FAIL remains historical. Approved local full-ref history/current-source scans now PASS with independent sensitivity controls; new revision CI NOT RUN. E-SL backend268/268 per timezone and targeted3/3 remain valid local evidence. Runner counts are separate: backend266/266 per timezone, frontend188/188, supplementary11/11 and direct controls2/2; do not add overlapping safety/fixture counts as independent functional cases. Historical26PASS/12BLOCKED S3, 246/187 stage1, E-FO/E-RA and earlier failures remain labeled at their own SHAs.

## Findings and risk decisions

| ID | Severity / scope | Current disposition | Owner / next step | Acceptance blocker? |
| --- | --- | --- | --- | --- |
| LOG-01 / historical logging F-02 | MEDIUM, confirmed synthetic exception disclosure | RESOLVED on candidate; four fixed diagnostics, RED5FAIL/1PASS → six GREEN cases twice | Phương; code reviewed by Châu Anh/Quang; candidate CI PASS | No remaining runtime failure in exercised paths; final re-review/sign-off pending |
| Historical provisional MFA F-01 | Previously provisional HIGH, no bypass demonstrated | RESOLVED for missing single-process claim: processingMfaUids/finally,303/409/no503 regression PASS | Nam/Châu Anh confirm scope | No current failure; distributed guarantees not claimed |
| PR43 timestamp consistency | Integration correctness | Current UTC/non-UTC tests PASS; per-connection UTC retained | Quang/DBA review old-data provenance before rollout | No for fresh test/demo evidence; old-data rollout requires separate decision |
| REFRESH-F02 (PR43) | MEDIUM historical assurance/reliability | OPEN; overbroad test assumption corrected using asserted fresh snapshots; separate consumed-replay regression preserves chain invalidation. Exact historical ordering remains unconfirmed; no production/policy fix | Quang + lead confirm test correction and finding disposition | YES pending owner/lead confirmation; not automatically RESOLVED |
| DIRECT-AT-DOC | LOW contract consistency | RESOLVED: [Quang confirmed runtime/wording](https://github.com/SE2026-T28/SE2026-T28/pull/40#pullrequestreview-6343295301); app.ts comment and integration doc corrected; historicalRT200 probe FAIL retained | Owner confirmation complete; no policy/configuration/adapter change | No remaining wording gate; not a runtime defect or risk acceptance |
| Historical README F-03 | MEDIUM reproducibility assurance | Missing opt-in text fixed; independent fresh literal README replay NOT RUN | Quang + independent reviewer | Open evidence gate for M4 handover; harness success is not literal replay |
| Historical generated F-04 / DOC-01 | LOW reproducibility | Current normalized generation clean; original semantic drift/build-only-after-restore evidence retained | Quang reviews history and new hashes | No new content drift observed |
| CI / scanner | Approved exact fingerprint; baseline and new local scopes separate | Baseline7a3b5ff CI49555372644 SUCCESS5/5 including history/source. New test revision local scans recorded in E-F02-testfix | New SHA-specific CI after authorized publication; no CI claimed for local revision | Baseline scanner blocker resolved; new revision CI required |
| RA-01 | LOW policy ambiguity | RESOLVED: DBA manual DELETE at age>=30days (<=cutoff), noUPDATE/no scheduler; six old simulations align | Lead/authorized DBA owns procedure | No new test PASS claimed |
| RA-02 | MEDIUM enforcement assurance | DEMO RISK ACCEPTED by prior lead decision; DB enforcement NOT VERIFIED, technicalPARTIAL | Lead/DBA enforce separate roles before production | Accepted limitation for demo only; not a new acceptance or production approval |

Mock MFA is not a real independent factor; development signing keys and production guard, best-effort audit loss/duplicates, manual retention, script-readable sessionStorage/XSS exposure, no absolute RT lifetime, unbounded tombstone retention, process-local counters/claims, Chrome-only coverage, old timestamp provenance and untested native/unhandled/OS-service logging remain explicit. These do not silently become new M3 requirements or new accepted risks. The lead must classify any unaccepted residual that affects final demo sign-off. No durable queue/exactly-once, new RBAC, retention scheduler, production MFA or multi-browser requirement is invented for M3.

## Issue26 acceptance criteria

| AC | Evidence / assertions | Status | Remaining condition |
| --- | --- | --- | --- |
| AC01 Protected API | S3-12..24,34/35; live token/grant/account,audience/scope,401/403 and actual revoke→AT401 | PASS (tested scope) | Candidate CI PASS; reviewer/lead closure decision remains |
| AC02 audit/secrets | Seven real normal producers and seven writer failures; direct-AT producer healthy/failing; DB validation/redaction; bounded process/lifecycle diagnostics | PASS (MVP tested scope) | Not a global outage/crash/native-output guarantee; retain demo policy |
| AC03 integration | Real Provider/PostgreSQL HTTP, two actual Chrome executions at source SHA; RT expiry response fields; full backend-process restart with same DB/keys | PASS (documented scope) | Cookie jar restart is not Chrome restart; no production persistence guarantee |
| AC04 CI/isolation/cleanup | Baseline7a3b5ff CI49555372644 SUCCESS5/5/backend268/268 and cleanup historical PASS; new test/scanner results scoped in E-F02-testfix | PARTIAL (new revision CI NOT RUN) | Obtain SHA-specific CI after authorized push; historical CI49546245558 remains FAIL; REFRESH-F02 OPEN |

Proposal: KEEP OPEN pending reviewer/lead decision on remaining findings; candidate6c5e24a CI already PASS; do not close because code merged or local tests pass.

## Issue37 acceptance criteria

| AC | Requirement | Status | Evidence / pending decision |
| --- | --- | --- | --- |
| 1 | Required security cases pass | PARTIAL | New executions PASS; REFRESH-F02 root-cause disposition open |
| 2 | CI,secret scan,dependency gate | PARTIAL (new revision CI NOT RUN) | E-GL-approved local all-ref/source and integrity controls PASS; CI49546245558 historical FAIL; new commit CI required |
| 3 | Threat model/assets/boundaries/mitigations | PASS (document prepared) | 20 STRIDE rows, source/test links; reviewer approval pending |
| 4 | Checklist reconciled with actual system | PASS (inventory complete) | 50items with current/historical columns and six explicit PARTIAL items |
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
- [x] Quang confirmed direct-AT runtime/wording in review6343295301; this local revision corrects the comment/doc explanation only.
- [ ] Quang: REFRESH-F02 root-cause/disposition; old-data rollout/key/tombstone/absolute-lifetime limits.
- [ ] Nam/Châu Anh: confirm MFA/lifecycle scope; frontend/browser residuals; no multi-engine claim.
- [ ] Independent reviewer: literal README reproduction or explicit lead decision about this evidence gap.
- [x] Candidate6c5e24a published; CI49335797085 SUCCESS5/5 and candidate history/source secret scans verified. PR is Ready for review.
- [ ] Lead: decide outstanding risk dispositions and final sign-off; publication approval does not resolve these decisions or bypass protection.
- [ ] After re-review, checks for the later revision and remaining decisions, decide PR40 merge and Issue26/37 closure separately.

## PR description prepared during review — historical drafting record

Historical drafting record: this replacement was prepared for publication approval during the review correction. Its source/test SHA, candidate CI and Ready-for-review statements are scoped to the named evidence; its drafting status must not be read as the live PR publication state.

### M4 security acceptance — review corrections

Refs #37; Refs #26. PR #40 hiện **OPEN / Ready for review**, không phải Draft.

Source/test local: `f5ca06d3f64cf160bdb0299d1ac927a4aa2dcb85`. Candidate đã được CI kiểm chứng: `6c5e24a7b58f9cf171a60fc7550b546c498335fb`, [run49335797085](https://github.com/SE2026-T28/SE2026-T28/actions/runs/49335797085) **SUCCESS5/5** (applications, secrets, frontend, backendUTC, backendAsia/Bangkok). Candidate CI secret scanning **PASS**; backend266/266 mỗi timezone. **Local Gitleaks NOT RUN**, không gộp với CI. Frontend188/188, local Chrome hai lượt và các evidence FINAL-B/F/C/S/D giữ nguyên SHA/phạm vi, không coi là lượt chạy mới.

Đã xử lý review Nam/Châu Anh/Quang: đồng bộ CI/trạng thái PR/hồ sơ, rà từng hàng final; matrix **41 PASS / 5 PARTIAL**, checklist **44 PASS / 6 PARTIAL**. Chỉ M4-43 và SC-44 chuyển PARTIAL→PASS nhờ evidence candidate CI đã xác minh; không nâng các mục còn thiếu subcheck bắt buộc.

**DIRECT-AT-DOC RESOLVED:** [Quang xác nhận](https://github.com/SE2026-T28/SE2026-T28/pull/40#pullrequestreview-6343295301) revoke live AT trả200, AT401 và same-grant RT invalid_grant do adapter fence/xóa artifacts gồm Grant. Đã sửa comment app.ts và giải thích docs/m3-integration-quang.md; không đổi Provider configuration, adapter hoặc token policy. FAIL lịch sử của probe kỳ vọng RT200 được giữ và giải thích.

LOG-01 RESOLVED trong phạm vi đã test; REFRESH-F02 vẫn OPEN, chưa xác định nguyên nhân lịch sử. RA-01 RESOLVED, RA-02 DEMO RISK ACCEPTED theo quyết định cũ; M4-46 vẫn PARTIAL. README replay độc lập và các quyết định còn lại chưa được tự xác nhận; không có risk acceptance mới, chưa tuyên bố nghiệm thu M4 hoặc hoàn thành Issue26/37.

Bản sửa review sau6c5e24a chỉ đổi comment/tài liệu; build/typecheck và equivalence đã được kiểm tra local. Mỗi revision được đối chiếu với run theo đúng SHA; run49335797085 chỉ xác nhận candidate6c5e24a. Hồ sơ và bảng nghiệm thu nằm trong docs/m4-acceptance.md, docs/m4-security-evidence.md cùng matrix/checklist/threat model.

## Issue update drafts — historical preparation record, not an instruction to post

**Issue26:** AC01–04 PASS trong phạm vi candidate6c5e24a đã có CI5/5; local source/testf5ca06d. DIRECT-AT-DOC được Quang xác nhận và wording đã sửa local, không đổi policy; REFRESH-F02 vẫn OPEN và quyết định đóng Issue vẫn chờ reviewer/lead. Tại lúc lập bản sửa review, revision comment/docs còn ở local và chưa có CI; đây là ghi nhận lịch sử, không phải trạng thái xuất bản hiện tại. Đề xuất KEEP OPEN; không tự đóng.

**Issue37:** Candidate CI49335797085 và secrets PASS, Local Gitleaks NOT RUN riêng. Matrix41PASS/5PARTIAL, checklist44PASS/6PARTIAL; thay đổi đếm chỉ M4-43/SC-44. LOG-01/RA-01 giữ RESOLVED, RA-02 giữ DEMO RISK ACCEPTED, REFRESH-F02 OPEN; README độc lập và các quyết định còn lại chưa được thay trưởng nhóm xác nhận. Đề xuất KEEP OPEN; chưa nghiệm thu M4.

## Historical review baseline and count reconciliation

At the published6c5e24a documentation snapshot, Quang directly confirmed **46=40PASS+6PARTIAL** and **50=43PASS+7PARTIAL**. Those counts are valid for that recorded assessment, which had not yet incorporated completed candidate CI. This correction reconciles every unique ID against its **Final candidate status** column, not PASS mentions in history/prose. M4-43 and SC-44 now meet their existing tracked-env/history/source-scan criteria through CI. Local scanner execution is still NOT RUN and is not falsely described as completed. All other final row statuses stay unchanged. Remaining PARTIAL groups: S3-22, M4-41, M4-42, M4-45, M4-46; items: SC-14, SC-17, SC-40, SC-41, SC-43, SC-50.

Historical pre-push draft text said “not pushed”, “Draft” and “candidate CI not run”; candidate publication and GitHub Ready status supersede those draft statements. Runtime evidence, original probe FAIL, DOC-01, E-FO/E-RA and the baseline count figures above are retained. DIRECT-AT-DOC confirmation is not acceptance of REFRESH-F02 or another risk.

## Historical pre-approval E-GL readiness reassessment

At pre-approval investigation, matrix40PASS/5PARTIAL/1FAIL and checklist43PASS/6PARTIAL/1FAIL: only M4-43/SC-44 change PASS to FAIL because an enforced history scan fails. This is not a newly accepted security risk or a finding of leaked credentials. TM-18 remains PARTIAL. The older prepared PR/Issue texts above are historical drafts, not instructions to publish or close. No PR body update is authorized in this investigation.

- [x] Lead approved exactly the E-GL historical fingerprint on2026-12-15; implemented without broad rule/path/value exemption.
- [x] After approved implementation, local unchanged-scope history/source scans and synthetic integrity controls PASS.
- [ ] Obtain new SHA-specific CI after authorized publication; no final merge/Issue/risk decision is implied.

## Current approved E-GL handover

READY FOR PUSH, not final acceptance: matrix41PASS/5PARTIAL, checklist44PASS/6PARTIAL. Local scanner evidence and the approval are in [E-GL-approved](m4-security-evidence.md#e-gl-approved). New revision CI NOT RUN; historical CI98d4c20 FAIL retained. REFRESH-F02 and all existing residual risks remain unchanged. No publication/re-review/merge/Issue action is authorized here.

## REFRESH-F02 test correction handover

[E-F02-testfix](m4-security-evidence.md#e-f02-testfix) separates the corrected test assumption from the still-unconfirmed original failure cause. Original winner200, sequential replay400/chain invalidation and logout assertions remain. The separate consumed-snapshot case must invalidate successor/API; no conditional200-or400 acceptance or retry-to-green. Matrix41PASS/5PARTIAL and checklist44PASS/6PARTIAL remain unchanged. New local revision CI NOT RUN; baseline7a3b5ff CI49555372644 SUCCESS is retained as history. REFRESH-F02 remains OPEN pending Quang/lead confirmation, not final acceptance.
