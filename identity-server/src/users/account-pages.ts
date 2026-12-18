import { Router } from "express";

/** External assets keep the existing script-src/style-src 'self' policy intact. */
export const registrationScript = String.raw`
(() => {
  const form = document.querySelector('#registration');
  const message = document.querySelector('#registration-message');
  const submit = form.querySelector('button');
  const success = document.querySelector('#registration-success');
  let pending = false;
  submit.disabled = false;
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (pending) return;
    message.textContent = '';
    const email = form.elements.email.value.trim().toLowerCase();
    const password = form.elements.password.value;
    const confirm = form.elements.confirmPassword.value;
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      message.textContent = 'Email không hợp lệ.'; return;
    }
    if (password.length < 8 || password.length > 128) {
      message.textContent = 'Mật khẩu phải có từ 8 đến 128 ký tự.'; return;
    }
    if (password !== confirm) { message.textContent = 'Mật khẩu xác nhận không khớp.'; return; }
    pending = true;
    submit.disabled = true;
    submit.textContent = 'Đang đăng ký…';
    form.setAttribute('aria-busy', 'true');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch('/api/users/register', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin', signal: controller.signal,
        body: JSON.stringify({ email, password }),
      });
      if (response.status === 201) {
        form.reset(); form.hidden = true; success.hidden = false;
        success.focus();
      } else if (response.status === 409) {
        message.textContent = 'Email đã được đăng ký. Vui lòng đăng nhập hoặc dùng email khác.';
      } else if (response.status === 400) {
        message.textContent = 'Email hoặc mật khẩu không hợp lệ. Vui lòng kiểm tra lại.';
      } else {
        message.textContent = 'Chưa thể đăng ký. Vui lòng thử lại sau.';
      }
    } catch {
      message.textContent = 'Không thể kết nối máy chủ. Vui lòng thử lại sau.';
    } finally {
      clearTimeout(timeout);
      form.elements.password.value = '';
      form.elements.confirmPassword.value = '';
      pending = false; submit.disabled = false; submit.textContent = 'Đăng ký';
      form.removeAttribute('aria-busy');
    }
  });
})();
`;

export const accountCss = `
:root { font-family: system-ui, sans-serif; color: #172033; background: #f4f6fa; }
* { box-sizing: border-box; } body { margin: 0; padding: 1.25rem; }
main { max-width: 34rem; margin: 3rem auto; padding: 1.5rem; background: white; border: 1px solid #dce2ed; border-radius: .75rem; overflow-wrap: anywhere; }
h1 { font-size: 1.65rem; margin-top: 0; } p { line-height: 1.6; }
label { display: block; margin: 1rem 0 .35rem; font-weight: 600; }
input:not([type=hidden]) { display: block; width: 100%; padding: .7rem; border: 1px solid #7b879a; border-radius: .3rem; font: inherit; }
button { margin: 1rem .5rem 0 0; padding: .7rem 1rem; font: inherit; cursor: pointer; }
button:disabled { cursor: wait; } a { color: #174fb5; } [role=alert] { color: #a31b27; }
:focus-visible { outline: 3px solid #597cf0; outline-offset: 3px; }
@media(max-width: 480px) { body { padding: .75rem; } main { margin: .75rem auto; padding: 1rem; } }
`;

export const logoutCss = `
:root { font-family: system-ui, -apple-system, "Segoe UI", sans-serif; color: #172033; background: #f4f6fb; }
* { box-sizing: border-box; }
body { margin: 0; min-height: 100vh; padding: 28px 16px; background: radial-gradient(900px 480px at 50% 0, #e6ecff, #f4f6fb 70%); }
main { width: min(100%, 640px); margin: min(9vh, 80px) auto; padding: clamp(28px, 5vw, 48px); background: #fff; border: 1px solid #dce2ed; border-radius: 18px; box-shadow: 0 12px 32px rgb(16 24 40 / 8%); }
.brand { display: flex; align-items: center; gap: 12px; font-weight: 750; font-size: 18px; }
.brand-mark { display: grid; place-items: center; width: 40px; height: 40px; border-radius: 10px; background: #3156e8; color: #fff; font-size: 14px; }
.eyebrow { margin: 42px 0 10px; color: #3156e8; font-size: 12px; font-weight: 750; letter-spacing: .12em; text-transform: uppercase; }
h1 { margin: 0 0 12px; font-size: clamp(28px, 5vw, 38px); line-height: 1.16; }
p { color: #5b6579; line-height: 1.6; }
.status { display: inline-flex; align-items: center; gap: 8px; padding: 7px 12px; border-radius: 999px; background: #e7f6ee; color: #176a3d; font-size: 13px; font-weight: 700; }
.choice { margin: 28px 0 20px; padding: 20px; background: #f6f8fc; border: 1px solid #e2e6ef; border-radius: 12px; }
.choice h2 { margin: 0 0 6px; font-size: 17px; }
.choice p { margin: 0; }
.actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 22px; }
button { min-height: 46px; padding: 10px 16px; border-radius: 9px; border: 1px solid #dce2ed; background: white; color: #172033; font: inherit; font-weight: 650; cursor: pointer; }
button:hover { background: #f2f5ff; }
button.primary { background: #3156e8; border-color: #3156e8; color: white; }
button.primary:hover { background: #2445c9; }
:focus-visible { outline: 3px solid #597cf0; outline-offset: 3px; }
@media (max-width: 520px) { main { margin: 18px auto; } .actions { flex-direction: column; } button { width: 100%; } }
`;

export const authCss = `
:root { font-family: system-ui, -apple-system, "Segoe UI", sans-serif; color: #172033; background: #f4f6fb; }
* { box-sizing: border-box; }
body { margin: 0; min-height: 100vh; padding: 24px; display: grid; place-items: center; background: radial-gradient(1100px 620px at 50% -10%, #e6ecff, #f4f6fb 65%); }
main { display: grid; grid-template-columns: minmax(270px, .9fr) minmax(340px, 1fr); width: min(100%, 980px); min-height: 560px; overflow: hidden; background: #fff; border: 1px solid #dce2ed; border-radius: 18px; box-shadow: 0 12px 32px rgb(16 24 40 / 8%); }
.auth-side { display: flex; flex-direction: column; justify-content: space-between; padding: clamp(28px, 4vw, 42px); color: #fff; background: linear-gradient(145deg, #253f8b, #14213f 76%); }
.brand { display: flex; align-items: center; gap: 12px; font-weight: 750; font-size: 18px; }
.brand-mark { display: grid; place-items: center; width: 40px; height: 40px; border-radius: 10px; background: #3156e8; font-size: 14px; }
.auth-side h2 { max-width: 320px; margin: 0 0 12px; font-size: clamp(28px, 3vw, 38px); line-height: 1.17; }
.auth-side p { max-width: 330px; color: #d8e3ff; line-height: 1.6; }
.side-foot { font-size: 12px; font-weight: 700; letter-spacing: .1em; color: #b9cbff; }
.auth-content { display: flex; flex-direction: column; justify-content: center; padding: clamp(28px, 5vw, 54px); min-width: 0; }
.eyebrow { margin: 0 0 10px; color: #3156e8; font-size: 12px; font-weight: 750; letter-spacing: .12em; text-transform: uppercase; }
h1 { margin: 0 0 12px; font-size: clamp(28px, 3vw, 36px); line-height: 1.2; }
.intro, .helper { margin: 0 0 26px; color: #5b6579; line-height: 1.6; }
.helper { margin: 20px 0 0; }
.permission-title { margin: 0 0 12px; font-size: 16px; }
.permissions { margin: 0; padding: 0; list-style: none; border: 1px solid #e2e6ef; border-radius: 10px; overflow: hidden; }
.permissions li { display: flex; flex-direction: column; gap: 3px; padding: 11px 14px; background: #f6f8fc; }
.permissions li + li { border-top: 1px solid #e2e6ef; }
.permissions code { color: #1f3f99; font-size: 14px; font-weight: 750; }
.permissions span { color: #5b6579; font-size: 13px; }
.consent-note { margin: 18px 0 0; color: #5b6579; font-size: 13px; line-height: 1.5; }
.consent-actions { display: flex; gap: 10px; }
.consent-actions button { width: auto; flex: 1; }
.consent-actions button.secondary { color: #172033; border-color: #dce2ed; background: #fff; }
.consent-actions button.secondary:hover { background: #f2f5ff; }
label { display: block; margin: 18px 0 7px; font-weight: 650; }
input:not([type=hidden]) { display: block; width: 100%; min-height: 48px; padding: 11px 13px; border: 1px solid #9aa7bd; border-radius: 9px; background: #fff; color: #172033; font: inherit; }
input:focus { border-color: #3156e8; outline: 3px solid #d8e2ff; }
button { width: 100%; min-height: 48px; margin-top: 26px; padding: 11px 16px; border: 1px solid #3156e8; border-radius: 9px; background: #3156e8; color: #fff; font: inherit; font-weight: 700; cursor: pointer; }
button:hover { background: #2445c9; }
button:disabled { cursor: wait; opacity: .7; }
a { color: #2445c9; font-weight: 650; }
[role=alert] { padding: 12px 14px; border: 1px solid #f6c9c2; border-radius: 9px; background: #fff2f0; color: #a3291b; }
#registration-message:empty { display: none; }
#registration-success { padding: 18px; border: 1px solid #b9e5cc; border-radius: 10px; background: #e7f6ee; }
#registration-success h2 { margin: 0 0 8px; color: #176a3d; font-size: 19px; }
#registration-success p { margin: 0 0 12px; line-height: 1.5; }
.mfa-meta { padding: 12px 14px; border: 1px solid #e2e6ef; border-radius: 9px; background: #f6f8fc; color: #5b6579; font-size: 14px; line-height: 1.5; }
.mfa-meta time { display: block; color: #172033; font-weight: 650; overflow-wrap: anywhere; }
aside[aria-label="MFA mock demo code"] { margin-top: 16px; padding: 14px; border: 1px solid #c7d8ff; border-radius: 9px; background: #eaf1ff; color: #1f3f99; }
aside[aria-label="MFA mock demo code"] strong { display: block; font-size: 12px; letter-spacing: .06em; }
aside[aria-label="MFA mock demo code"] code { display: inline-block; margin-top: 8px; font-size: 22px; font-weight: 750; letter-spacing: .14em; }
aside[aria-label="MFA mock demo code"] p { margin: 8px 0 0; font-size: 13px; line-height: 1.5; }
:focus-visible { outline: 3px solid #597cf0; outline-offset: 3px; }
@media (max-width: 720px) { body { padding: 16px; } main { grid-template-columns: 1fr; min-height: 0; } .auth-side { min-height: 170px; gap: 20px; } .auth-side h2 { font-size: 24px; } .side-foot { display: none; } .auth-content { padding: 30px; } }
@media (max-width: 420px) { body { padding: 10px; } .auth-side, .auth-content { padding: 24px; } }
`;

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);
}

export function expiredPage(clientHome: string): string {
  return `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Phiên đã kết thúc</title><link rel="stylesheet" href="/assets/account.css"></head><body><main><h1>Phiên đăng nhập đã kết thúc</h1><p>Yêu cầu này đã hết hạn hoặc không còn khả dụng. Không cần gửi lại biểu mẫu cũ. Hãy quay lại ứng dụng để bắt đầu một lần đăng nhập mới.</p><a href="${escapeHtml(clientHome)}">Quay lại ứng dụng để đăng nhập</a></main></body></html>`;
}

export function accountPages(clientHome: string): Router {
  const router = Router();
  router.get("/assets/account.css", (_req, res) => res.type("css").send(accountCss));
  router.get("/assets/logout.css", (_req, res) => res.type("css").send(logoutCss));
  router.get("/assets/auth.css", (_req, res) => res.type("css").send(authCss));
  router.get("/assets/registration.js", (_req, res) => res.type("js").send(registrationScript));
  router.get("/register", (_req, res) => {
    res.set("Cache-Control", "no-store").type("html").send(`<!doctype html>
<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Đăng ký — APP-04</title><link rel="stylesheet" href="/assets/auth.css"><script defer src="/assets/registration.js"></script></head>
<body><main><aside class="auth-side" aria-label="Giới thiệu Identity Server"><div class="brand"><span class="brand-mark">A4</span><span>APP-04 Identity Server</span></div><div><h2>Bắt đầu với một tài khoản an toàn.</h2><p>Tạo tài khoản tại Identity Server, sau đó quay lại ứng dụng để đăng nhập qua OpenID Connect.</p></div><span class="side-foot">SECURE REGISTRATION / OIDC</span></aside><section class="auth-content" aria-label="Biểu mẫu đăng ký"><p class="eyebrow">Tạo tài khoản / Bước đầu tiên</p><h1>Đăng ký tài khoản</h1><p class="intro">Điền thông tin bên dưới. Đăng ký thành công sẽ không tự đăng nhập.</p>
<p id="registration-message" role="alert" aria-live="polite"></p>
<form id="registration" method="post" action="/register" novalidate>
<label for="email">Email</label><input id="email" name="email" type="email" autocomplete="username" maxlength="254" required>
<label for="password">Mật khẩu (8–128 ký tự)</label><input id="password" name="password" type="password" autocomplete="new-password" minlength="8" maxlength="128" required>
<label for="confirmPassword">Xác nhận mật khẩu</label><input id="confirmPassword" name="confirmPassword" type="password" autocomplete="new-password" minlength="8" maxlength="128" required>
<button type="submit" disabled>Đăng ký</button></form><noscript><p>Trang đăng ký cần JavaScript. Vui lòng bật JavaScript rồi tải lại trang; không gửi mật khẩu qua URL.</p></noscript>
<section id="registration-success" hidden tabindex="-1" role="status"><h2>Đăng ký thành công</h2><p>Tài khoản đã được tạo. Tiếp tục đăng nhập từ ứng dụng; đăng ký không tạo phiên đăng nhập.</p><a href="${escapeHtml(clientHome)}">Tiếp tục đăng nhập</a></section>
<p class="helper">Đã có tài khoản? <a href="${escapeHtml(clientHome)}">Quay lại ứng dụng để đăng nhập</a></p></section></main></body></html>`);
  });
  // No credential-bearing native form POST is accepted on the presentation route.
  router.post("/register", (_req, res) => res.redirect(303, "/register"));
  router.get("/interaction/expired", (_req, res) => res.status(400).set("Cache-Control", "no-store").type("html").send(expiredPage(clientHome)));
  return router;
}
