# client-demo — React OIDC demo client (APP-04)

## Browser acceptance demo

1. Cài và chạy PostgreSQL/Identity Server theo README backend; chạy React bằng `npm ci`, sao chép `.env.example` thành `.env`, `npm run dev`. Mặc định backend 3000, frontend 5173.
2. Chọn **Đăng ký** cạnh Login. Trình duyệt đến trang Identity Server, nhập email/password 8–128 và xác nhận. Sau thông báo thành công, quay lại ứng dụng và Login; không cần PowerShell/API thủ công.
3. Hoàn tất password → MFA mock → **Đồng ý** cấp quyền (Consent) → callback → dashboard. API sub phải khớp sub của phiên. Mock code chỉ bật ở môi trường demo rõ ràng, không chụp mã vào evidence.
4. Refresh: DevTools → Application → Session storage của frontend → mục `oidc.user:…`, sửa **chỉ** `expires_at` về `1`, rồi reload khi ID Token vẫn còn hạn. Không xóa access_token và không sao chép JSON chứa token. Network phải có `POST /token` HTTP 200, API tiếp tục hoạt động. Nếu DevTools chỉ cho xem JSON, Console có thể dùng đoạn sau (không in token):

```javascript
{
  const key = Object.keys(sessionStorage).find(k => k.startsWith('oidc.user:'));
  if (!key) throw new Error('No session');
  const user = JSON.parse(sessionStorage.getItem(key));
  user.expires_at = 1;
  sessionStorage.setItem(key, JSON.stringify(user));
  location.reload();
}
```

5. Logout → kết thúc Identity Server session: React mất dữ liệu; Login lại yêu cầu password/MFA. Logout → Stay signed in: React cũng mất dữ liệu; Login sau đến Consent mà không hỏi lại password/MFA. Đây là hai phiên khác nhau, không phải logout thất bại.
6. Sau mỗi lựa chọn, reload/Back/Forward không được hiển thị lại hồ sơ. Mở trực tiếp `/api/protected/profile` trên backend không gửi Bearer phải bị từ chối. Request thiếu token không tự chứng minh token cũ đã bị revoke; protocol/browser automated tests kiểm chứng riêng việc đó.
7. Interaction hết hạn có trang phục hồi. History cũ có thể yêu cầu resubmit/cache: hủy, không gửi lại form chứa credential. Nếu thấy dữ liệu cũ hoặc lỗi kỹ thuật trong luồng mới, ghi URL đã bỏ UID/query, status và bước tái hiện, không chụp payload/token.

REFRESH-F02 và residual risks M4 không được tự đóng bởi demo này. Browser E2E mới hỗ trợ `M3_CLIENT_PORT` để dùng cổng riêng, không dừng demo hiện có. Evidence chụp màn hình không chứa credential/MFA/token; frontend unit tests không thay Browser E2E.

SPA React + TypeScript (Vite) đóng vai Relying Party cho Identity Server của APP-04.
Dùng `oidc-client-ts`, Authorization Code + PKCE (S256), không có client secret.

Phạm vi hiện tại (C1–C5): nút Login redirect sang Authorization Endpoint (kèm `nonce` ngẫu nhiên, `prompt=consent`, `resource` của API), route `/callback` đổi code lấy token, xác minh ID Token bằng `jose` rồi hiện dashboard (`sub`, `email` nếu có) cùng dữ liệu từ API bảo vệ `GET <issuer>/api/protected/profile` (C3), tự refresh Access Token một lần khi bị 401 (C4) và logout đầy đủ: thu hồi token rồi RP-initiated logout (C5). Chi tiết ở mục "M3: API bảo vệ, refresh, logout" bên dưới.

## Yêu cầu

- Node.js 24.22.0 LTS (phiên bản nhóm chốt, xem `docs/team-work-plan.md`; đã kiểm tra với 24.22.0), npm
- Identity Server chạy ở `http://localhost:3000` (xem `identity-server/`). Để chạy đủ C3–C5 cần Provider có refresh/revocation/resource indicator (PR #27 `feat/m3-oidc-persistence`) và API bảo vệ (PR #29 `codex/s1-protected-profile`); xem mục chạy thử bên dưới

## Chạy local

```bash
cd client-demo
cp .env.example .env
npm ci
npm run dev        # http://localhost:5173 (strictPort, port bị chiếm thì lỗi)
```

Mở http://localhost:5173, bấm **Login** -> trình duyệt chuyển tới Authorization Endpoint lấy từ Discovery
(`<authority>/.well-known/openid-configuration`), không hard-code. Nếu IdP chưa chạy, trang hiện thông báo lỗi.

## Lệnh

| Lệnh | Việc |
| --- | --- |
| `npm run dev` | Dev server, port 5173 |
| `npm test` | Vitest (happy-dom) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run build` | typecheck + build vào `dist/` |
| `npm run preview` | Serve bản build, port 5173 |

## Cấu hình (`.env`)

Chỉ chứa URL/định danh public, không secret. Thiếu biến, scope không có `openid` hoặc `VITE_API_RESOURCE` sai -> báo lỗi rõ ràng.

| Biến | Giá trị mặc định |
| --- | --- |
| `VITE_OIDC_AUTHORITY` | `http://localhost:3000` (issuer) |
| `VITE_OIDC_CLIENT_ID` | `app04-react-demo` |
| `VITE_OIDC_REDIRECT_URI` | `http://localhost:5173/callback` |
| `VITE_OIDC_POST_LOGOUT_REDIRECT_URI` | `http://localhost:5173/` |
| `VITE_OIDC_SCOPE` | `openid profile email api:read offline_access` |
| `VITE_API_RESOURCE` (tùy chọn) | mặc định `<authority>/api`; nếu đặt phải là URL http(s) cùng origin với authority, không query/fragment/credentials; giá trị được chuẩn hóa (host viết thường, bỏ `/` cuối) |

Giá trị khớp `identity-server/.env.example` (nhánh `feat/oidc-provider-discovery`); IdP cho phép CORS origin `http://localhost:5173`.

Lưu ý: `client_id` `app04-react-demo` là giá trị đã chốt với O1 (khớp `identity-server/.env.example`); đổi bằng `VITE_OIDC_CLIENT_ID`.

## Ghi chú thiết kế

- `userStore` và `stateStore` dùng `sessionStorage` (mặc định của thư viện cho state là localStorage).
- `automaticSilentRenew: false`, `loadUserInfo: false`; không tắt PKCE.
- Login (`src/session.ts`): `oidc-client-ts` 3.5.0 không tự sinh `nonce`, nên `login()` sinh 256-bit bằng `crypto.getRandomValues` (base64url) và truyền `signinRedirect({ nonce })`. PKCE S256 và `state` do thư viện sinh; `nonce` nằm trong bản ghi state của thư viện (`sessionStorage`), nên gắn với đúng một `state` (bấm Login hai lần hoặc Back không làm lệch). Nút Login bị disable trong lúc chờ redirect; lỗi khởi tạo login chỉ hiện thông báo cố định (riêng thiếu env var thì giữ gợi ý `ConfigError`: cả lúc tải trang `/` lẫn khi bấm Login; Login vẫn thử lại được khi đã sửa env). Nếu env sai/thiếu thì `/` hiện gợi ý env var thay vì trắng trang, còn `/callback` hiện thông báo lỗi cố định (không dashboard), không hiện text của thư viện.
- Callback `/callback`: URL callback được lấy một lần ở lần render đầu rồi `history.replaceState` ngay (code/state không nằm lại trên thanh địa chỉ); route và URL được giữ trong `src/runtime.ts` nên StrictMode chạy effect hai lần vẫn chỉ gọi `signinRedirectCallback` một lần (guard theo URL). Thư viện kiểm `state` và đổi code với PKCE verifier, nhưng **lưu user trước khi** ta xác minh và **không** kiểm chữ ký ID Token. Ta đọc `nonce` kỳ vọng từ bản ghi state; rỗng/thiếu -> `nonce_mismatch` ngay, trước khi đổi code. Sau đó `src/verify.ts` dùng `jose` (`createRemoteJWKSet` với `jwks_uri` lấy từ Discovery, cache theo `jwks_uri`, `jwtVerify`): chữ ký, `iss` = authority, `aud` = `client_id`, `azp` (bắt buộc bằng `client_id` nếu `aud` có nhiều giá trị; nếu có `azp` thì phải bằng `client_id`), `exp`/`iat` (lệch giờ 30 s), `sub` bắt buộc, `alg` thuộc allowlist giao với `id_token_signing_alg_values_supported` (RS256/PS256/ES256; mặc định RS256; không bao giờ `none`/HS*), rồi so `nonce` (claim phải là chuỗi không rỗng, bằng giá trị kỳ vọng). Thành công -> lưu marker `app04.verified` = SHA-256 của ID Token. Link `/callback` giả mạo (không có `state`, `state` không khớp bản ghi đăng nhập của ta, hoặc `error=` kèm state lạ) chỉ hiện lỗi, **không** xóa user đã lưu hay marker `app04.verified` (người thứ ba không ép đăng xuất được phiên hợp lệ). Khi `state` đã khớp một lần đăng nhập của ta thì fail-closed: mọi lỗi sau đó, kể cả `error=` kèm state khớp và throw bất ngờ (một đường `fail()` duy nhất) -> `removeUser()` (phiên cũ vốn sắp bị thay), xóa marker, ẩn dashboard, hiện thông báo cố định theo loại (OAuth error / state thiếu hoặc sai / thiếu code / đổi token lỗi / ID Token không hợp lệ / nonce lệch); lỗi thư viện được phân loại bằng `instanceof ErrorResponse` và chuỗi lỗi cố định, không bao giờ theo `error_description`. Chỉ hiện mã `error` nằm trong allowlist, không hiện `error_description`, code hay token.
- Reload: không tin `getUser()`; `restoreSession` yêu cầu marker `app04.verified` khớp SHA-256 của ID Token đã lưu (user lưu bởi thư viện nhưng chưa xác minh xong -> không tin), rồi xác minh lại ID Token (chữ ký, iss, aud, azp, exp). Thiếu marker, lệch, sai hoặc hết hạn -> `removeUser()`, xóa marker, coi như chưa đăng nhập. Logout xóa user và marker.
- Dashboard: hiện `sub`; `email` chỉ hiện nếu có trong claims đã xác minh (ID Token của IdP hiện không có email, UserInfo mới có; `loadUserInfo` vẫn tắt). Dashboard chỉ render cho user đã qua xác minh ID Token (callback hoặc `restoreSession`); API chỉ được gọi sau đó. Logout xem mục M3.
- Test dùng khóa RSA sinh bằng `jose` và JWKS cục bộ (inject qua `resolveKeys`), không gọi mạng; token endpoint được stub bằng `fetch`. Test component (`src/App.test.tsx`, StrictMode) dùng `@testing-library/react`.
- Dependency: `jose` 6.2.15 (chạy trong trình duyệt qua Web Crypto); devDependency `@testing-library/react` 16.3.2 + `@testing-library/dom` 10.4.2. Tất cả pin exact (`.npmrc`: `save-exact=true`).

## M3: API bảo vệ, refresh, logout (C3–C5)

Hợp đồng gốc: `docs/m3-token-logout-contract.md` (nhánh `feat/m3-oidc-persistence`). Mọi bảo vệ M2 (chữ ký/iss/aud/exp/nonce ở callback, marker + xác minh lại khi reload) giữ nguyên.

### C3 — route bảo vệ và gọi API

- Login gửi `scope=openid profile email api:read offline_access`, `prompt=consent` (không có thì oidc-provider bỏ `offline_access`), `resource=<issuer>/api` ở authorization request **và** `extraTokenParams: { resource }` ở bước đổi code (thư viện lưu vào state và gửi ở token request).
- `src/profile.ts`: `GET <resource>/protected/profile` với header `Authorization: Bearer <access_token>` (không bao giờ ở query string; `credentials: omit`, `cache: no-store`). Body 200 phải đúng dạng `{"sub": "<string>"}` (đúng một khóa) và `sub` phải bằng `sub` của ID Token đã xác minh, sai -> coi là lỗi, không render.
- Trạng thái UI (thông báo cố định, không bao giờ chứa token hay text của server): đang tải; dữ liệu; 403 `insufficient_scope` -> "không được cấp quyền", không có dữ liệu; 401 -> refresh (C4); hết phiên -> "Your session expired. Please log in again." + nút Login; lỗi mạng/500/body sai -> "Could not load the profile" + nút Retry.
- Gọi API được single-flight theo (resource, `sub`): StrictMode chạy effect hai lần vẫn chỉ một request, nhưng một lượt tải cho user khác không bao giờ dùng chung kết quả.

### C4 — refresh

- Khi API trả 401 (hoặc Access Token đã hết hạn trước khi gọi) -> đúng một lần `signinSilent({ resource, extraTokenParams: { resource } })` (refresh_token grant; `automaticSilentRenew` vẫn `false`), rồi gọi lại API đúng một lần. 401 lần hai -> xóa phiên, "session expired".
- Single-flight (`refreshSession` trong `src/session.ts`): các caller đồng thời dùng chung một promise; caller đến muộn mà Access Token trong store đã khác token vừa bị 401 thì dùng luôn token mới thay vì xoay refresh token lần nữa (refresh token rotate, request thứ hai sẽ `invalid_grant`).
- Refresh token được xoay: thư viện thay bản lưu bằng token mới.
- Nếu response refresh có `id_token` mới: xác minh lại đầy đủ (chữ ký, iss, aud, azp, exp/iat), `nonce` không bắt buộc (OIDC Core 12.2 cho phép vắng) nhưng nếu có thì phải bằng `nonce` của ID Token gốc, `sub` phải bằng `sub` phiên hiện tại (kiểm tra riêng của client, độc lập với thư viện); qua -> marker `app04.verified` cập nhật theo ID Token mới (reload vẫn khôi phục được), trượt -> xóa phiên. Không có `id_token` mới -> ID Token cũ và marker giữ nguyên.
- Refresh thất bại (invalid_grant, bị thu hồi, lỗi mạng, không có refresh token) -> `removeUser()` + xóa marker + dữ liệu bảo vệ trong bộ nhớ -> trạng thái "session expired". Chi tiết lỗi không hiện ra UI.
- Hạn chế đã biết: reload khi ID Token đã hết hạn (`exp`) thì `restoreSession` (M2) vẫn từ chối và yêu cầu đăng nhập lại, kể cả khi refresh token còn sống.

### C5 — logout

Thứ tự trong `logout()`:
0. Chờ refresh đang chạy (nếu có) xong rồi mới đọc user, để thu hồi đúng refresh token vừa xoay; chờ tối đa 5 s (`LOGOUT_REFRESH_WAIT_MS`), quá hạn (token endpoint treo) thì logout vẫn tiếp tục. Từ lúc này `refreshSession` từ chối khởi động (`logoutActive`) và bộ đếm `logoutEpoch` tăng thêm 1. Mỗi `doRefresh` ghi nhớ epoch lúc bắt đầu; nếu khi xong epoch đã đổi (hoặc `logoutActive` đang bật) thì kết quả bị bỏ: `removeUser()` best effort, KHÔNG ghi marker `app04.verified`, trả `{ ok: false }`. Nhờ epoch, refresh đến muộn không hồi sinh phiên kể cả khi cờ `logoutActive` đã được đặt lại (`local_only` / `clear_failed`, vì ta vẫn ở trang này); refresh xong trong thời gian chờ vẫn được tính (logout thu hồi token vừa xoay). Cờ `logoutActive` được đặt lại khi logout kết thúc với `local_only` hoặc `clear_failed`; nhánh `redirected` giữ cờ đến khi điều hướng. Refresh khởi động sau đó không bị epoch chặn.
1. Thu hồi refresh token ở revocation endpoint (`revokeAtProvider` trong `src/session.ts`: POST form `token`, `token_type_hint`, `client_id` tới `revocation_endpoint` của Discovery; hợp đồng: thu hồi RT thu hồi cả grant và Access Token liên quan; không có RT thì thu hồi access token). Chỉ HTTP khác 2xx hoặc lỗi mạng mới là thu hồi lỗi (RFC 7009 §2.2). Không dùng `revokeTokens()` của oidc-client-ts 3.5.0: nó từ chối mọi Content-Type không phải JSON, còn oidc-provider 9.12.2 trả 200 thân rỗng `text/plain`, nên mọi lần thu hồi thành công đều bị báo lỗi (Chrome E2E phát hiện).
2. Lấy `id_token`, rồi xóa từng thứ độc lập (mỗi bước có `try/catch` riêng, lỗi một bước không bỏ qua bước sau): marker `app04.verified`, `removeUser()`. Sau đó ĐỌC LẠI để xác minh: marker phải `null` và `getUser()` phải `null`; đọc lỗi (storage từ chối) cũng tính là không chứng minh được -> fail closed; nếu BẤT KỲ bước xóa nào ném lỗi thì cũng `clear_failed` dù đọc lại trông sạch. Nếu chưa xác minh sạch thì `logout()` trả `clear_failed`, KHÔNG gọi `signoutRedirect`, không đặt cờ, đặt lại cờ chặn refresh. Các cờ riêng (`logout.pending`, `logout.revoke_failed`) chỉ best effort (storage đầy/chặn thì chỉ mất thông báo sau khi quay về).
3. `signoutRedirect({ id_token_hint, state })` tới `end_session_endpoint` (Discovery) với `post_logout_redirect_uri=http://localhost:5173/`. Nếu bước này lỗi thì xóa và xác minh lại một lần nữa: sạch -> `local_only`; không sạch -> `clear_failed`.

Ở UI, nút Logout gỡ Dashboard (kèm dữ liệu API) khỏi DOM ngay (`flushSync`), trước khi thu hồi/chuyển hướng, và hiện màn cố định "Logging out…" không chứa dữ liệu bảo vệ; vì vậy ảnh chụp bfcache của trang không giữ dữ liệu.

- Thu hồi thất bại -> vẫn logout; sau khi quay về hiện cảnh báo (chỉ lưu cờ không nhạy cảm trong `sessionStorage`, đọc một lần rồi xóa). Hoàn tất logout ở Provider (bấm một trong hai nút xác nhận) thu hồi grant của client qua `expiresWithSession`; đường `local_only` hoặc bỏ dở màn xác nhận thì không. Nội dung cảnh báo (`LOGOUT_WARNING`): "Token revocation failed. Signing out at the identity provider normally ends this session's tokens as well; if it did not, issued access tokens stay valid for up to 300 seconds and a refresh token can keep being renewed until the identity provider session ends."
- Quay về `/` sau logout: cờ `app04.logout.pending` (do ta đặt trước khi chuyển hướng) cho biết đây là lượt trả về của logout; nếu Provider trả `state` (oidc-provider 9.12.2 có echo `state` khi có `post_logout_redirect_uri`) thì `signoutCallback` xử lý và xóa state của thư viện, nếu không echo vẫn hoạt động nhờ cờ; query bị xóa khỏi thanh địa chỉ; hiện "You are logged out.".
- Kết quả `logout()`: `redirected` (đang chuyển sang Provider), `local_only` (phiên cục bộ ĐÃ xác minh sạch nhưng chưa kết thúc được phiên ở Provider, ví dụ không có `end_session_endpoint`; UI báo rõ "logged out of this app only"), `clear_failed` (không xóa/xác minh được user hoặc marker). `logout()` không bao giờ ném lỗi.
- `clear_failed`: UI KHÔNG hiện "You are logged out." và không coi là `local_only`; hiện cảnh báo `role="alert"` "Logout failed: …you may still be signed in…", Dashboard vẫn bị gỡ, có nút "Retry logout" và Login. Nguồn: review PR #30 (6022783087); test hồi quy ở `src/logout-failure.test.ts` và `App.m3.test.tsx > logout UI: clear failures never look like success`.
- Hai nút trên màn xác nhận của Provider: khi màn này hiện ra, app đã thu hồi token và xóa phiên React rồi, nên bấm nút nào thì app cũng đã đăng xuất ("You are logged out."). "Yes, sign me out" kết thúc cả phiên Provider: lần Login sau phải nhập lại password + MFA. "No, stay signed in" chỉ giữ phiên Provider (grant của app vẫn bị thu hồi): lần Login sau Provider bỏ qua password/MFA và đi thẳng tới consent (`prompt=consent`). Đây là hành vi theo hợp đồng logout, không phải mất phiên bất thường; chữ trên màn này là trang mặc định của oidc-provider (Provider).
- Back/forward: khi trang được khôi phục từ bfcache (`pageshow` với `persisted`) ta ẩn ngay (đồng bộ) mọi dữ liệu phiên, xóa thông báo cũ, bật lại nút Login, đặt lại cờ chặn refresh của logout (`endLogoutGuard()`), xử lý cờ logout còn sót (`app04.logout.pending` / `app04.logout.revoke_failed`: đọc một lần rồi xóa, hiện thông báo/cảnh báo tương ứng) rồi mới chạy lại `restoreSession` (bất đồng bộ). `login()` cũng xóa hai cờ này trước khi chuyển hướng nên reload sau này không thể đăng xuất nhầm phiên mới. Reload sau logout không còn user trong store nên không có dữ liệu.
- Token chỉ nằm trong `sessionStorage` qua store của `oidc-client-ts`; `localStorage` luôn rỗng (có test).

### Chạy thử với Provider và API thật

Provider (PR #27) và API (PR #29) đã có trên `main` (merge `680da7f`). Chạy Identity Server ở `http://localhost:3000` theo `identity-server/README.md` (PostgreSQL, `OIDC_COOKIE_KEYS`, `OIDC_ADAPTER_KEY`, `MFA_CODE_PEPPER`, migration opt-in), rồi trong `client-demo/`: `cp .env.example .env && npm run dev` và thử: Login (password -> MFA mock -> consent có `api:read`) -> dashboard + dữ liệu API -> refresh -> Logout (màn xác nhận của Provider) -> quay về `/`.

Để thấy refresh mà không chờ 300 s: trong DevTools, sửa `expires_at` của mục `oidc.user:…` trong `sessionStorage` về một thời điểm đã qua rồi reload; client xác minh lại ID Token, refresh bằng Refresh Token (xoay RT) rồi gọi lại API. Đừng xóa `access_token`: client coi phiên thiếu Access Token là hỏng và xóa phiên (không refresh).

Kịch bản tự động tương đương (Chrome thật, Provider/API/PostgreSQL thật): `identity-server/scripts/m3-browser-e2e.mjs`, chạy bằng `M3_BROWSER_E2E=1 npm run test:isolated` trong `identity-server/` (xem README của Identity Server). Kết quả chạy thật ghi ở `docs/m3-client-test-matrix.md`.
