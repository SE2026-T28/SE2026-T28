# PA2 — spec

Baseline fb17c1c. Delivery is a localhost demo, not production deployment. Existing five CI jobs remain mandatory. PR runs verify the same build/package/isolated-artifact pipeline without publication. Only push/main with completed successful applications,secrets,frontend and both backend timezones may publish. Stage/verify/extract/scan/install/migrate/browser-test must succeed before upload. No app source, secrets, node_modules or data in archive. Node24.22.0/PostgreSQL17.11; fixed localhost3000/5173. Existing demo ports must never be stopped. Static server uses Node only. All 116 M4 rows/policies remain unchanged.

## Acceptance criteria chính thức

| ID | Yêu cầu | Cách kiểm chứng |
| --- | --- | --- |
| AC01 | CI hiện tại không bị regression | Giữ nguyên5jobs; regression backend/frontend và safety/fixtures/cleanup |
| AC02 | Artifact chỉ được phát hành khi toàn bộ CI PASS trên main | PR verify không upload; main fail-closed5job cùng run attempt và artifact tests PASS |
| AC03 | Artifact đầy đủ và đúng commit SHA | Inventory, provenance sạch cho CI, SHA HEAD khớp; local dirty gắn nhãn rõ |
| AC04 | Không chứa secrets hoặc dữ liệu người dùng | Allowlist, forbidden-file checks và scans staging/extracted/evidence |
| AC05 | Checksum hợp lệ | SHA256 archive/manifest/payload; đối chứng tamper/missing/extra |
| AC06 | Triển khai được từ artifact trong môi trường độc lập | Giải nén ngoài repo; npm ci/migration/backend/static server từ archive |
| AC07 | Các luồng OIDC chính hoạt động từ bản đóng gói | Real Chrome đăng ký,login đúng/sai known-account,MFA,consent,callback,API,refresh,logout/history/CSP |
| AC08 | Có tài liệu hướng dẫn triển khai | Các bước tải/verify/config/migration/start/stop và giới hạn demo |

Danh sách AC01–AC08 này thay thế cách đánh số nội bộ AC1–AC8 trong các báo cáo PA2 thử nghiệm trước; các kết quả lịch sử không bị sửa hoặc tự nâng PASS. Linux GitHub evidence chỉ PASS sau run thật. Các kiểm tra chưa chạy phải ghi NOT RUN/BLOCKED.

## F-CD-01–04 — spec cập nhật

Manifest format2: local-candidate có sourceDirty và sourceChanges, không phải release chính thức. PR-verification dùng SHA merge checkout của PR, phải sạch và không upload. Main-release yêu cầu HEAD đúng expected SHA/GITHUB_SHA, source sạch, event push/main,run/attempt hợp lệ. Tracked/staged/untracked và ignored input ngoài build roots đều được kiểm; chỉ backend/frontend dist và node_modules được coi là output hợp lệ. .env thực tế không được miễn guard chính thức. Trước upload recheck source và publication gate. Checksum không thay thế chữ ký/attestation; authority phát hành là pipeline main được bảo vệ.

PR verification và main delivery tái sử dụng cùng job/pipeline; không pull_request_target, không quyền ghi. Các file PA2 được định dạng bằng printer TypeScript đã có, không dependency formatter mới.

## Tải, xác minh và triển khai

1. Tải artifact từ delivery SUCCESS trên main, đúng SHA/run/attempt. Giải nén GitHub ZIP, đối chiếu SHA256 tar.gz với file .sha256 (Windows Get-FileHash; Linux sha256sum -c). Giải nén tar.gz vào thư mục mới ngoài repository. Kiểm từng file bằng checksums.sha256 và inventory trong release-manifest.json. Từ chối thiếu/thừa file hoặc digest sai; checksum không phải chữ ký độc lập.
2. Cài Node24.22.0/npm11.19.1 và PostgreSQL17.11. Cần npm registry, không offline. Trong backend chạy `npm ci --include=dev` (Prisma CLI cần cho migration); không cần npm install frontend, Vite hoặc build từ source. Generated Prisma JS đã ở dist/src/generated/prisma; không regenerate tại máy đích.
3. Tạo cluster PostgreSQL local riêng, user và database `app04` do bạn sở hữu; không dùng test/VT113/shared database. Không xóa/reset dữ liệu cũ. Sao chép backend/.env.example thành .env, đặt DATABASE_URL đúng cluster. Tạo OIDC_COOKIE_KEYS, OIDC_ADAPTER_KEY và MFA_CODE_PEPPER bằng ba giá trị32byte hex riêng, giữ ổn định qua restart. Bật mock/demo MFA chỉ cho demo. Không log/chia sẻ khóa hoặc mật khẩu.
4. Profile cố định: issuer/backend http://localhost:3000, React http://localhost:5173, callback /callback, client app04-react-demo, resource http://localhost:3000/api. Frontend/.env.example chỉ mô tả cấu hình đã nhúng lúc build; đổi .env sau giải nén không đổi bundle. Backend NODE_ENV=development; production guard giữ nguyên.
5. Trong backend, bật APP04_ALLOW_DEV_MIGRATIONS=1 chỉ khi đã xác nhận URL rồi `npm run db:status`, `npm run db:deploy` qua wrapper; xóa opt-in sau đó. PowerShell đặt `$env:APP04_ALLOW_DEV_MIGRATIONS='1'`, sau cùng `Remove-Item Env:APP04_ALLOW_DEV_MIGRATIONS`. Database mới status có thể exit1 do pending migrations; phải đọc trạng thái và xác minh DB trước deploy. Không dùng reset/db push/db execute hoặc CLI override. Không tự seed password; tạo tài khoản qua UI/API.
6. Chạy `npm start` trong backend. Terminal khác tại gốc gói chạy `node deployment/static-server.mjs`. Không Vite dev/preview; không dừng process lạ khi port bận. Mở http://localhost:5173, kiểm backend /health và /.well-known/openid-configuration.
7. Test registration, Login/MFA đúng-sai, consent đồng ý/từ chối, callback, Dashboard/API. Để thử refresh theo contract, sửa expires_at trong sessionStorage thành quá khứ rồi reload (không xóa access_token, không sao chép token). Logout cả Yes và Stay signed in, reload/Back/Forward/direct dashboard không phục hồi dữ liệu bảo vệ; API không Bearer trả401. Chỉ ghi PASS khi đã thực hiện.
8. Dừng bằng Ctrl+C đúng hai terminal. PostgreSQL chỉ dừng cluster demo do mình sở hữu, giữ dữ liệu. Nâng phiên bản cần backup/review migrations; không mặc định rollback app đồng nghĩa rollback schema.

## Thiết kế và giới hạn

Chỉ demo localhost, không production-ready/public hosting. Delivery giữ nguyên5jobCI, PR chạy verification cùng pipeline không upload, main push mới có thể publication với tất cả completed/success; kiểm REST jobs theo run attempt để bảo đảm đủ cả UTC/Asia-Bangkok, API lỗi thì fail closed. Không publish khi thiếu/skipped/cancelled/failure. Checkout đúng github.sha, retention14ngày, không GitHub Release.

Allowlist chỉ backend dist/src, manifests/locks, schema/migrations/Prisma wrappers cần thiết, frontend dist, mẫu cấu hình, static server và tài liệu. Không node_modules, source checkout, data, fixtures, logs, .env thực tế hoặc credentials. Hai Gitleaks scans trên staging và extracted package trước upload. Manifest có provenance local/PR/release,sourceDirty/sourceChanges,SHA/run/attempt/runtime/profile và SHA256 payload; checksums.sha256 bao gồm manifest, không tự hash chính nó.

Linux delivery chạy artifact giải nén ngoài checkout: npm ci, migration trên owned PostgreSQL, compiled backend/static frontend và Chrome thật. Fixtures do source harness quản lý, không nằm trong artifact. Local Windows giữ demo nguyên trạng: E2E profile cố định BLOCKED nếu3000/5173 đang bận. Linux CI và browser chưa chạy phải ghi NOT RUN. Không dùng evidence cũ hoặc source E2E thay cho artifact E2E.
