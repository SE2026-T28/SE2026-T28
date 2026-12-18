# PA2 — spec

Baseline fb17c1c. Delivery is a localhost demo, not production deployment. Existing five CI jobs remain mandatory. PR runs verify the same build/package/isolated-artifact pipeline without publication. Only push/main with completed successful applications, secrets, frontend and both backend timezones may publish. Stage/verify/extract/scan/install/migrate/browser-test must succeed before upload. No app source, secrets, node_modules or data in archive. Node.js 24.22.0/PostgreSQL 17.11; fixed localhost:3000/5173. Existing demo ports must never be stopped. Static server uses Node only. All 116 M4 rows/policies remain unchanged.

## Acceptance criteria chính thức

| ID | Yêu cầu | Cách kiểm chứng |
| --- | --- | --- |
| AC01 | CI hiện tại không bị regression | Giữ nguyên 5 jobs; regression backend/frontend và safety/fixtures/cleanup |
| AC02 | Artifact chỉ được phát hành khi toàn bộ CI PASS trên main | PR verify không upload; main fail-closed 5 job cùng run attempt và artifact tests PASS |
| AC03 | Artifact đầy đủ và đúng commit SHA | Inventory, provenance sạch cho CI, SHA HEAD khớp; local dirty gắn nhãn rõ |
| AC04 | Không chứa secrets hoặc dữ liệu người dùng | Allowlist, forbidden-file checks và scans staging/extracted/evidence |
| AC05 | Checksum hợp lệ | SHA256 archive/manifest/payload; đối chứng tamper/missing/extra |
| AC06 | Triển khai được từ artifact trong môi trường độc lập | Giải nén ngoài repo; npm ci/migration/backend/static server từ archive |
| AC07 | Các luồng OIDC chính hoạt động từ bản đóng gói | Real Chrome đăng ký,login đúng/sai known-account,MFA,consent,callback,API,refresh,logout/history/CSP |
| AC08 | Có tài liệu hướng dẫn triển khai | Các bước tải/verify/config/migration/start/stop và giới hạn demo |

Danh sách AC01–AC08 này thay thế cách đánh số nội bộ AC1–AC8 trong các báo cáo PA2 thử nghiệm trước; các kết quả lịch sử không bị sửa hoặc tự nâng PASS. Linux GitHub evidence chỉ PASS sau run thật. Các kiểm tra chưa chạy phải ghi NOT RUN/BLOCKED.

## F-CD-01–04 — spec cập nhật

Manifest format 2: local-candidate có sourceDirty và sourceChanges, không phải release chính thức. PR-verification dùng SHA merge checkout của PR, phải sạch và không upload. Main-release yêu cầu HEAD đúng expected SHA/GITHUB_SHA, source sạch, event push/main, run/attempt hợp lệ. Tracked/staged/untracked và ignored input ngoài build roots đều được kiểm; chỉ backend/frontend dist và node_modules được coi là output hợp lệ. .env thực tế không được miễn guard chính thức. Trước upload recheck source và publication gate. Checksum không thay thế chữ ký/attestation; authority phát hành là pipeline main được bảo vệ.

PR verification và main delivery tái sử dụng cùng job/pipeline; không pull_request_target, không quyền ghi. Các file PA2 được định dạng bằng printer TypeScript đã có, không dependency formatter mới.

## Hướng dẫn vận hành

Xem [DEPLOYMENT.md](../deployment/DEPLOYMENT.md); file này được đóng gói tại gốc artifact. Đặc tả nội bộ không đi vào gói.

## Thiết kế và giới hạn

Chỉ demo localhost, không production-ready/public hosting. Delivery giữ nguyên 5 job CI, PR chạy verification cùng pipeline không upload, main push mới có thể publication với tất cả completed/success; kiểm REST jobs theo run attempt để bảo đảm đủ cả UTC/Asia/Bangkok, API lỗi thì fail closed. Không publish khi thiếu/skipped/cancelled/failure. Checkout đúng github.sha, retention 14 ngày, không GitHub Release.

Allowlist chỉ backend dist/src, manifests/locks, schema/migrations/Prisma wrappers cần thiết, frontend dist, mẫu cấu hình, static server và tài liệu. Không node_modules, source checkout, data, fixtures, logs, .env thực tế hoặc credentials. Hai Gitleaks scans trên staging và extracted package trước upload. Manifest có provenance local/PR/release,sourceDirty/sourceChanges, SHA/run/attempt/runtime/profile và SHA256 payload; checksums.sha256 bao gồm manifest, không tự hash chính nó.

Linux delivery chạy artifact giải nén ngoài checkout: npm ci, migration trên owned PostgreSQL, compiled backend/static frontend và Chrome thật. Fixtures do source harness quản lý, không nằm trong artifact. Local Windows giữ demo nguyên trạng: E2E profile cố định BLOCKED nếu 3000/5173 đang bận. Linux CI và browser chưa chạy phải ghi NOT RUN. Không dùng evidence cũ hoặc source E2E thay cho artifact E2E.
## Review PR #49 — F-CD-R01–R09

Các thay đổi sau revision `4d05df7` là local candidate chưa commit. CI SUCCESS 6/6 run [50223976859](https://github.com/SE2026-T28/SE2026-T28/actions/runs/50223976859) thuộc revision cũ, không chứng minh CI cho working tree mới. Kết quả local được lưu ngoài repository trong báo cáo bàn giao.

- R01: static frontend trả CSP enforcing, chống framing, no-referrer, nosniff và Permissions-Policy cho cả HTML, asset và response lỗi. CSP chỉ cho phép kết nối tới issuer localhost:3000; không thay CSP Identity Server. Artifact E2E phải assert header và CSS/JS thật, không chỉ đếm CSP violations.
- R02: backend artifact smoke và browser chạy `NODE_ENV=development` theo hướng dẫn đóng gói. Migration vẫn đi qua wrapper với capability/manifest của PostgreSQL test do harness tạo. Không dùng opt-in development migration để thay chứng minh isolation.
- R03: các module delivery/test và hai khối harness/browser dùng 2 spaces. Không refactor application source.
- R04: [hướng dẫn triển khai](../deployment/DEPLOYMENT.md) được đóng gói thành `DEPLOYMENT.md`; đặc tả/AC nội bộ ở tài liệu này. Không BOM. Inventory kiểm tra nội dung tài liệu mới.
- R05: repository manifest lấy từ Git origin GitHub; trong CI phải khớp `GITHUB_REPOSITORY`. SHA provenance vẫn là revision checkout; artifact dirty local được đánh dấu local-candidate, không phải release.
- R06/R07: dispatcher artifact/browser chạy đúng một chế độ, truyền lỗi và không retry/fallback. Behavioral tests kiểm tra đủ tổ hợp cờ, số lần gọi, lỗi và runtime profile; giữ source invariants cũ. Browser thật vẫn là phép kiểm chứng độc lập với đối chứng dispatcher.
- R08: delivery checkout dùng `persist-credentials: false`; permissions giữ contents/actions read.
- R09: gate kiểm tra đủ 5 job completed/success cùng run/attempt và SHA evidence. Với PR, job API head_sha là PR head; provenance build là github.sha merge checkout. Hai SHA có vai trò khác nhau; workflow truyền CI_EVIDENCE_SHA từ PR head hoặc main SHA, không trộn chúng.

### Re-run failed jobs — fail-closed có chủ ý

[GitHub REST jobs](https://docs.github.com/en/rest/actions/workflow-jobs#list-jobs-for-a-workflow-run-attempt) liệt kê job của attempt cụ thể; [re-run failed jobs](https://docs.github.com/en/rest/actions/workflow-runs#re-run-failed-jobs-from-a-workflow-run) chỉ chạy lại job lỗi và dependent jobs. Không giả định endpoint attempt mới có tất cả job thành công từ attempt cũ. Nếu API chỉ trả tập con hoặc evidence khác attempt/SHA, delivery từ chối dù giao diện CI aggregate có thể xanh. Cách vận hành an toàn là **Re-run all jobs**, không lấy job cũ để bù. Controlled tests mô phỏng thiếu job, sai attempt/run/SHA, duplicate và failure/cancelled/skipped. Chưa tự kích hoạt rerun trên GitHub; hành vi API thực tế của partial rerun vẫn NOT RUN. Không tuyên bố đã nghiệm thu main publication.
