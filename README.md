# APP-04 - OIDC Identity Server

## Project Overview

Build an OpenID Connect Identity Server
with a demonstration client application.

## Technology Stack

- Node.js
- TypeScript
- oidc-provider
- Express.js
- React
- PostgreSQL
- Prisma

## Team

SE2026-T28 - 4 members

## Project Structure

- identity-server: OIDC Provider
- client-demo: React Application
- database: Database files
- tests: Automated tests
- docs: Documentation

## Chạy và kiểm chứng bản demo tích hợp

### Demo bằng trình duyệt

1. Dùng Node.js **24.22.0**, PostgreSQL **17.11**. Làm theo README Identity Server để tạo database local, sao chép `.env.example`, tạo các khóa riêng biệt và chạy migration qua wrapper an toàn. Không dùng database demo cho test harness.
2. Backend: `npm ci`, `npm run db:generate`, migration theo hướng dẫn, `npm run build`, `npm start`. Frontend: sao chép `.env.example` thành `.env`, `npm ci`, `npm run dev`.
3. Mở **http://localhost:5173**, chọn **Đăng ký** bên cạnh **Login**. Trang đăng ký thuộc Identity Server; nhập email, mật khẩu 8–128 ký tự và xác nhận khớp. Sau thông báo thành công, chọn **Tiếp tục đăng nhập**, rồi **Login**. Đăng ký không tự tạo phiên đăng nhập.
4. Nhập tài khoản mới, hoàn thành MFA mock bằng mã hiển thị khi chế độ demo local được bật, rồi bấm **Đồng ý** ở màn hình Consent (cấp quyền đã hiển thị cho ứng dụng). Dashboard và Protected API phải có `sub` khớp nhau.
5. Thử refresh theo [hướng dẫn frontend](client-demo/README.md#browser-acceptance-demo). Không sao chép token vào ảnh, chat hoặc log.
6. Logout có hai lựa chọn: kết thúc phiên Identity Server (Login sau phải nhập password/MFA) hoặc Stay signed in (React vẫn đăng xuất, Login sau bỏ password/MFA và đến Consent). Reload/Back/Forward không được khôi phục dữ liệu bảo vệ.
7. Interaction hết hiệu lực có trang phục hồi dẫn về ứng dụng. Form mới dùng `fetch`, không tạo thêm history POST chứa credential. History tạo bởi bản cũ hoặc trình duyệt không chạy JavaScript vẫn có thể có cảnh báo gửi lại form/cache: hủy thao tác đó, mở lại ứng dụng, không gửi lại credential cũ. Không tuyên bố xóa được toàn bộ browser history.

Đăng ký bằng API chỉ là hướng dẫn kỹ thuật bổ sung trong [README-A1](identity-server/README-A1.md). Xem [phạm vi thay đổi và kiểm chứng](docs/final-demo-improvements.md). Đây không phải phê duyệt triển khai production hoặc kết luận nghiệm thu M3/M4.

Xem [hướng dẫn Identity Server](identity-server/README.md) để cài đặt, cấu hình PostgreSQL/khóa và chạy React demo. [Checklist M4-OIDC](docs/m4-oidc-quang.md) ghi các test, lệnh kiểm chứng, cách lưu evidence và giới hạn hiện tại.

## Continuous Delivery (PA2)

[Artifact demo độc lập](docs/continuous-delivery.md), không phải production deployment.
