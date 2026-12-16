# M4 Security Acceptance — approved demo decisions, pending integration


## Closure handover snapshot — 2026-12-16

At this pre-publication handover, published PR #40 revision: **bed94fc163393c0f49566e31929d9248eaab047d**; [CI49590169925](https://github.com/SE2026-T28/SE2026-T28/actions/runs/49590169925) **SUCCESS 5/5**, backend **269/269 per timezone**, candidate history/source secret scans PASS. PR is OPEN / Ready for review, APPROVED and MERGEABLE/CLEAN at verification. [Quang approved this revision](https://github.com/SE2026-T28/SE2026-T28/pull/40#pullrequestreview-6355791561); Nam/Châu Anh approvals remain valid at 7a3b5ff, not all three at bed94fc. The new document-only update has no GitHub CI result at preparation (**NOT RUN**). Future publication/checks must be identified by their own revision; this dated snapshot is not a live CI-status feed.

Phương approved the [demo decisions](m4-acceptance.md#lead-approved-demo-decisions) in the task instruction on 2026-12-16. REFRESH-F02 stays **OPEN — TEST ASSUMPTION CORRECTED; HISTORICAL FAILURE CAUSE UNCONFIRMED**; owner review and lead confirmation of the test correction are complete, not a root-cause resolution. Matrix **41 PASS / 5 PARTIAL**, checklist **44 PASS / 6 PARTIAL**, and all 20 threats are retained. Approval of demo limits does not promote technical PARTIAL rows.

DEMO-01/02 are implemented at **bfb2ada92a3e5d66238cff35dfa3b2874677cf7c** on the separate local branch feat/final-demo-improvements, based on main 57c4da3. The lead confirms checking that website; its implementation still awaits review/integration. Its local 272/272 backend runs,189 frontend cases and Chrome evidence are **not evidence on main or PR #40**. See [the scoped ledger](m4-security-evidence.md#e-close-approved-demo-boundary). No final M3/M4 acceptance or Issue closure is declared.

The earlier dated notices below are historical preparation records. Their “new revision CI NOT RUN” and pending-owner wording belong to their named earlier snapshots, not a reversal of verified CI/review at bed94fc or the lead decisions above.

## Evidence and coverage

[Evidence ledger](m4-security-evidence.md#e-close-approved-demo-boundary) · [46 groups](m4-security-test-matrix.md) · [50 checklist items](security-checklist.md) · [20 STRIDE threats](threat-model.md).

| Set | PASS | FAIL | PARTIAL | SKIP | NOT RUN |
| --- | --- | --- | --- | --- | --- |
| Matrix46 | 41 | 0 | 5 | 0 | 0 |
| Checklist50 | 44 | 0 | 6 | 0 | 0 |

PARTIAL groups remain S3-22, M4-41, M4-42, M4-45, M4-46; items remain SC-14, SC-17, SC-40, SC-41, SC-43, SC-50. Unverified subchecks, not accepted-risk labels, determine these technical statuses. Counts of tests in different runs must not be summed as independent coverage. Historical26PASS/12BLOCKED S3, stage1 DOC-01, E-FO/E-RA, sourcef5ca06d266/266, E-SL268/268, E-F02-testfix269/269 and every recorded FAIL remain scoped to their original executions. Current published CI is the269-test bed94fc run; the later documentation-only update has no GitHub run yet.

## Findings and risk decisions

| ID | Severity / scope | Current disposition | Owner / next step | Acceptance blocker? |
| --- | --- | --- | --- | --- |
| LOG-01 / historical logging F-02 | MEDIUM, confirmed synthetic exception disclosure | RESOLVED on PR40 candidate in tested scope; fixed diagnostics, RED5FAIL/1PASS → six GREEN cases twice; E-SL coverage retained | Phương implementation reviewed; no reimplementation requested | No unresolved exercised-path defect; this code is not declared merged on main |
| Historical provisional MFA F-01 | Previously provisional HIGH; no bypass demonstrated | RESOLVED for the single-process claim;303/409/no503 and expiry/lock regressions retained | Nam/Châu Anh work already integrated/reviewed | No; distributed guarantees are not claimed |
| PR43 timestamp consistency | Integration correctness | UTC/non-UTC connection tests PASS; original timestamp-data limits retained | Quang/DBA review provenance before any old-data rollout | No for fresh demo; no blanket backfill or production-data repair approved |
| REFRESH-F02 | MEDIUM historical assurance/reliability | OPEN — TEST ASSUMPTION CORRECTED; HISTORICAL FAILURE CAUSE UNCONFIRMED | Quang reviewedbed94fc; lead accepts corrected regression and keeps follow-up OPEN | Not an outstanding owner/lead approval gate for PR40; missing historical trace remains a technical limit |
| DIRECT-AT-DOC | LOW wording consistency | RESOLVED by owner confirmation and comment/docs correction; historical expectedRT200 probe FAIL retained | No policy/configuration/adapter change | No remaining wording gate |
| Historical README F-03 | MEDIUM reproducibility assurance | Missing migration opt-in fixed on main; independent main demo had assisted steps/UX errors, retained as observed | DEMO branch implements UI/recovery/docs; lead confirms checking new website | Product review/integration and final-main verification remain, not a request to redo completed owner work |
| Historical generated F-04 / DOC-01 | LOW reproducibility | Original semantic metadata drift and post-restore-build-only limit retained; later normalized generation evidence separate | No generated change in this documentation update | No new content drift claimed or runtime execution fabricated |
| CI / scanner | Snapshot-specific gate | Publishedbed94fc CI49590169925 SUCCESS 5/5; approved exact fingerprint and local controls retained | Obtain CI on the authorized later documentation HEAD after push | Yes for that later HEAD until checked; no old CI relabeling |
| RA-01 | LOW policy ambiguity | RESOLVED: authorized DBA manual DELETE at age>=30days, occurred_at <= cutoff; no UPDATE/no scheduler | Prior decision reaffirmed; existing six simulations not rerun | No policy ambiguity; simulations are not operational execution proof |
| RA-02 | MEDIUM enforcement assurance | DEMO RISK ACCEPTED by prior lead decision; real-role DB enforcement NOT VERIFIED | Enforce and verify separate roles before production | Demo boundary approved; M4-46/SC-40 remain technically PARTIAL |
| DEMO-01 / DEMO-02 | Product UX / reproducibility | Implemented and lead website-check confirmed on separatebfb2ada branch, not main or PR40 | Review/integrate product branch; verify final main and reconcile evidence | Remaining full-product acceptance condition; not an instruction to merge it into PR40 |

## Lead-approved demo decisions

Authority: Phương's explicit task approval on 2026-12-16, not an inferred GitHub review or an invented test run. These decisions are now recorded; do not ask owners to repeat completed work. Scope is local/demo, never production readiness.

| Decision | Approved disposition | Technical evidence / retained limit | Remaining action |
| --- | --- | --- | --- |
| REFRESH-F02 | Accept regression correction; keep OPEN for historical cause | Fresh/consumed replay cases and269/269 per timezone PASS; original failure trace not recovered | Continue tracking; no RESOLVED label or token-policy change |
| Mock MFA / development signing keys / local HTTP | Accepted for demo only | Mock is not an independent production factor; development keys/local HTTP are not production controls | Keep production guard; no production rollout approval |
| Browser/CSP | Retain existing coverage boundary | Chrome and cited HTTP/unit paths only; complete negative/cross-engine/console matrices unverified | M4-41/42, SC-43 remain PARTIAL; no new multi-browser M3 requirement |
| Audit fail-open | Retain agreed best-effort/fail-open policy | Tested producer faults/controls and bounded logs PASS; loss/duplicates/crash durability are not guaranteed | Preserve policy/limits; no durable queue or exactly-once requirement added |
| RA-01 / RA-02 | Reaffirm RESOLVED / DEMO RISK ACCEPTED | Inclusive30-day manual policy and no UPDATE; actual DB business-role enforcement unverified | Keep technical PARTIAL; enforcement before production, no automatic cleanup |
| Absolute RT lifetime / tombstone growth | Documented operational limits, no production deployment | Rolling RT has no absolute lifetime; tombstones have no approved safe automatic TTL | No implementation/policy change here; retain operational follow-up |
| DEMO-01 / DEMO-02 | Lead confirms checking implemented website | Localbfb2ada implementation and evidence; not main/PR40 evidence; review/integration pending | Review product branch and verify final integrated main |

Other stated limits (script-readable storage/XSS, process-local counters, tagged Actions, native/unhandled logging boundaries, operational pepper separation and old-data provenance) remain visible. This approval does not silently accept unrelated risks, establish an untested control, authorize blanket timestamp repair, or approve production. No new security requirement or application feature is introduced by this documentation task.

## PR44 registration resource-exhaustion decision

On 2026-12-16, Phương explicitly approved **REGISTRATION-RESOURCE: DEMO RISK ACCEPTED**, following [Nam's review](https://github.com/SE2026-T28/SE2026-T28/pull/44#pullrequestreview-6370469602). This is a subsequent, narrowly scoped decision; the earlier dated M4 evidence and decisions above are retained.

`POST /api/users/register` is public. Valid input reaches `argon2.hash()` before insertion/duplicate detection (`identity-server/src/users/registration.ts:47-56`); duplicate-email requests therefore still incur hashing cost. There is no registration-specific rate limiter. The residual risk is CPU/memory and database resource exhaustion under repeated or concurrent registration, including duplicate-email traffic. Authentication/MFA attempt limits and CORS do not establish registration throttling; CORS does not stop direct HTTP clients.

The lead accepts this exposure **only for the local/demo scope**, not production. No load/DoS test, safe throughput threshold, or effective registration-rate-limit control has been established. This decision is not a test PASS and does not change TM-16, any of the 46 matrix groups, the 50 checklist items, or their technical PARTIAL states. REFRESH-F02 remains **OPEN — TEST ASSUMPTION CORRECTED; HISTORICAL FAILURE CAUSE UNCONFIRMED**; all other approved decisions remain unchanged.

Before production, the registration owner and lead must agree the admission/rate-limit and concurrency policy, client-IP/proxy trust boundary, and safe resource budget; then implement and test rejection before expensive hashing, duplicate-email floods, concurrent attempts, recovery, and unchanged registration/error/privacy contracts. Phương can verify the regression after that policy is approved. Track this in a separately authorized follow-up; **no Issue is created here**. This change implements no limiter, Argon2id change, dependency update, or CORS-policy expansion.

## Issue26 acceptance criteria

| AC | Evidence / assertions | Status | Remaining condition |
| --- | --- | --- | --- |
| AC01 Protected API | Token/grant/account,audience/scope,401/403; actual revoked AT401; existing S3 assertions | PASS (tested scope) | Final integrated-main evidence/closure decision, not code reimplementation |
| AC02 audit/secrets | Seven normal producers and seven writer faults, direct-AT controls, DB/redaction/process/lifecycle scope | PASS (MVP tested scope) | Fail-open policy reaffirmed; no outage/crash/native-output universal guarantee |
| AC03 integration | Real Provider/PostgreSQL HTTP, source-specific Chrome, expiry response and backend-process restart | PASS (documented scope) | New website evidence remains separate until reviewed/integrated; no production persistence guarantee |
| AC04 CI/isolation/cleanup | Publishedbed94fc CI49590169925 SUCCESS 5/5,269/269 each timezone; managed cleanup; historical FAILs retained | PARTIAL (later documentation CI and final-main integration pending) | New authorized HEAD checks and post-merge verification; no fabricated CI |

KEEP OPEN. This task does not update or close Issue26; approval of demo boundaries is not completion of all final-main gates.

## Issue37 acceptance criteria

| AC | Requirement | Status | Evidence / remaining condition |
| --- | --- | --- | --- |
| 1 | Required security cases pass | PARTIAL | Cited executed cases PASS; technical partial subchecks and historical REFRESH-F02 trace limit retained, with disposition approved |
| 2 | CI,secret scan,dependency gate | PARTIAL (later documentation CI pending) | Publishedbed94fc5/5; local docs checks separately recorded; later commit needs its own run |
| 3 | Threat model/assets/boundaries/mitigations | PASS (document prepared) | 20 threats; existing peer approvals scope retained; lead-approved boundaries added |
| 4 | Checklist reconciled with actual system | PASS (inventory complete) | 50 items,44PASS/6PARTIAL unchanged; missing checks not promoted |
| 5 | Residual risks classified/disposed | PARTIAL (technical/deployment limits retained) | Listed demo dispositions approved, not still awaiting the same lead decision; no production enforcement or unrelated acceptance inferred |
| 6 | SHA-bound status/evidence | PASS | Published CI, historical tests, local website evidence and document-only verification kept distinct |
| 7 | Final acceptance/handover | PARTIAL | PR40 later-HEAD checks, product-branch review/integration and final-main verification remain |

KEEP OPEN. No overall M3/M4 or production acceptance is declared.

## Handover checklist

- [x] Source/test evidence at each named revision, generated metadata boundaries, old FAILs and cleanup preserved.
- [x] Published PR40 at bed94fc reviewed by Quang, other approvals effective; CI49590169925 SUCCESS 5/5.
- [x] Lead approves corrected REFRESH-F02 test and the listed demo dispositions; finding remains OPEN.
- [x] Lead confirms checking new website on the separate improvement branch; not relabeled main evidence.
- [x] 46/50/20 inventories retain all IDs and technical status classifications.
- [ ] Lead reviews this local documentation diff; no publication permission is inferred.
- [ ] After explicit authorization, push normally and verify the later remote HEAD/CI/review rules before merge.
- [ ] Review/integrate the product branch separately; run final-main checks and reconcile its evidence after integration.
- [ ] Decide Issue26/37 and overall acceptance separately, without closing anything in this task.

## PR40 merge boundary

At publishedbed94fc, GitHub reports APPROVED/MERGEABLE/CLEAN,5/5 checks and zero review threads. The active ruleset requires a PR,one approval and conversation resolution; it blocks deletion/non-fast-forward. This is technical eligibility, not permission to merge. The new documentation commit is local: its own GitHub CI is NOT RUN and remote PR40 still lacks this closure record until authorized publication.

Recommended order: review this diff → authorized fast-forward publication → verify exact new PR40 HEAD/checks/effective approvals/rules → explicit lead merge decision → record main merge/run results → integrate reviewed website improvements and verify the final combined main → decide final acceptance/Issues. PR40 can be evaluated separately from product integration; do not import the product commits into this documentation-only task or silently discard its integration gate. No push, merge, reviewer request, Issue action or PR-body edit is performed here.

## Historical drafting records — not current gates or permission

The snapshots below retain earlier counts, FAILs, draft text and pre-publication NOT RUN statements under their original SHAs. Current decisions/CI are above; historical requests for Quang/lead confirmation are not repeated outstanding requests today.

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

## Historical E-GL pre-publication handover — superseded by current closure

READY FOR PUSH, not final acceptance: matrix41PASS/5PARTIAL, checklist44PASS/6PARTIAL. Local scanner evidence and the approval are in [E-GL-approved](m4-security-evidence.md#e-gl-approved). New revision CI NOT RUN; historical CI98d4c20 FAIL retained. REFRESH-F02 and all existing residual risks remain unchanged. No publication/re-review/merge/Issue action is authorized here.

## Historical REFRESH-F02 pre-publication handover

[E-F02-testfix](m4-security-evidence.md#e-f02-testfix) separates the corrected test assumption from the still-unconfirmed original failure cause. Original winner200, sequential replay400/chain invalidation and logout assertions remain. The separate consumed-snapshot case must invalidate successor/API; no conditional200-or400 acceptance or retry-to-green. Matrix41PASS/5PARTIAL and checklist44PASS/6PARTIAL remain unchanged. New local revision CI NOT RUN; baseline7a3b5ff CI49555372644 SUCCESS is retained as history. REFRESH-F02 remains OPEN pending Quang/lead confirmation, not final acceptance.
