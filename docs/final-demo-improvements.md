# Final demo improvements — spec and verification scope

Baseline triển khai ban đầu: `57c4da325da69fc9890331a57d17441b40a7314c`. Branch: `feat/final-demo-improvements`. Tại snapshot ban đầu chưa nhập PR #40. Sau khi PR #40 merge, branch đã merge main `a6d37929d6f42844b1a8b7cacf0e59f68cca12e1` bằng merge commit local `3d8e92b1a50882f63ec8f90312c7d1932fef0ad5`. Evidence trước tích hợp vẫn chỉ áp dụng cho snapshot lịch sử tương ứng; không kết luận nghiệm thu M3/M4.

## DEMO-01

- React chỉ liên kết `/register` trên configured Identity Server. Không nhận password trong React. Giữ URL root này vì `readConfig()` chỉ chấp nhận issuer `http://localhost:PORT` với pathname `/`, không hỗ trợ path prefix; không mở rộng contract cấu hình trong PR này.
- Form Identity Server: email, password 8–128, confirmation, validation cùng quy tắc backend, pending guard, timeout, thông báo lỗi cố định, success và đường về React để Login.
- JSON API không đổi shape/status; Argon2id/schema không đổi. Browser same-origin được phép mà không cấp thêm CORS origin/header; origin lạ vẫn bị chặn. CSRF/binding/MFA của interaction giữ nguyên.
- Không auto login hoặc bỏ qua OIDC/MFA sau đăng ký. Không dùng return URL do người dùng cung cấp.

## DEMO-02

Source `oidc-provider@9.12.2` ném SessionNotFound khi interaction cookie/artifact/session không còn hợp lệ. Middleware cũ coi mọi status 400 là INVALID_JSON, làm lỗi interaction bị mô tả sai. Chỉ lỗi parser `entity.parse.failed` nhận mã `INVALID_JSON`; các lỗi status 400 khác trả `400 BAD_REQUEST` với thông báo cố định, lỗi server thực sự vẫn trả `500 INTERNAL_ERROR`. SessionNotFound ở interaction được xử lý bằng trang phục hồi cố định/no-store, không lộ lý do cookie hoặc UID.

Native POST navigation trả HTML MFA/error tạo history của form, nên browser có thể đòi resubmit hoặc ERR_CACHE_MISS khi Back/Forward. Form mới gửi bằng fetch, giữ CSRF và browser binding; completion redirect hợp lệ của Provider được chuyển thành JSON chỉ cho transport này rồi browser navigate bằng GET. Không sửa Provider configuration, adapter hoặc token policy. Native clients giữ hành vi cũ; expired native browser POST chấp nhận HTML dùng 303 tới GET phục hồi; expired enhanced POST trả HTML 400. GET action URL cũ chuyển về GET interaction có kiểm tra binding.

Lỗi transport/server/CSRF không tự bị coi là interaction hết hạn: giao diện hiển thị thông báo cố định theo nhóm lỗi và link GET tải lại biểu mẫu, không tự retry POST hoặc phản chiếu chi tiết lỗi. HTML recovery do server trả cho interaction hết hạn vẫn được giữ. Browser test giữ JS Back/Forward và burst, đồng thời chọn các entry Provider đã có bằng Chrome history API vì script traversal có thể bỏ qua entry. Phải xác minh document Provider thực sự tải và được kiểm tra trước đối chứng điều hướng trực tiếp tới URL interaction cũ; không tạo entry giả hoặc dùng đối chứng đó để thay coverage history.

Không xóa được history cũ, không hứa loại bỏ mọi cache/resubmit UI do browser quản lý. Không khẳng định từng ERR_CACHE_MISS lịch sử có cùng nguyên nhân nếu chưa có trace gốc. Kiểm thử mới phải ghi Network status/method theo nhóm, không ghi URL query/UID, body, header hoặc secret.

## Test-first / acceptance

RED trước triển khai: `demo-pages.test.ts` 4 tests, 3 FAIL/1 PASS: trang đăng ký chưa có, expired GET còn INVALID_JSON, expired browser POST chưa có recovery; malformed JSON API vẫn PASS. GREEN phải kiểm tra lại đúng các assertions.

Unit controls cho served registration script kiểm tra input, double submit, HTTP 400/409/500, network exception, password clearing. Các transport giả lập này chỉ là unit tests, không được gọi HTTP E2E.

Browser thật trên PostgreSQL harness riêng: đăng ký qua UI HTTP 201/DB, duplicate HTTP 409, confirm validation, MFA/Consent, verified profile, refresh AT/RT rotation, revoked refresh fail closed, hai logout choices, reload/history/burst/oldURL và no stale data. Ảnh registration desktop/mobile, success và dashboard đã che định danh; không chụp MFA hoặc session storage. Regression đầy đủ hai timezone, frontend, safety/fixtures/headers/schema diff/cleanup, audit/scans được ghi riêng trong báo cáo bàn giao theo snapshot đã chạy. Không gán PASS cho bước chưa chạy.

Ở snapshot triển khai ban đầu, PR #40 có security regressions chưa merge. Main tích hợp nêu trên đã chứa các regression đó; kết quả chạy lại trên snapshot tích hợp phải được ghi riêng, không thay thế evidence lịch sử. REFRESH-F02 giữ OPEN — TEST ASSUMPTION CORRECTED; HISTORICAL FAILURE CAUSE UNCONFIRMED theo quyết định trưởng nhóm, không tự chuyển RESOLVED.
