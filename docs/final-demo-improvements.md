# Final demo improvements — spec and verification scope

Baseline main: `57c4da325da69fc9890331a57d17441b40a7314c`. Branch: `feat/final-demo-improvements`. Không nhập commit của PR40; không kết luận nghiệm thu M3/M4.

## DEMO-01

- React chỉ liên kết `/register` trên configured Identity Server. Không nhận password trong React.
- Form Identity Server: email, password8–128, confirmation, validation cùng quy tắc backend, pending guard, timeout, thông báo lỗi cố định, success và đường về React để Login.
- JSON API không đổi shape/status; Argon2id/schema không đổi. Browser same-origin được phép mà không cấp thêm CORS origin/header; origin lạ vẫn bị chặn. CSRF/binding/MFA của interaction giữ nguyên.
- Không auto login hoặc bỏ qua OIDC/MFA sau đăng ký. Không dùng return URL do người dùng cung cấp.

## DEMO-02

Source `oidc-provider@9.12.2` ném SessionNotFound khi interaction cookie/artifact/session không còn hợp lệ. Middleware cũ coi mọi status400 là INVALID_JSON, làm lỗi interaction bị mô tả sai. Chỉ lỗi parser `entity.parse.failed` còn nhận mã INVALID_JSON; SessionNotFound ở interaction được xử lý bằng trang phục hồi cố định/no-store, không lộ lý do cookie hoặc UID.

Native POST navigation trả HTML MFA/error tạo history của form, nên browser có thể đòi resubmit hoặc ERR_CACHE_MISS khi Back/Forward. Form mới gửi bằng fetch, giữ CSRF và browser binding; completion redirect hợp lệ của Provider được chuyển thành JSON chỉ cho transport này rồi browser navigate bằng GET. Không sửa Provider configuration, adapter hoặc token policy. Native clients giữ hành vi cũ; expired native browser POST chấp nhận HTML dùng303 tới GET phục hồi; expired enhanced POST trả HTML400. GET action URL cũ chuyển về GET interaction có kiểm tra binding.

Không xóa được history cũ, không hứa loại bỏ mọi cache/resubmit UI do browser quản lý. Không khẳng định từng ERR_CACHE_MISS lịch sử có cùng nguyên nhân nếu chưa có trace gốc. Kiểm thử mới phải ghi Network status/method theo nhóm, không ghi URL query/UID, body, header hoặc secret.

## Test-first / acceptance

RED trước triển khai: `demo-pages.test.ts`4 tests,3FAIL/1PASS: trang đăng ký chưa có, expired GET còn INVALID_JSON, expired browser POST chưa có recovery; malformed JSON API vẫn PASS. GREEN phải kiểm tra lại đúng các assertions.

Unit controls cho served registration script kiểm tra input, double submit, HTTP400/409/500, network exception, password clearing. Các transport giả lập này chỉ là unit tests, không được gọi HTTP E2E.

Browser thật trên PostgreSQL harness riêng: đăng ký qua UI201/DB, duplicate409, confirm validation, MFA/Consent, verified profile, refresh AT/RT rotation, revoked refresh fail closed, hai logout choices, reload/history/burst/oldURL và no stale data. Ảnh registration desktop/mobile, success và dashboard đã che định danh; không chụp MFA hoặc session storage. Regression đầy đủ hai timezone, frontend, safety/fixtures/headers/schema diff/cleanup, audit/scans được ghi riêng trong báo cáo bàn giao theo snapshot đã chạy. Không gán PASS cho bước chưa chạy.

PR40 có security regressions chưa merge; cần regression trên main cuối sau khi hai PR được tích hợp. REFRESH-F02 vẫn theo hồ sơ của owner/trưởng nhóm, không tự chuyển RESOLVED.
