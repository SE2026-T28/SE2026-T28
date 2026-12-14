# M3 — Ma trận kiểm thử React client (C3–C5, issue #25)

Phạm vi: `client-demo/` (C3–C5, PR #30), đã vào `main` qua merge PR #27 tại `680da7f`; `main` hiện tại `cc61372` (merge PR #39, không đổi `client-demo/`). Nhánh `test/m4-client-browser-refresh` (PR #41) sửa thêm thu hồi token trong `client-demo/src/session.ts` (`revokeAtProvider`) và thêm 1 test; các số liệu ở bảng dưới là của nhánh này. Hợp đồng: `docs/m3-token-logout-contract.md`. API bảo vệ: PR #29. Bằng chứng tích hợp sau merge ở mục "Tích hợp sau merge" bên dưới.

## Quy ước

- **PASS** = test tự động đã chạy và mọi assertion đạt. **NOT RUN** = chưa thực thi. Không ghi PASS cho thứ chưa chạy.
- Các dòng C3-xx/C4-xx/C5-xx/ST-01/M2-REG là test đơn vị/component (vitest + happy-dom + React Testing Library). Provider và API được **mô phỏng bằng `fetch` stub**; ID Token ký thật bằng `jose` (khóa RSA sinh trong test). Đây **không** thay thế E2E với Provider/API thật; E2E thật ở mục "Tích hợp sau merge".

## Lệnh và môi trường

| Mục | Giá trị |
| --- | --- |
| Commit được kiểm thử | Nhánh `test/m4-client-browser-refresh`, commit sửa review F41-01/F41-02 của PR #41 (SHA ghi trong comment trả lời review); trước đó `a838c25` (187 test, sửa review PR #30 6022783087) |
| Lệnh | `cd client-demo && npm test && npm run typecheck && npm run build && npm audit --audit-level=high` |
| Node | v24.22.0 (Windows 11, đúng bản nhóm chốt) |
| vitest / happy-dom | 5.0.4 / 21.0.4 |
| `npm test` | 7 file, **188 test PASS**, 0 fail |
| `npm run typecheck` | PASS (không lỗi) |
| `npm run build` | PASS (69 module, `dist/assets/index-*.js` 322.17 kB, gzip 96.79 kB) |
| `npm audit --audit-level=high` | PASS (`found 0 vulnerabilities`) |

## Ma trận

| ID | Ca kiểm thử | Test (file > nhóm > tên) | Kết quả |
| --- | --- | --- | --- |
| C3-01 | Authorize URL có `resource`, `prompt=consent`, scope `api:read` + `offline_access`, PKCE S256, `nonce` | `m3.test.ts > C3 login request > authorize URL has resource, prompt=consent, …` | PASS (b4851a2) |
| C3-02 | Token exchange body có `resource` và `code_verifier` | `m3.test.ts > C3 login request > the code exchange body carries resource …` | PASS |
| C3-03 | `VITE_API_RESOURCE`: mặc định `<authority>/api`, override cùng origin, từ chối URL sai/khác origin/query/fragment/credentials | `config.test.ts > readConfig > apiResource > *` (10 test, gồm chuẩn hóa URL: host viết hoa, `/` cuối) | PASS |
| C3-04 | 200: Bearer ở header, không token trong URL/query, `credentials: omit`, sub khớp | `m3.test.ts > C3 loadProfile > 200: Bearer header only, …` | PASS |
| C3-05 | `sub` API khác `sub` ID Token -> lỗi, không render | `m3.test.ts > … rejects a sub that differs …`; `App.m3.test.tsx > … sub mismatch: fixed error, …` | PASS |
| C3-06 | Body 200 sai dạng (khóa thừa, thiếu/không phải chuỗi/rỗng `sub`, mảng, null, không phải JSON) | `m3.test.ts > C3 loadProfile > rejects a 200 body with *` (7 test) | PASS |
| C3-07 | 403 `insufficient_scope`: trạng thái forbidden, không dữ liệu, không refresh, giữ phiên | `m3.test.ts > … 403: forbidden, no data, no refresh, session kept`; `App.m3.test.tsx > … 403: safe message, no data` | PASS |
| C3-08 | 500, lỗi mạng và từ chối CORS (trình duyệt không đọc được 403 `origin_not_allowed`: `fetch` reject `TypeError`, mô phỏng bằng stub ném `TypeError`) -> trạng thái `error` với thông báo cố định, không text server; Retry tải lại | `m3.test.ts > … 500 and a CORS rejection (fetch rejects with TypeError) …`, `… network error …`; `App.m3.test.tsx > … 500: fixed message …`, `… network error: fixed message` | PASS |
| C3-09 | Dashboard/API không hiện với user chưa xác minh (thiếu marker) | `App.m3.test.tsx > … an unverified stored user never reaches the API or the dashboard` | PASS |
| C3-10 | Trạng thái loading trước khi có dữ liệu; không lộ token/JWT trong DOM | `App.m3.test.tsx > … shows loading, then the API data …` (+ `expectNoSecrets`) | PASS |
| C3-11 | Gọi API single-flight (StrictMode/đồng thời); lượt tải của user khác không bị gộp | `m3.test.ts > … concurrent loads (StrictMode) share one API call`, `… concurrent loads for different users are not merged` | PASS |
| C4-01 | 401 -> một refresh -> retry thành công với token mới; refresh token bị xoay | `m3.test.ts > … 401 -> one refresh -> retry succeeds …`; `App.m3.test.tsx > … 401 + refresh success …` | PASS |
| C4-02 | 401 -> refresh `invalid_grant` -> phiên bị xóa (user + marker), "session expired" | `m3.test.ts > … 401 -> refresh invalid_grant …`; `App.m3.test.tsx > … 401 + refresh failure …` | PASS |
| C4-03 | 401 lần hai sau refresh -> xóa phiên, đúng một refresh | `m3.test.ts > … 401 again after the refresh …` | PASS |
| C4-04 | Access Token đã hết hạn -> refresh trước khi gọi API | `m3.test.ts > … an already expired Access Token is refreshed …` | PASS |
| C4-05 | Refresh trả ID Token mới: xác minh lại (nonce không bắt buộc; nếu có phải bằng nonce gốc, xem C4-10), cập nhật marker, reload khôi phục được | `m3.test.ts > C4 refreshSession > re-verifies the new ID Token …` | PASS |
| C4-06 | Refresh không có `id_token` mới: marker nhất quán, reload khôi phục được | `m3.test.ts > … a response without id_token keeps the verified marker consistent` | PASS |
| C4-07 | ID Token refresh sai chữ ký / aud / iss / hết hạn / khác `sub` -> xóa phiên | `m3.test.ts > … rejects a refreshed ID Token (*)` (5 test) | PASS |
| C4-10 | ID Token refresh có `nonce`: phải bằng `nonce` của ID Token gốc (sai/gốc không có -> xóa phiên); kiểm `sub`/`nonce` của client chạy trực tiếp qua `verifyRefreshedIdToken` (không phụ thuộc kiểm tra của thư viện) | `m3.test.ts > C4 refreshSession > … a refreshed ID Token with a nonce that differs …`, `… repeating the original nonce is accepted`, `verifyRefreshedIdToken (our own checks, library bypassed) > *` (5 test) | PASS |
| C4-08 | `invalid_grant`, lỗi mạng, không có refresh token -> xóa phiên | `m3.test.ts > … invalid_grant clears …`, `… a network failure during refresh …`, `… no refresh token …` | PASS |
| C4-09 | Single-flight: nhiều caller một request refresh; caller muộn dùng token đã refresh | `m3.test.ts > … is single-flight …`, `… reuses a token another caller already refreshed …`, `C3 loadProfile > concurrent 401s trigger a single refresh`; StrictMode: `App.m3.test.tsx > … StrictMode causes one refresh` | PASS |
| C5-01 | Thu hồi refresh token trước `signoutRedirect`; state đã xóa tại thời điểm điều hướng; URL có `id_token_hint`, `post_logout_redirect_uri`, `state` | `m3.test.ts > C5 logout > revokes the refresh token first, …` | PASS |
| C5-02 | Thu hồi lỗi (HTTP 500 hoặc mạng) -> vẫn logout + cờ cảnh báo không nhạy cảm; HTTP 200 thân rỗng `text/plain` (đúng như oidc-provider 9.12.2 trả) là thu hồi thành công, không cảnh báo (RFC 7009 §2.2; trước bản sửa `revokeTokens()` của oidc-client-ts 3.5.0 coi đó là lỗi, xem E2E-10) | `m3.test.ts > … revocation failure still logs out …`, `… 200 with an empty text/plain body …`, `… revocation network error …` | PASS |
| C5-03 | Không có refresh token -> thu hồi access token; không có `end_session_endpoint` -> logout cục bộ | `m3.test.ts > … without a refresh token …`, `… no end_session_endpoint …`; `App.m3.test.tsx > … Provider without end_session …` | PASS |
| C5-04 | Quay về `/`: có/không có `state` echo, state lạ, truy cập thường; query bị xóa; cảnh báo 300 s hiện một lần | `m3.test.ts > C5 post-logout return > *` (5 test); `App.m3.test.tsx > … return from the Provider …`, `… return after a failed revocation …` | PASS |
| C5-05 | Reload sau logout không có dữ liệu bảo vệ | `m3.test.ts > … after logout a reload finds no session`; `App.m3.test.tsx > … reload after logout …` | PASS |
| C5-06 | Back/forward (bfcache `pageshow persisted`) ẩn ngay dữ liệu phiên, bật lại Login, rồi kiểm tra lại phiên; `pageshow` thường giữ phiên | `App.m3.test.tsx > logout UI > bfcache restore …`, `… a non-persisted pageshow …` | PASS |
| C5-07 | Luồng UI Logout: thu hồi + chuyển hướng + xóa user/marker, `localStorage` rỗng | `App.m3.test.tsx > … Logout revokes, clears, redirects …` | PASS |
| C5-08 | `logout()` chờ refresh đang chạy rồi thu hồi refresh token đã xoay; refresh yêu cầu sau khi logout bắt đầu bị từ chối và không ghi gì; nhánh `local_only` xóa phiên lại sau khi `signoutRedirect` lỗi và cho phép refresh trở lại | `m3.test.ts > C5 logout > waits for an in-flight refresh …`, `… a refresh requested after logout started is refused …`, `… local_only: clears again …` | PASS |
| C5-09 | Bấm Logout: Dashboard/`api-sub` biến khỏi DOM ngay (trước khi điều hướng, khi thu hồi còn chờ), màn "Logging out…"; Back (bfcache): không dữ liệu bảo vệ, Login bật, "You are logged out." | `App.m3.test.tsx > logout UI > Logout removes protected data before navigation; Back (bfcache) restores a usable Login` | PASS |
| C5-10 | Cờ `app04.logout.pending`/`revoke_failed`: `login()` xóa trước khi chuyển hướng; `pageshow persisted` đọc-một-lần và hiện cảnh báo 300 s | `m3.test.ts > C3 login request > clears stale logout flags …`; `App.m3.test.tsx > … a persisted pageshow after a failed-revocation logout …` | PASS |
| C5-11 | Sau logout `redirected` (trang đóng băng trong bfcache), đăng nhập ở trang khác rồi Back: `pageshow persisted` gọi `endLogoutGuard()` nên refresh chạy lại được (không bị báo hết phiên) | `m3.test.ts > C5 logout hardening > endLogoutGuard: …`; `App.m3.test.tsx > bfcache restore after logout > a restored page can refresh …` | PASS |
| C5-12 | `logout()` chỉ chờ refresh treo tối đa 5 s (fake timers: 4999 ms chưa thu hồi, 5000 ms thì thu hồi); refresh đến muộn trả `ok:false` và xóa user/marker, không ghi lại | `m3.test.ts > C5 logout hardening > a hung refresh delays logout by at most the bounded wait; …` | PASS |
| C5-13 | `logout()` không xóa được phiên thì trả `clear_failed` (không ném), cờ chặn refresh được đặt lại, refresh hoạt động lại | `m3.test.ts > C5 logout hardening > a logout that cannot clear resets the guard …`; `logout-failure.test.ts > … clear_failed resets the guard …` | PASS |
| C5-14 | `pageshow persisted` xóa thông báo cũ (cảnh báo thu hồi lỗi không còn sau lần khôi phục thứ hai) | `App.m3.test.tsx > bfcache restore after logout > a persisted pageshow clears the previous notice` | PASS |
| C5-15 | Lỗi `removeItem` marker -> `clear_failed`, marker còn (báo trung thực), user vẫn bị xóa, không redirect, không cờ pending | `logout-failure.test.ts > marker removeItem throws …` | PASS |
| C5-16 | `removeUser()` reject / user store `removeItem` ném SecurityError -> `clear_failed`, user còn trong store, marker vẫn bị xóa, không redirect | `logout-failure.test.ts > userManager.removeUser rejects …`, `… user store removeItem throws SecurityError …` | PASS |
| C5-17 | Không đọc lại được (user store `getItem` / marker `getItem` ném) -> `clear_failed` (fail closed); mọi method storage ném -> không ném, `clear_failed` | `logout-failure.test.ts > … getItem throws (cannot read back) …`, `… marker getItem throws …`, `… whole storage denied …` | PASS |
| C5-18 | Thu hồi lỗi + xóa lỗi -> `clear_failed`, không đặt cờ cảnh báo thu hồi | `logout-failure.test.ts > revocation fails AND clear fails …` | PASS |
| C5-19 | `localStorage` ném lỗi không ảnh hưởng (logout không dùng); `setItem` cờ riêng bị QuotaExceeded -> cờ best effort, vẫn redirect, đã xóa sạch | `logout-failure.test.ts > localStorage access throwing …`, `… QuotaExceeded when writing our flags …` | PASS |
| C5-20 | `signoutRedirect` lỗi sau khi xóa sạch -> `local_only`; lỗi và lần xóa lại cũng lỗi (ghi muộn) -> `clear_failed`, không bao giờ `local_only`; thiếu `end_session_endpoint` -> `local_only`, reload không có phiên | `logout-failure.test.ts > signoutRedirect fails after a clean local clear …`, `… and the re-clear fails …`, `… end_session_endpoint missing …` | PASS |
| C5-21 | UI: `clear_failed` hiện alert "Logout failed …", KHÔNG có "You are logged out." / thông báo `local_only`, không Dashboard, không redirect; "Retry logout" thành công khi storage hồi phục; `local_only` vẫn được gắn nhãn khi đã xóa sạch; bấm Logout hai lần chỉ thu hồi một lần | `App.m3.test.tsx > logout UI: clear failures never look like success > *` (4 test) | PASS |
| C5-22 | `clearAndVerify` fail closed: một bước xóa ném (`removeItem`) thì `clear_failed` dù đọc lại trông sạch (không cần mock `removeUser`) | `logout-failure.test.ts > removeItem throws but read-back looks clean …`; `m3.test.ts > … a logout that cannot clear resets the guard …` | PASS |
| C5-23 | Epoch logout: refresh treo quá 5 s, logout kết thúc `local_only` (`signoutRedirect` reject, hoặc thiếu `end_session_endpoint`) rồi mới thả refresh -> kết quả `ok:false`, user `null`, marker `null`, reload không có phiên | `logout-failure.test.ts > late refresh after a bounded-wait logout … > local_only (signoutRedirect rejects) …`, `… local_only (no end_session_endpoint) …` | PASS |
| C5-24 | Cùng kịch bản với `clear_failed`: kết quả muộn bị bỏ, không ghi marker, `ok:false`; refresh bắt đầu SAU logout thất bại không bị epoch chặn | `logout-failure.test.ts > … clear_failed: late refresh result is discarded too …`, `… a refresh started after the failed logout is not affected …` | PASS |
| F-04 | Provider thật (oidc-provider 9.12.2 + PG, `identity-server/test/m3-f04-late-refresh-logout.test.ts`): `expiresWithSession: () => true`; T1 chỉ thu hồi RT1 đã dùng -> RT2/AT2 chết; T2 chuỗi logout đầy đủ với RT1/id_token1 cũ; T3 thu hồi lỗi, chỉ end_session -> RT2/AT2 chết; T4 không refresh, thu hồi lỗi, chỉ end_session -> RT1/AT1 chết; T5 nút 'No, stay signed in' cũng thu hồi grant; T6 (ghim rủi ro còn lại) bỏ dở màn xác nhận -> token vẫn sống. Cảnh báo thu hồi lỗi (`LOGOUT_WARNING`) đã sửa cho đúng. | `m3-f04-late-refresh-logout.test.ts > F-04 T1..T6` | PASS (`c82f2e2`) |
| ST-01 | `localStorage` rỗng suốt login, refresh, gọi API, logout (token chỉ ở `sessionStorage`) | `m3.test.ts > storage > localStorage stays empty …` | PASS |
| M2-REG | Toàn bộ test M2 còn lại (callback, nonce, verify, restore, config) | `session.test.ts`, `App.test.tsx`, `auth.test.ts`, `config.test.ts` (phần M2) | PASS |

## Test M2 đã đổi và lý do

- `App.test.tsx`, `auth.test.ts`, `session.test.ts`, `config.test.ts`: literal config thêm `apiResource`, scope mới `openid profile email api:read offline_access`; `login()` nhận thêm `apiResource`. Hành vi M2 được kiểm không đổi.
- `auth.test.ts`: kỳ vọng `scope` của authorize URL là scope mới (đổi có chủ đích theo hợp đồng).
- `App.test.tsx`: Dashboard giờ gọi API bảo vệ nên (a) `fetch` mặc định được stub, (b) số lần gọi `fetch` đếm riêng token endpoint (vẫn đúng 1 lần đổi code), (c) stub token endpoint trả `{"sub":"user-1"}` cho `/protected/profile`.

## Tích hợp sau merge: browser E2E với Provider/API thật

| Mục | Giá trị |
| --- | --- |
| Code được kiểm thử | Nhánh `test/m4-client-browser-refresh` trên `main` `cc61372`: script E2E mở rộng (`identity-server/scripts/m3-browser-e2e.mjs`) + sửa thu hồi token của client (`client-demo/src/session.ts`, `revokeAtProvider`). Lần chạy E2E-01…10 dùng đúng working tree của commit sửa review F41-01/F41-02 (SHA ghi trong comment trả lời review PR #41). Chạy lại trên commit `e5da843` (thêm kiểm tra cổng 5173 và Vite child, F41-03) bằng `npm run test:isolated -- --driver=native` với `M3_BROWSER_E2E=1`, Node 24.22.0, PostgreSQL 17.11 native, Chrome Windows: backend 246/246, DB safety 7/7, fixture 11/11 mỗi lượt, headers 2/2, Chrome E2E PASS (24 điểm dừng Back/Forward), users=0; SHA-256 script `25060b4c6933d3c0175af907b2d1578edcb9e78278063dc08804eedb06438388`; CI [run 49016140810](https://github.com/SE2026-T28/SE2026-T28/actions/runs/49016140810) SUCCESS. Chạy lại sau khi PR #42 đã merge: nhánh này gộp `main` `8f72787` (commit merge `cb58cd5`), cùng lệnh và môi trường: backend 246/246 (gồm assert copy form Provider của #42), DB safety 7/7, fixture 11/11 mỗi lượt, headers 2/2, Chrome E2E PASS (24 điểm dừng, selector hai nút logout vẫn khớp), users=0; script không đổi (SHA-256 như trên). Một lần chạy; CI của commit merge xem trên PR. |
| CI `main` | push `680da7f` [run 48288800922](https://github.com/SE2026-T28/SE2026-T28/actions/runs/48288800922) và `cc61372` [run 48566360911](https://github.com/SE2026-T28/SE2026-T28/actions/runs/48566360911): SUCCESS 4/4 (`secrets`, `applications`, `frontend`, `backend`) |
| Môi trường | Windows 11 Pro, Node 24.22.0, PostgreSQL 17.11 (driver native, instance do harness tạo), Chrome 158.0.8127.108 headless |
| Lệnh | `client-demo/`: `npm ci && npm test && npm run typecheck && npm run build && npm audit --audit-level=high`. `identity-server/` (PowerShell): `$env:M3_BROWSER_E2E='1'; $env:M3_CHROME_PATH='C:\Program Files\Google\Chrome\Application\chrome.exe'; npm run test:isolated -- --driver=native` (tắt mọi `npm run dev` đang giữ port 5173 trước) |
| `client-demo` | 188/188 PASS, typecheck PASS, build PASS, audit 0 vulnerabilities |
| Harness | DB safety 7/7, backend 246/246, fixture song song 11/11 ×2, headers 2/2 PASS; `db:diff` "No difference detected"; users=0; owned instance đã dừng |

Kịch bản Chrome (script đọc token từ `sessionStorage` chỉ để so sánh và gọi lại, không in ra):

| ID | Bước | Kết quả |
| --- | --- | --- |
| E2E-01 | Login: password → MFA mock (không có `code` trước MFA) → consent → callback → Protected API, `api-sub` = `users.id` | PASS |
| E2E-02 | Refresh thật: đặt `expires_at` của user đã lưu về quá khứ rồi reload → client xác minh lại ID Token, refresh tại Provider, gọi lại API; AT và RT đều khác bản cũ; AT mới gọi API 200 | PASS |
| E2E-03 | RP logout (màn xác nhận của Provider) → về `/` có "You are logged out.", không có `api-sub`, `sessionStorage` không còn user | PASS |
| E2E-04 (ECHO) | Provider echo `state` về `post_logout_redirect_uri` (đọc URL của navigation entry, chỉ lấy boolean); query đã bị xóa khỏi thanh địa chỉ | PASS |
| E2E-05 (REV) | Sau logout: AT trước và sau refresh đều 401 ở API; RT trước và sau rotation đều `400 invalid_grant` tại `/token` | PASS |
| E2E-06 | Reload sau logout: nút Login bật, không dữ liệu bảo vệ, không token | PASS |
| E2E-07 | Refresh thất bại: login lại, thu hồi RT tại `/token/revocation` (200), đặt AT hết hạn rồi reload → "Your session expired", không `api-sub`, không token, Login bật; AT của grant đã thu hồi 401 | PASS |
| E2E-08 (BACK) | Back/Forward thật sau logout "Yes" (và lặp lại sau lần logout cuối): Back từng bước từ `/` sau logout ngược về mục `/interaction/:uid` đầu tiên của lần login gần nhất (mục form password sau logout đầu; mục consent sau logout cuối vì lần login đó không hỏi password), rồi Forward từng bước tới cuối; mỗi bước phải làm chỉ số lịch sử thay đổi (`Page.getNavigationHistory`), không thì FAIL. Thêm 10 bước Back/Forward liên tiếp không chờ (bấm dồn). Ở mỗi điểm dừng: không `api-sub`; trên origin React không có token. Tổng của cả lượt chạy (gồm E2E-08, các bước Back/Forward của E2E-09 và các lần mở lại `/`): 24 điểm kiểm (8 trang Provider: `/interaction/:uid`, `/session/end`, `/`; 16 trang React), 13 lần trang React được khôi phục từ bfcache (`pageshow persisted`), đều không có dữ liệu/token. Sau đó mở `/`: Login bật; Login tiếp theo phải qua password + MFA (phiên Provider không bị khôi phục) | PASS |
| E2E-09 (STAY) | "No, stay signed in": về `/` với "You are logged out.", không dữ liệu, không token; AT 401, RT `invalid_grant`. Back về trang xác nhận: script bắt buộc Provider hiện lại form xác nhận, bấm lại "No, stay signed in" và phải quay về app, không dữ liệu. Login tiếp theo đi thẳng tới consent (phiên Provider còn, không hỏi password/MFA), API 200 | PASS |
| E2E-10 | Sau mỗi logout (Yes và Stay) không hiện cảnh báo "Token revocation failed" khi thu hồi thành công. Trước bản sửa: luôn hiện, vì Provider trả 200 `text/plain` rỗng mà `revokeTokens()` của oidc-client-ts từ chối Content-Type không phải JSON | PASS |
| CORS-LIVE | Browser tại `http://localhost:5173` gọi `/api/protected/profile` cross-origin với Bearer (E2E-01/02). Kiểm tay trên server chạy theo README (`13076b1`): preflight từ `http://localhost:5173` 204 (`Access-Control-Allow-Origin` đúng origin, `Allow-Headers: Authorization`), origin lạ 403 | PASS |

## Chưa chạy (NOT RUN)

| ID | Ca | Trạng thái | Lý do / điều kiện |
| --- | --- | --- | --- |
| PROVIDER-PAGES | Trang lỗi của Provider khi Back vào lịch sử | Ghi nhận, không chặn | Trong E2E-08 chỉ gặp một loại: trang JSON lỗi khi Back vào `/interaction/:uid` của lần login/consent đã xong (4 điểm dừng). Không có dữ liệu bảo vệ, Forward/mở `/` dùng tiếp được. Trang lỗi thô, thuộc phạm vi Provider (Quang). |
| LOGOUT-DETAILS | Trang lỗi `could not find logout details` mà trưởng nhóm gặp khi bấm Back/Forward nhiều lần | **Chưa tái hiện** | E2E-08/09 (Back/Forward từng bước tới trang login, bấm dồn, bấm lại trang xác nhận cũ) không gặp. Trong oidc-provider 9.12.2, `checkXsrf` (`lib/shared/xsrf.js`) trả lỗi này khi phiên Provider không còn `state` của yêu cầu logout, ví dụ form xác nhận được gửi lại sau khi logout của phiên đó đã xong hoặc phiên đã bị xóa (`xsrf` sai khi còn `state` thì là `xsrf token invalid`). Đây là trang lỗi mặc định của Provider: không có dữ liệu bảo vệ, không khôi phục phiên, nhưng không có đường quay lại app. Đề xuất `renderError` riêng thuộc phạm vi Provider (Quang). Cần bước tái hiện cụ thể (Chrome có giao diện). |
| BROWSERS | Trình duyệt khác Chrome | **NOT RUN** | Phạm vi demo chỉ Chrome. |
