# APP-04 — triển khai artifact demo localhost

## Tải, xác minh và triển khai

1. Tải artifact từ delivery SUCCESS trên main, đúng SHA/run/attempt. Giải nén GitHub ZIP, đối chiếu SHA256 tar.gz với file .sha256 (Windows Get-FileHash; Linux sha256sum -c). Giải nén tar.gz vào thư mục mới ngoài repository. Kiểm từng file bằng checksums.sha256 và inventory trong release-manifest.json. Từ chối thiếu/thừa file hoặc digest sai; checksum không phải chữ ký độc lập.
2. Cài Node.js 24.22.0/npm11.19.1 và PostgreSQL 17.11. Cần npm registry, không offline. Trong backend chạy `npm ci --include=dev` (Prisma CLI cần cho migration); không cần npm install frontend, Vite hoặc build từ source. Generated Prisma JS đã ở dist/src/generated/prisma; không regenerate tại máy đích.
3. Tạo cluster PostgreSQL local riêng, user và database `app04` do bạn sở hữu; không dùng test/VT113/shared database. Không xóa/reset dữ liệu cũ. Sao chép backend/.env.example thành .env, đặt DATABASE_URL đúng cluster. Tạo OIDC_COOKIE_KEYS, OIDC_ADAPTER_KEY và MFA_CODE_PEPPER bằng ba giá trị 32 byte hex riêng, giữ ổn định qua restart. Bật mock/demo MFA chỉ cho demo. Không log/chia sẻ khóa hoặc mật khẩu.
4. Profile cố định: issuer/backend http://localhost:3000, React http://localhost:5173, callback /callback, client app04-react-demo, resource http://localhost:3000/api. Frontend/.env.example chỉ mô tả cấu hình đã nhúng lúc build; đổi .env sau giải nén không đổi bundle. Backend NODE_ENV=development; production guard giữ nguyên.
5. Trong backend, bật APP04_ALLOW_DEV_MIGRATIONS=1 chỉ khi đã xác nhận URL rồi `npm run db:status`, `npm run db:deploy` qua wrapper; xóa opt-in sau đó. PowerShell đặt `$env:APP04_ALLOW_DEV_MIGRATIONS='1'`, sau cùng `Remove-Item Env:APP04_ALLOW_DEV_MIGRATIONS`. Database mới status có thể exit1 do pending migrations; phải đọc trạng thái và xác minh DB trước deploy. Không dùng reset/db push/db execute hoặc CLI override. Không tự seed password; tạo tài khoản qua UI/API.
6. Chạy `npm start` trong backend. Terminal khác tại gốc gói chạy `node deployment/static-server.mjs`. Không Vite dev/preview; không dừng process lạ khi port bận. Mở http://localhost:5173, kiểm backend /health và /.well-known/openid-configuration.
7. Test registration, Login/MFA đúng-sai, consent đồng ý/từ chối, callback, Dashboard/API. Để thử refresh theo contract, sửa expires_at trong sessionStorage thành quá khứ rồi reload (không xóa access_token, không sao chép token). Logout cả Yes và Stay signed in, reload/Back/Forward/direct dashboard không phục hồi dữ liệu bảo vệ; API không Bearer trả 401. Chỉ ghi PASS khi đã thực hiện.
8. Dừng bằng Ctrl+C đúng hai terminal. PostgreSQL chỉ dừng cluster demo do mình sở hữu, giữ dữ liệu. Nâng phiên bản cần backup/review migrations; không mặc định rollback app đồng nghĩa rollback schema.

## Lưu ý vận hành CI

Chỉ tải release từ push/main với delivery hoàn tất thành công. PR verification không upload release. Gate đòi đủ năm job CI của cùng run attempt; nếu Re-run failed jobs không cung cấp đủ bằng chứng, chọn Re-run all jobs. Không dùng artifact local-candidate làm release chính thức.

Static server có CSP cho profile localhost cố định, chống framing và Referrer-Policy. Không đổi issuer/cổng trong bundle sau triển khai. Đây là demo localhost, không phải production deployment.
