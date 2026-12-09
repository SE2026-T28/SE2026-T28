# M4-OIDC (O6) — checklist tái kiểm chứng của Quang

Phạm vi: M4-OIDC/O6 sau khi PR #27 được merge vào `main` tại `680da7fe02823127c857f9758f2f267e4062cb0e`. Mỗi lần nghiệm thu phải ghi **HEAD SHA**, môi trường và kết quả chạy mới; số liệu trước merge chỉ là bằng chứng lịch sử. Các issue M4 của Authentication, React và Security có owner riêng.

## Cài và chạy demo local

1. Dùng Node.js 24.22.0, PostgreSQL local riêng và npm. Trong `identity-server/`, sao chép `.env.example` thành `.env`. Tạo một giá trị ngẫu nhiên 32 byte hex riêng cho từng biến `OIDC_COOKIE_KEYS`, `OIDC_ADAPTER_KEY`, `MFA_CODE_PEPPER` bằng lệnh `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. `readConfig` kiểm cookie key khác adapter key; MFA pepper tách khỏi hai khóa đó theo quy tắc vận hành, chưa có kiểm tra tự động. Không đưa `.env` hay giá trị khóa vào commit/log. Giữ các khóa này ổn định qua restart; nếu đổi adapter key, dữ liệu OIDC đã mã hóa trước đó không đọc được.
2. Đặt `DATABASE_URL` tới database local do mình sở hữu. Chạy `npm ci`, `npm run db:generate`, `npm run db:deploy`, `npm run build`, `npm start`. `db:deploy` áp dụng cả các migration OIDC, audit và MFA; chỉ thực hiện trên database đã chọn rõ. `NODE_ENV=production` hiện bị từ chối vì chưa cấu hình signing keys production.
3. Trong `client-demo/`, sao chép `.env.example` thành `.env`, chạy `npm ci && npm run dev`. Mở `http://localhost:5173`; issuer mặc định `http://localhost:3000`. Phải thống nhất `client_id=app04-react-demo`, callback `/callback`, post-logout `/`, `resource=http://localhost:3000/api`, scopes `openid profile email api:read offline_access`. Không đặt client secret trong React. `MFA_DEMO_CODE_ENABLED=true` chỉ dành cho local/test và hiển thị mã mock trên form.
4. Thử Discovery, đăng ký user theo hướng dẫn A1, đăng nhập → MFA → consent → callback → Protected API → refresh/revoke → RP logout. Sau logout, Access Token cùng Grant phải bị API từ chối. Nếu browser bỏ dở trang xác nhận logout hoặc chỉ logout cục bộ khi Provider không truy cập được, không được coi là đã thu hồi token phía server.

## Ma trận kiểm chứng O6

| Yêu cầu | Test/harness hiện có | Điều phải quan sát |
| --- | --- | --- |
| Discovery, issuer, client, redirect, PKCE S256 | `identity-server/test/discovery.test.ts`, `oidc-flow.test.ts`, `client-demo/src/m3.test.ts` | Metadata khớp config; code thiếu/sai verifier hoặc dùng lại bị từ chối; callback client xác minh ID Token. |
| PostgreSQL adapter, expiry, cleanup, restart | `oidc-adapter.test.ts`, `m3-token-lifecycle.test.ts`; `test:isolated` deploy migration 2 lần và `db:diff` | Artifact tồn tại qua Provider restart; expired/revoked không dùng lại; schema diff rỗng, fixture sạch. |
| Resource token, refresh rotation và concurrency | `m3-token-lifecycle.test.ts` | Audience/scope đúng; RT cũ không dùng lại; hai refresh đồng thời chỉ một request thắng. |
| Revocation và RP logout | `m3-token-lifecycle.test.ts`, `m3-f04-late-refresh-logout.test.ts` | AT/RT cùng Grant bị vô hiệu hóa theo policy; Provider session kết thúc; token đến muộn không hồi sinh Grant sau completed logout. |
| Password → MFA → Provider | `m3-mfa-provider-flow.test.ts` | Password đơn lẻ không cấp code/token khi mock MFA bật; MFA thành công mới hoàn tất interaction. |
| Browser tích hợp | `M3_BROWSER_E2E=1 npm run test:isolated -- --driver=docker` | Chrome thực chạy login → MFA → callback → profile → revoke → RP logout; browser-only evidence tách khỏi unit/integration. |

Lệnh tái kiểm chứng chuẩn từ `identity-server/`: `npm run test:isolated -- --driver=docker`. Harness tự tạo PostgreSQL 17.11 cô lập, kiểm tra định danh/đường dẫn dữ liệu trước migration, chạy DB safety, build, backend, fixture song song, security headers rồi dọn database do nó sở hữu. Trước browser E2E, chạy `npm ci && npm test && npm run build` trong `client-demo/`; sau đó bật `M3_BROWSER_E2E=1 npm run test:isolated -- --driver=docker` trên POSIX hoặc `$env:M3_BROWSER_E2E='1'; npm run test:isolated -- --driver=docker` trên PowerShell. Mặc định browser script tìm `/usr/bin/google-chrome`; nếu Chrome/Chromium ở chỗ khác, đặt `M3_CHROME_PATH` thành đường dẫn executable (PowerShell: `$env:M3_CHROME_PATH='C:\Program Files\Google\Chrome\Application\chrome.exe'`). Ghi PASS/FAIL/SKIP/NOT RUN riêng; không coi số liệu từ SHA khác là kết quả của HEAD hiện tại.

## Rà soát cấu hình và giới hạn

- `src/config.ts` chỉ nhận URL local, bắt buộc issuer bằng `http://localhost:PORT`, kiểm CORS/redirect cùng origin, `openid`, key format và tách cookie/adapter key. `src/app.ts` quyết định client, scopes, resource, TTL và session-bound token. Đổi những giá trị này phải cập nhật React, test và hợp đồng `docs/m3-token-logout-contract.md` cùng lúc.
- Access Token có TTL 300 giây; RT rotation dùng TTL 3600 giây mỗi token và có thể kéo dài theo phiên Provider, chưa có absolute lifetime. `expiresWithSession` buộc token hết hiệu lực khi session kết thúc. Không hứa server-side revoke nếu chỉ `local_only` hoặc người dùng bỏ dở xác nhận logout.
- Signing keys development chặn production. Audit M3 là best-effort/fail-open, retention 30 ngày bằng thao tác thủ công và quyền đọc DB do deployment quản lý; chưa có durable queue hoặc tự động cleanup. `oidc_revoked_grants` tombstone chưa có TTL an toàn. Đây là các giới hạn phải ghi trong bàn giao, không tự đánh dấu đã xử lý.

## Bằng chứng cần đính kèm khi chốt O6

Ghi commit SHA, Node/PostgreSQL versions, lệnh, số PASS/FAIL/SKIP, `db:diff`, fixture residue, CI URL, và browser E2E nếu chạy. Secret, password, mã MFA, raw token/code/cookie không được đưa vào evidence. Bằng chứng test trên `main` xác nhận bản demo tích hợp; tiêu chí thành viên khác tự cài/chạy theo README vẫn cần người khác xác nhận trước khi đóng issue #35.

### Lần chạy local 02/12/2026 (giờ New York)

- Baseline code PR #27: `bf84f82eba8278866b7f58ad37eaba6d96a7170e`. Các thay đổi trong lần chạy này gồm tài liệu/cấu hình mẫu và lockfile React `ws` 8.22.0 → 8.23.1; logic OIDC không đổi.
- Node 24.22.0; Docker PostgreSQL 17.11 do harness tạo. `npm run test:isolated -- --driver=docker`: backend 246/246, DB safety 7/7, fixture song song 11/11 mỗi lượt, headers 2/2 PASS; `db:diff` báo `No difference detected`; users còn lại 0; container được dừng. Lần chạy lại với `M3_BROWSER_E2E=1` cũng PASS cùng các bước backend, và Chrome báo `password→MFA→consent→callback→profile→revoke→RP logout; same AT 401`.
- `client-demo`: sau `npm ci`, Vitest 187/187 và build PASS. `npm audit --audit-level=high` phát hiện `ws` 8.22.0 (GHSA-37g9-w4hg-h9qr); cập nhật duy nhất lockfile lên 8.23.1, chạy lại `npm ci`, Vitest 187/187, build PASS và audit 0 vulnerabilities. Một lần gọi audit gặp lỗi endpoint npm tạm thời; lần chạy lại thành công. Chưa thay đổi dependency major.
- Bằng chứng local này không thay thế CI trên commit sau khi push hoặc review/merge của nhóm. Browser E2E chỉ chạy Chrome, chưa chứng minh các browser khác hay vận hành production.

### Re-review MFA test isolation 08/12/2026 (giờ New York)

Review PR #27 phát hiện `mfa-service.test.ts` còn một ca dùng đồng hồ giả tiến lên ~5 phút. `verifyPendingChallenge` chạy cleanup toàn cục theo đồng hồ đó, nên có thể làm hết hạn challenge của test file khác trên cùng database. Fixture mới chỉ lùi `created_at` và `expires_at` của chính row này, giữ constraint `expires_at > created_at`; service dùng đồng hồ thật. Thử nghiệm đầu tiên chỉ lùi `expires_at` đã FAIL đúng constraint `mfa_challenges_expiry_check` (245/246), được sửa trước khi push. Sau sửa, **hai lượt liên tiếp** `npm run test:isolated -- --driver=docker` trên Node 24.22.0 + PostgreSQL 17.11 đều PASS backend 246/246, DB safety 7/7, fixture song song 11/11 ×2, headers 2/2, schema diff rỗng, users=0 và dọn owned database thành công. Đây là bằng chứng giảm nguy cơ flaky, không phải chứng minh tuyệt đối mọi lịch thực thi.

### Nghiệm thu lại trên `main` 09/12/2026 (giờ New York)

- Commit merge PR #27: `680da7fe02823127c857f9758f2f267e4062cb0e`. CI push [run 48288800922](https://github.com/SE2026-T28/SE2026-T28/actions/runs/48288800922) SUCCESS 4/4 (`secrets`, `applications`, `frontend`, `backend`).
- Node 24.22.0, Docker PostgreSQL 17.11 cô lập. Từ `identity-server/`, `M3_BROWSER_E2E=1 npm run test:isolated -- --driver=docker`: backend 246/246, DB safety 7/7, fixture song song 11/11 mỗi lượt, headers 2/2 PASS; `db:diff` `No difference detected`; users còn lại 0 và owned DB dừng. Chrome E2E PASS password → MFA → consent → callback → profile → revoke → RP logout; cùng Access Token trả 401 sau logout.
- Từ `client-demo/`, `npm ci`, `npm test` 187/187 PASS, `npm run build` PASS, `npm audit --audit-level=high` báo 0 vulnerabilities. Không chạy browser khác Chrome, không kiểm chứng triển khai production.
- Issue #35 còn chờ một thành viên khác cài và chạy theo README để xác nhận tính tái lập độc lập; các giới hạn production ở phần trên vẫn giữ nguyên.
