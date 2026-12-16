# APP-04 Identity Server — integrated M3 demo

Nền TypeScript + Express + `oidc-provider` cho OIDC Discovery, login/consent, PostgreSQL persistence, refresh, revocation và RP logout. Nhánh tích hợp của PR #27 đã nối Authentication, mock MFA, Protected API, audit và React demo. Đây là bản demo local/test; xem [checklist M4-OIDC](../docs/m4-oidc-quang.md) để chạy lại và phân biệt bằng chứng với giới hạn còn lại.

## Chạy local

### Giao diện tài khoản

Sau khi backend và React chạy, mở React rồi chọn **Đăng ký**, hoặc mở `http://localhost:3000/register`. Form đăng ký gửi JSON đến API hiện có trên **cùng origin Identity Server**, chỉ gồm `email` và `password`; xác nhận mật khẩu là kiểm tra UI. Quy tắc chuẩn hóa email, mật khẩu 8–128 ký tự, Argon2id và lỗi email trùng không đổi. Thành công không đăng nhập tự động: quay về React, Login, MFA mock và Consent như bình thường. Cần JavaScript; không nhập credential vào URL.

Registration API vẫn giữ CORS origin của React. Request từ trang Identity Server cùng origin không cần và không được cấp thêm CORS header. Không thêm origin bên ngoài, không tắt CSRF của interaction hoặc browser binding của MFA.

Login/MFA/Consent dùng asset `self` và submit bằng fetch với CSRF hiện có. Provider vẫn hoàn tất interaction theo API của thư viện; lớp trình bày chuyển redirect `/auth/...` thành navigation GET, không đổi token policy. Native HTTP clients giữ response giao thức cũ; browser có thể dùng fallback khi không có JavaScript. Interaction cũ/hết hạn có trang phục hồi; lỗi thiếu binding UID vẫn bị từ chối, không tạo lại session.

Yêu cầu Node.js **24.22.0** và npm đi kèm. Tại thư mục gốc repo:

```bash
nvm install
nvm use
node --version  # phải là v24.22.0
cd identity-server
cp .env.example .env
# Tạo ba giá trị ngẫu nhiên 32 byte hex riêng cho cookie, adapter và MFA:
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
# Điền OIDC_COOKIE_KEYS, OIDC_ADAPTER_KEY và MFA_CODE_PEPPER vào .env.
# readConfig kiểm cookie khác adapter; việc tách MFA pepper là quy tắc vận hành.
# Chỉ dùng database local `app04` do bạn sở hữu; tạo database trước khi deploy.
npm ci
npm run db:generate
# Generated Prisma Client được commit: lệnh sau phải không có diff.
git diff --exit-code -- src/generated/prisma
# Kiểm tra migration trước, rồi chủ động opt-in cho database local này.
APP04_ALLOW_DEV_MIGRATIONS=1 npm run db:status
APP04_ALLOW_DEV_MIGRATIONS=1 npm run db:deploy
npm run build
npm start
```

Nếu máy chưa có `nvm`, cài Node.js 24.22.0 bằng cách khác rồi kiểm tra `node --version`. Node.js dùng `--env-file` để đọc `.env`; không cần Python `venv`. `node_modules`, `dist` và `.env` được Git bỏ qua.

`db:generate` chỉ tạo client, không kết nối database; nếu `git diff` báo thay đổi ở `src/generated/prisma`, kiểm tra phiên bản Prisma/Node và schema trước khi tiếp tục. Không tự đưa generated drift vào commit. `db:status`/`db:deploy` bị chặn nếu thiếu `APP04_ALLOW_DEV_MIGRATIONS=1`, URL không trỏ đến PostgreSQL local database `app04`, hoặc `NODE_ENV=production`. Đây là opt-in cho **development**, không phải lệnh deploy production. Trên PowerShell, đặt `$env:APP04_ALLOW_DEV_MIGRATIONS='1'` trước hai lệnh rồi `Remove-Item Env:APP04_ALLOW_DEV_MIGRATIONS` sau khi chạy. Harness `test:isolated` dùng database riêng `app04_test` với bằng chứng sở hữu và không cần opt-in này.

Trên database mới, `db:status` có thể trả exit code 1 khi migration chưa được áp dụng; đây là trạng thái cần deploy, không phải lý do bỏ qua bước `db:deploy`. Sau `db:generate` trên Windows với `core.autocrlf=true`, dùng exit code của `git diff --exit-code -- src/generated/prisma` để kiểm drift nội dung; `git status` có thể chỉ báo khác ký tự xuống dòng.

Nếu terminal đã mở từ trước khi cài `nvm` và vẫn hiện Node 12, chạy `source ~/.nvm/nvm.sh && nvm use` ngay trong terminal đó (ở thư mục repo hoặc `identity-server`), sau đó kiểm tra lại `node --version` và `which node`. Các lệnh build/start sẽ dừng sớm với thông báo rõ ràng nếu Node không đúng phiên bản.

Mở terminal khác để kiểm tra Discovery:

```bash
curl -fsS http://localhost:3000/.well-known/openid-configuration
```

Kết quả phải có `issuer` bằng `http://localhost:3000`, cùng `authorization_endpoint`, `token_endpoint`, `jwks_uri` và `code_challenge_methods_supported` có `S256`. Harness `npm run test:isolated -- --driver=docker` tự động kiểm tra các trường này. Endpoint chính xác được lấy từ JSON Discovery, không tự đặt path trong client.

## Contract local cho nhóm

| Mục | Giá trị |
| --- | --- |
| Issuer | `http://localhost:3000` |
| Public `client_id` | `app04-react-demo` |
| Redirect URI | `http://localhost:5173/callback` |
| Post-logout URI | `http://localhost:5173/` |
| Scopes | `openid profile email` |
| CORS origin | `http://localhost:5173` |

M3 thêm `api:read offline_access`, `resource` mặc định local là `http://localhost:3000/api`, Access Token 300 giây và Refresh Token 3600 giây. Client phải gửi `resource` trong authorization, code exchange và refresh, đồng thời yêu cầu consent rõ ràng khi xin `offline_access`. Xem [hợp đồng M3](../docs/m3-token-logout-contract.md) để nối React và protected API. Token gắn với phiên Provider (`expiresWithSession: () => true`); hoàn tất RP logout thu hồi grant của client. **Bắt buộc** cấu hình `OIDC_COOKIE_KEYS` (một hoặc nhiều khóa 32 byte hex, phân cách dấu phẩy) và `OIDC_ADAPTER_KEY` (khóa 32 byte hex khác) trước khi chạy server; server từ chối khởi động nếu thiếu. Giữ ổn định cả hai khóa qua restart. Không commit các khóa này.

React client không có `client_secret`. Mỗi máy có thể sửa `.env` local, nhưng issuer, port và các URL client phải khớp nhau. Nếu TV3 đổi callback/origin, cập nhật cả provider, client và tài liệu trong cùng thay đổi.

## Giới hạn vận hành

Prisma runtime khởi tạo **mỗi connection** với session `TimeZone=UTC`, kể cả khi PostgreSQL server mặc định là `Asia/Bangkok`. Startup options do ứng dụng quản lý; `DATABASE_URL` có tham số `options` bị từ chối bằng lỗi cố định để tránh ghi đè cấu hình này. Không đặt `options` trong URL; các thiết lập kết nối/SSL khác được giữ nguyên. Không cần đổi timezone hệ thống, kiểu cột hoặc migration.

Thay đổi session timezone không sửa epoch đã ghi trước đó. Dữ liệu tạo bằng Node Date dưới session non-UTC có thể khác dữ liệu từ SQL `CURRENT_TIMESTAMP`; **không UPDATE hàng loạt cộng/trừ 7 giờ**. Trước rollout trên DB đã có dữ liệu cần owner/DBA review nguồn ghi, timestamps, phiên đang hoạt động và backup; hotfix không backfill, reset MFA, xóa token/tombstone hoặc UPDATE audit. Demo đang chạy giữ nguyên cho tới khi có quyết định vận hành riêng.

Server dùng PostgreSQL adapter cho OIDC artifacts; payload được mã hóa AES-256-GCM, các lookup ID/index được hash. Signing keys mặc định của `oidc-provider` vẫn chỉ dành cho phát triển; server từ chối `NODE_ENV=production` đến khi có quản lý khóa ký riêng. Giao diện đăng nhập thử nghiệm mặc định của Provider đã tắt. Row artifact hết hạn được dọn mỗi giờ khi server chạy. **Tombstone grant đã thu hồi chưa được tự động dọn:** mỗi grant chỉ tạo một row, nhưng số row tăng theo số grant bị thu hồi. Giữ lại để chặn request ghi token đến muộn; theo dõi `COUNT(*)` và `pg_total_relation_size('oidc_revoked_grants')` khi vận hành. Chỉ triển khai TTL cleanup sau khi nhóm chốt giới hạn thời gian xử lý request và chứng minh không còn khả năng ghi trễ; xóa thủ công khi chưa có bằng chứng này có thể làm sống lại grant.

## Kiểm thử và chạy toàn hệ thống

Để kiểm chứng runtime UTC độc lập với server default, chạy nguyên harness trên hai **database test mới riêng** (không chạy trên database demo):

```powershell
npm.cmd run test:isolated -- --driver=native --timezone=UTC
npm.cmd run test:isolated -- --driver=native --timezone=Asia/Bangkok
```

`--timezone` chỉ chấp nhận `UTC` hoặc `Asia/Bangkok`; cũng dùng được với `--driver=docker`. Harness xác nhận live server timezone và vẫn giữ toàn bộ ownership proof, migration, fixture, headers và cleanup gates. Prisma session phải UTC trong cả hai lượt. Browser E2E vẫn opt-in và cần cổng 5173 trống; không tự dừng demo hay tiến trình của người khác để chạy test.

Không chạy `npm test` trực tiếp với database phát triển. Trong `identity-server/`, chạy `npm run test:isolated -- --driver=docker`: harness tự tạo PostgreSQL 17.11 riêng, kiểm định danh server, deploy migration, so schema, chạy backend/security tests và dọn fixture. Để chạy Chrome E2E, trước tiên chạy `npm ci && npm test && npm run build` trong `client-demo/`, rồi quay lại `identity-server/` chạy `M3_BROWSER_E2E=1 npm run test:isolated -- --driver=docker` (PowerShell: `$env:M3_BROWSER_E2E='1'; npm run test:isolated -- --driver=docker`). Browser script mặc định dùng `/usr/bin/google-chrome`; đặt `M3_CHROME_PATH` tới Chrome/Chromium executable khi đường dẫn khác (PowerShell: `$env:M3_CHROME_PATH='C:\Program Files\Google\Chrome\Application\chrome.exe'`). Cần Chrome/Chromium và các dependency browser có sẵn; kết quả browser không được suy ra từ unit tests. Xem [hướng dẫn M4](../docs/m4-oidc-quang.md) để ghi SHA và kết quả nghiệm thu.

Trên Windows không có Docker, dùng `npm run test:isolated -- --driver=native` với PostgreSQL 17.11 trong `C:/Program Files/PostgreSQL/17/bin`, hoặc đặt `S3_POSTGRES_BIN` tới thư mục binary khác. Trước browser E2E, tắt `npm run dev` của `client-demo` đang chạy trên cổng 5173 để harness khởi động đúng Vite của nó; không tự dừng tiến trình của người khác.

Nếu thiếu biến môi trường hoặc issuer/origin không khớp, server dừng với thông báo cấu hình. `.env.example` chỉ chứa giá trị local mẫu, không chứa secret.

## Interaction M2 và điểm ghép A2–A3

Provider redirect browser tới `GET /interaction/:uid` khi cần login hoặc consent. Form login gửi `POST /interaction/:uid/login` với `email`, `password`, `csrf`; consent gửi `POST /interaction/:uid/consent` với `allow`, `csrf`. Provider kiểm tra `uid` và prompt bằng `interactionDetails` trước khi xử lý; cookie của interaction phải khớp với `uid`, sau đó mới kiểm token CSRF. Form token tồn tại tối đa 10 phút; login giới hạn 5 lần thất bại cho mỗi interaction và mỗi email trong 15 phút, 20 lần thất bại cho mỗi IP trong 15 phút. Email được băm HMAC với khóa chỉ ở bộ nhớ trước khi lưu trong bộ đếm; không lưu email thô ở đây. Bộ đếm sẽ mất sau restart và chưa được chia sẻ giữa nhiều instance. Nếu chạy nhiều process, mỗi process có bộ đếm độc lập nên các ngưỡng trên không còn là giới hạn toàn hệ thống; cần kho rate limit chung trước khi triển khai nhiều instance.

Một interaction chỉ nhận một POST login đang xử lý tại một thời điểm. POST đồng thời với cùng token nhận `409` trước khi gọi Authentication; sau mật khẩu sai hoặc lỗi service, form còn hạn được mở lại để người dùng thử tiếp. Login thành công xóa form trước khi Provider hoàn tất interaction. Cơ chế giữ trạng thái này cũng ở memory của một process, cùng giới hạn triển khai như rate limit.

`createApp(config, authenticateUser)` nhận hàm `AuthenticateUser` từ `src/interactions/routes.ts`: `(email, password) => Promise<{ id, email } | null>`. `src/server.ts` đã truyền service A2–A3 của Nam: chuẩn hóa email như A1, kiểm Argon2id và trả `null` chung cho email không tồn tại hoặc sai mật khẩu. Nếu tạo app mà không truyền hàm này (ví dụ test Discovery độc lập), login trả 503 và không hoàn tất interaction. Không dùng account giả trong server.

Provider dùng UUID `users.id` làm `accountId`/`sub` và tra user theo ID qua service A2–A3 trong PostgreSQL. Scope `email` có email thật nhưng chưa có `email_verified=true`. Trong Authorization Code flow đã kiểm thử, ID Token mang `sub`/`nonce`; email được lấy qua UserInfo khi scope tương ứng được cấp. React chỉ nên hiển thị email từ claim đã xác minh/cấp hợp lệ.

Public client bắt buộc PKCE; `plain` và thiếu challenge bị từ chối, chỉ dùng S256. Test `test/interactions.test.ts` kiểm tra yêu cầu authorization, CSRF và giới hạn thử độc lập DB. Test `test/oidc-flow.test.ts` dùng PostgreSQL cô lập do harness quản lý, đăng ký user thật qua A1 rồi xác thực Argon2id qua A2–A3 để kiểm tra login, consent, code, ID Token `sub`, UserInfo email và code dùng lại. Test HTTP này chưa chứng minh callback React trong browser; phần đó cần C2.

Helmet CSP cho phép `form-action` tới chính Identity Server và đúng `OIDC_CORS_ORIGIN` đã cấu hình. Chrome kiểm tra toàn bộ chuỗi redirect của form login/consent: nếu chỉ cho `'self'`, bước consent có thể hoàn tất ở Provider nhưng callback sang React bị chặn. Test `test/security-headers.test.ts` giữ ràng buộc origin; smoke test browser cần xác nhận consent → callback sau mỗi lần đổi CSP hoặc redirect URI. Không dùng wildcard cho `form-action`.

OIDC state, grant và session dùng PostgreSQL adapter. Signing keys vẫn là development defaults; production tiếp tục bị chặn. Cookie và adapter keys bắt buộc được cấu hình và phải giữ ổn định qua restart. Không lưu mật khẩu hoặc token vào log.
