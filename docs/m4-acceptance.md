# M4 Security Acceptance — final integrated MVP/demo candidate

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



## Current integrated-main acceptance candidate

Baseline tích hợp: **bea92b321751217fd5d8dd2987adb0883a645d54**; cây mã trùng hoàn toàn HEAD PR #44 **bf72b6bbfb39808174cd32135be334088a0220d1**. PR #40 MERGED tại a6d37929d6f42844b1a8b7cacf0e59f68cca12e1; PR #44 MERGED tại baseline này. [CI push main 49832348561](https://github.com/SE2026-T28/SE2026-T28/actions/runs/49832348561) **SUCCESS 5/5**, backend **297/297 mỗi timezone UTC và Asia/Bangkok**, frontend **189/189**. Đây là evidence main đã đọc từ GitHub, không phải lượt regression local mới của bản sửa tài liệu.

[Issue #26](https://github.com/SE2026-T28/SE2026-T28/issues/26#issuecomment-7776741412) **CLOSED, 4/4 trong MVP/demo**; [Issue #36](https://github.com/SE2026-T28/SE2026-T28/issues/36#issuecomment-7777521024) **CLOSED, 6/6 demo nghiệp vụ**. [Issue #25](https://github.com/SE2026-T28/SE2026-T28/issues/25) **CLOSED — Completed, 4/4 M3**, 2026-12-17 02:32 UTC: [Phương xác nhận Protected API](https://github.com/SE2026-T28/SE2026-T28/issues/25#issuecomment-7776722624), [Quang xác nhận Provider](https://github.com/SE2026-T28/SE2026-T28/issues/25#issuecomment-7792787457). Giữ giới hạn Chrome local, LOGOUT-DETAILS chưa tái hiện và REFRESH-F02 OPEN; không suy ra production acceptance. **Issue #37 vẫn OPEN**; [PR #45](https://github.com/SE2026-T28/SE2026-T28/pull/45) đã xuất bản, chờ re-review, merge và nghiệm thu cuối.

Giữ **46 nhóm = 41 PASS / 5 PARTIAL**, **50 mục = 44 PASS / 6 PARTIAL**, **20 threats**. PARTIAL groups: S3-22, M4-41, M4-42, M4-45, M4-46. PARTIAL checklist: SC-14, SC-17, SC-40, SC-41, SC-43, SC-50. Mọi ID/yêu cầu và trạng thái kỹ thuật giữ nguyên; risk acceptance hoặc Issue CLOSED không biến PARTIAL thành PASS.

Chrome E2E là **evidence local kế thừa tại c3d955950a4a51ff99c21653d66a84448651d2ac**, Windows / Node 24.22.0 / PostgreSQL 17.11 native / Chrome 158.0.8127.108: 27 history stops, gồm 6 Provider mỗi lượt UTC và Asia/Bangkok. Git trees production source, frontend, scripts và test helper trùng main; không gọi đây là Chrome chạy mới trên main hoặc trong CI. Chrome history API chọn entry Provider có sẵn, kết hợp atomic origin/document/data snapshot và JS traversal; review của Châu Anh tại bf72b6b còn nit không chặn về tên log/comment: visitedProviderDuringHistory không chỉ chứng minh riêng vòng JS back/forward. Không suy rộng sang mọi history/engine/console/negative-browser case.

Xác nhận trưởng nhóm ở [#36](https://github.com/SE2026-T28/SE2026-T28/issues/36#issuecomment-7777521024) kết hợp demo Phương trực tiếp tại 57c4da325da69fc9890331a57d17441b40a7314c, có Codex chuẩn bị/hướng dẫn, với việc Phương kiểm tra website cải tiến và xác nhận tài liệu đủ cho demo nghiệp vụ. MANUAL-DEMO.md và DEMO-RESULT.md vẫn ghi browser/version thủ công chưa chốt, một số reload/Forward/logout/callback subchecks PARTIAL hoặc NOT RUN và lỗi UX cũ; không xóa/đổi các kết quả này. **Không có bằng chứng một lượt cài đặt hoàn toàn mới, không trợ giúp, chỉ theo README trên main**: M4-45/SC-50 giữ PARTIAL dù AC5 của #36 được lead chấp nhận trong phạm vi nghiệp vụ.

## Current Issue37 acceptance criteria

Yêu cầu gốc được đọc trực tiếp từ Issue #37 (7 ô vẫn chưa tick). PASS dưới đây có qualifier, không phải blanket final sign-off. D-01/AC01 và D-02/AC05 đã được trưởng nhóm phê duyệt ngày 2026-12-17; không dùng CI xanh thay quyết định AC07 hoặc nâng trạng thái kiểm thử kỹ thuật.

| ID | Yêu cầu gốc Issue #37 | Trạng thái | Evidence và SHA/run | Phần còn thiếu | Đề xuất trong MVP/demo |
| --- | --- | --- | --- | --- | --- |
| AC01 | Các ca kiểm thử bảo mật bắt buộc đều PASS. | ACCEPTED (D-01; MVP/demo scope) | Main CI bea92b321751217fd5d8dd2987adb0883a645d54, run 49832348561: 297/297 ×2; inherited Chrome c3d955950a4a51ff99c21653d66a84448651d2ac; [E-MAIN-49832348561](m4-security-evidence.md#e-main-49832348561). | D-01 được trưởng nhóm phê duyệt ngày 2026-12-17; 5 nhóm vẫn PARTIAL về kỹ thuật. Không tuyên bố tất cả kiểm thử bảo mật PASS hoặc production-ready. | Đã chấp nhận phạm vi nghiệm thu MVP/demo; không nâng PARTIAL, không thay thế AC07. |
| AC02 | CI, secret scanning và dependency audit đạt yêu cầu. | PASS (main bed7fb2 and PR45 7cbdd9a) | Main run 50042394904 SUCCESS 5/5; PR45 run50047030824 SUCCESS 5/5 at7cbdd9a; prior run49960966509 FAIL retained above. | Publication confirmed; latest HEAD results tracked via PR45 checks, not assumed from prior SHA. | Re-review after SHA-specific PR45 CI; no bypass or stale-CI substitution. |
| AC03 | Threat Model xác định tài sản, trust boundaries, mối đe dọa và biện pháp giảm thiểu. | PASS (document/inventory) | [Threat Model](threat-model.md): assets, Mermaid/boundaries, STRIDE 20 ID, mitigations/source/tests; bea92b321751217fd5d8dd2987adb0883a645d54 source inspection. | Qualitative ratings không phải exploit probability; old observations có nhãn lịch sử; hạn chế/risk decisions giữ riêng. | Đủ hồ sơ trong MVP/demo; không production sign-off. |
| AC04 | Security Review Checklist được hoàn thiện và đối chiếu với hệ thống thực tế. | PASS (reconciliation) | [Checklist](security-checklist.md): 50 ID, 44 PASS/6 PARTIAL; source/test/CI mapping E-MAIN; row audit ngoài repo. | Inventory complete không nghĩa mọi control PASS; 6 PARTIAL còn nguyên. | Đủ đối chiếu/checklist, không tự đổi trạng thái kỹ thuật. |
| AC05 | Các rủi ro còn lại được ghi nhận, phân loại và có kết luận xử lý. | APPROVED dispositions (D-02; demo) | Registry dưới đây, [lead decisions](#lead-approved-demo-decisions), [registration approval](#pr44-registration-resource-exhaustion-decision), reviews/Issue decisions đúng SHA. | D-02 được trưởng nhóm phê duyệt ngày 2026-12-17; enforcement/coverage chưa có vẫn chưa được kiểm chứng, follow-up trước production giữ nguyên. | Đã chốt hướng xử lý registry trong phạm vi demo; không biến risk acceptance thành test PASS. |
| AC06 | Evidence phân biệt rõ PASS, FAIL, SKIP và NOT RUN, gắn với commit cụ thể. | PASS (evidence ledger) | [E-MAIN-49832348561](m4-security-evidence.md#e-main-49832348561): main CI, local bf72b6b, inherited c3d9559, assisted manual 57c4da3, old ledger/FAIL/SKIP/NOT RUN tách riêng. | Không relabel ad-hoc f5ca06d/FINAL-S thành chạy mới trên main; DOC-01 generated boundary giữ nguyên. | Đủ provenance trong phạm vi tài liệu, không bịa lượt test mới. |
| AC07 | Hoàn thành báo cáo nghiệm thu và checklist bàn giao M4. | PARTIAL (published; sign-off pending) | Báo cáo này, [handover candidate](#current-handover-checklist), artifacts REPORT/ISSUE37-ACCEPTANCE/HANDOVER/RISK-DECISIONS và [PR #45](https://github.com/SE2026-T28/SE2026-T28/pull/45). | Đã publication; Quang đã xác nhận sửa trạng thái hồ sơ, yêu cầu khắc phục CI Vite; main đã tích hợp PR46/47, review/checks của HEAD mới nhất theo PR45; còn merge và quyết định nghiệm thu cuối. | Chốt bàn giao/Issue #37 riêng; chưa đánh dấu các bước chưa làm hoàn thành. |

## Current findings and risk disposition

LOG-01, historical single-process MFA F-01 và DIRECT-AT-DOC đã được xử lý/merge trong scope đã kiểm chứng; không còn gate “chưa merge PR40/44”. Châu Anh, Quang, Nam đã approve #44 tại bf72b6b; PR40 owner approval/test correction và các SHA lịch sử giữ nguyên. Nit naming của Chrome history log/comment được ghi là non-blocking documentation accuracy limit, không tự sửa source hoặc gọi đó là unresolved security bypass.

| Quyết định | Trạng thái giữ nguyên | Evidence / giới hạn / follow-up |
| --- | --- | --- |
| REFRESH-F02 | OPEN — TEST ASSUMPTION CORRECTED; HISTORICAL FAILURE CAUSE UNCONFIRMED | Quang review bed94fc xác nhận hai lịch fresh/consumed; lead chấp nhận sửa regression, không khôi phục được trace failure lịch sử; CI main rerun tests, không RESOLVED |
| RA-01 | RESOLVED | Manual DBA DELETE occurred_at <= cutoff khi đủ 30 ngày; no UPDATE/no scheduler; RET-03 khớp mô phỏng đã có, không rerun |
| RA-02 | DEMO RISK ACCEPTED | DB role enforcement vẫn NOT VERIFIED; trước production phải enforcement/allow-deny thật; M4-46/SC-40 PARTIAL |
| Audit | Best-effort/fail-open theo chính sách đã thống nhất | Producer faults/healthy controls có scope/SHA riêng; không durable queue, exactly-once hay crash-delivery guarantee |
| Mock MFA / development signing keys / local HTTP | Accepted chỉ cho demo | Không independent production MFA, production key management hoặc HTTPS deployment approval |
| Registration resource exhaustion | DEMO RISK ACCEPTED, chưa mitigated | Public valid/duplicate requests vẫn hash trước insert, chưa limiter/load proof; policy/admission/concurrency/IP trust/resource budget và regression follow-up trước production; không tạo Issue trong lượt này |
| Browser/CSP | Coverage boundary đã được giữ | Chrome/unit/HTTP paths đã nêu; không exhaustive negative/cross-engine/console; M4-41/42, SC-43 PARTIAL |
| Absolute RT lifetime / tombstone growth | Giới hạn vận hành đã ghi nhận | Không absolute lifetime/safe tombstone cleanup TTL được triển khai hoặc production rollout; không đổi token policy |


## Current decisions still requiring the lead

### Approved D-01 and D-02

Nguồn quyết định: chỉ đạo trực tiếp của Phương, trưởng nhóm, ngày **2026-12-17**, áp dụng bản hồ sơ nền 9a63f9675a69f5b215076bdeeb557fc979b35659. Không phải review hay cập nhật checklist trên GitHub.

| ID / phạm vi | Quyết định đã duyệt | Giới hạn kỹ thuật / follow-up |
| --- | --- | --- |
| D-01 / AC01 | ACCEPTED — nghiệm thu phạm vi MVP/demo theo evidence hiện có | Giữ 41/5, 44/6 và mọi PARTIAL; không blanket security PASS hoặc production-ready |
| D-02 / Actions, supply-chain (TM-18) | Giữ CI hiện tại trong demo | Tăng cường supply-chain trước production; không coi tagged Actions là immutable pinning |
| D-02 / MFA pepper independence (SC-41, TM-19) | Tuân thủ quy tắc cấu hình; chưa bổ sung enforcement | Independence chưa được enforcement/test chứng minh; SC-41 PARTIAL |
| D-02 / Deployment, backup, old-data provenance | Xử lý trước triển khai thực tế | Chưa kiểm chứng deployment/restore/provenance toàn diện; không tuyên bố production-ready |
| D-02 / Process-local counters, rate limit, interaction lock | Chấp nhận demo single-process | Không distributed/multi-process hoặc restart guarantee; kiểm thử hiện có giữ nguyên phạm vi |
| D-02 / Native, OS logging | Giữ giới hạn kiểm thử đã ghi nhận | Không tuyên bố bảo vệ logging toàn diện, ngoài các đường đã kiểm chứng |
| D-02 / SessionStorage, XSS | Giữ thiết kế hiện tại, ghi residual risk | Storage script-readable; không XSS immunity, cần hardening trước production |

Các quyết định trước đây (RA-01 RESOLVED; RA-02 DEMO RISK ACCEPTED; audit fail-open; mock MFA/development keys/local HTTP; registration resource exhaustion; Browser/CSP; absolute RT lifetime/tombstone growth) không thay đổi. REFRESH-F02 giữ **OPEN — TEST ASSUMPTION CORRECTED; HISTORICAL FAILURE CAUSE UNCONFIRMED**. Không thay đổi token policy, production code hoặc technical test status.

**KEEP Issue #37 OPEN**: AC01/AC05 đã có quyết định D-01/D-02; **AC07 đã publication qua PR #45; vẫn chờ re-review, CI revision sửa, merge và nghiệm thu cuối**. #25/#26/#36 CLOSED; không suy ra final sign-off hoặc nâng technical status.

## Current handover checklist

- [x] Baseline main bea92b321751217fd5d8dd2987adb0883a645d54 được fetch/xác minh; PR #40/#44 MERGED, HEAD #44 và main tree-identical.
- [x] Main push CI đúng SHA SUCCESS 5/5; logs và job steps đã đọc; backend297/297 ×2, frontend189/189, safety/migrations/schema/fixtures/headers/cleanup/audits/secrets verified.
- [x] Source/client/scripts/helper equality xác lập evidence Chrome kế thừa c3d9559; không có lượt browser mới được bịa.
- [x] Đọc MANUAL-DEMO/DEMO-RESULT và quyết định #36: accepted business demo, không unassisted install proof.
- [x] #25 CLOSED 4/4, #26 CLOSED 4/4, #36 CLOSED 6/6; #37 OPEN được đối chiếu trực tiếp.
- [x] 46/50/20 ID và các trạng thái PARTIAL được bảo toàn; mọi FAIL lịch sử/DOC-01 còn nguyên.
- [x] Bảng AC01–07, risk registry và candidate handover được chuẩn bị; không can thiệp source/test/demo/DB.
- [x] Lead phê duyệt D-01/AC01 và D-02/AC05 ngày 2026-12-17; không đổi trạng thái kiểm thử kỹ thuật.
- [x] Lead duyệt publication; PR #45 OPEN, Quang đã review và yêu cầu đồng bộ trạng thái hồ sơ; lead duyệt bản sửa.
- [x] Publication và CI revision đã kiểm chứng: [CI PR45 49856931777](https://github.com/SE2026-T28/SE2026-T28/actions/runs/49856931777) **SUCCESS 5/5** tại `d313b187e97386f63ec02ad28989ad2e9fa1b4d1`.
- [ ] Re-review, CI trên HEAD sửa, merge theo bảo vệ branch; lead chốt nghiệm thu M4 và xử lý #37 riêng.
- [ ] Independent fresh-environment README replay và production follow-ups vẫn là phần chưa có evidence/ngoài approval hiện tại; không coi các tính năng production mới là bắt buộc tự triển khai trong lượt này.


## Current verification boundary

Thay đổi chỉ năm tài liệu trên branch docs/final-m4-acceptance từ bea92b321751217fd5d8dd2987adb0883a645d54. Không chạy lại backend/frontend/Chrome regression local khi source/test/harness không đổi; không có RED/GREEN giả. Kiểm tra ID/status, SHA/evidence/link/Markdown/whitespace, tracked-env và local Gitleaks source/history của bản chuẩn bị trước publication được ghi trong artifacts bàn giao; CI khi chuẩn bị local là NOT RUN (historical). Publication: [PR #45](https://github.com/SE2026-T28/SE2026-T28/pull/45) OPEN, [CI PR45 49856931777](https://github.com/SE2026-T28/SE2026-T28/actions/runs/49856931777) **SUCCESS 5/5** tại `d313b187e97386f63ec02ad28989ad2e9fa1b4d1`. Quang REQUEST_CHANGES ngày 2026-12-17 vì trạng thái hồ sơ cũ; bản sửa chỉ đồng bộ tài liệu, chờ re-review và CI theo HEAD mới. Kết quả CI ở SHA đã nêu không tự chuyển sang revision sửa; không có Chrome E2E mới. Không tự merge PR, đóng #37 hoặc tự nhận rủi ro mới.

## Lead approval D-01 / D-02 — 2026-12-17

Phương (trưởng nhóm) phê duyệt trong chỉ đạo ngày 2026-12-17: **D-01 / AC01 ACCEPTED trong phạm vi MVP/demo**, dựa trên evidence đã kiểm chứng, không tuyên bố mọi kiểm thử bảo mật PASS hoặc production-ready. **D-02 / AC05 APPROVED dispositions** theo [risk registry và quyết định](m4-acceptance.md#approved-d-01-and-d-02). Đây là quyết định quản trị phạm vi/rủi ro, không phải evidence kiểm thử mới hoặc enforcement đã triển khai. Matrix **41 PASS / 5 PARTIAL**, checklist **44 PASS / 6 PARTIAL**, **20 threat ID** giữ nguyên; M4-45/SC-50 PARTIAL; REFRESH-F02 OPEN. **AC07 đã publication qua PR #45; vẫn chờ re-review, CI trên revision sửa, merge và nghiệm thu cuối**; chưa đóng Issue #37.

<details>
<summary>Historical PR40/PR44 preparation ledger — preserved original snapshots, not current integration gates</summary>

Original document title: M4 Security Acceptance — approved demo decisions, pending integration

The complete original body below is retained under its named execution SHA/date. Its pending/open/not-pushed and earlier counts describe those historical snapshots; current status is the authoritative section above. No original FAIL/SKIP/NOT RUN or execution result has been deleted. Existing section anchors remain available.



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

</details>
