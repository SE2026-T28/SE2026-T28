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

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);
}

export function expiredPage(clientHome: string): string {
  return `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Phiên đã kết thúc</title><link rel="stylesheet" href="/assets/account.css"></head><body><main><h1>Phiên đăng nhập đã kết thúc</h1><p>Yêu cầu này đã hết hạn hoặc không còn khả dụng. Không cần gửi lại biểu mẫu cũ. Hãy quay lại ứng dụng để bắt đầu một lần đăng nhập mới.</p><a href="${escapeHtml(clientHome)}">Quay lại ứng dụng để đăng nhập</a></main></body></html>`;
}

export function accountPages(clientHome: string): Router {
  const router = Router();
  router.get("/assets/account.css", (_req, res) => res.type("css").send(accountCss));
  router.get("/assets/registration.js", (_req, res) => res.type("js").send(registrationScript));
  router.get("/register", (_req, res) => {
    res.set("Cache-Control", "no-store").type("html").send(`<!doctype html>
<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Đăng ký — APP-04</title><link rel="stylesheet" href="/assets/account.css"><script defer src="/assets/registration.js"></script></head>
<body><main><h1>Đăng ký tài khoản</h1><p>Tạo tài khoản Identity Server. Sau đó đăng nhập và xác minh MFA như bình thường.</p>
<p id="registration-message" role="alert" aria-live="polite"></p>
<form id="registration" method="post" action="/register" novalidate>
<label for="email">Email</label><input id="email" name="email" type="email" autocomplete="username" maxlength="254" required>
<label for="password">Mật khẩu (8–128 ký tự)</label><input id="password" name="password" type="password" autocomplete="new-password" minlength="8" maxlength="128" required>
<label for="confirmPassword">Xác nhận mật khẩu</label><input id="confirmPassword" name="confirmPassword" type="password" autocomplete="new-password" minlength="8" maxlength="128" required>
<button type="submit" disabled>Đăng ký</button></form><noscript><p>Trang đăng ký cần JavaScript. Vui lòng bật JavaScript rồi tải lại trang; không gửi mật khẩu qua URL.</p></noscript>
<section id="registration-success" hidden tabindex="-1" role="status"><h2>Đăng ký thành công</h2><p>Tài khoản đã được tạo. Tiếp tục đăng nhập từ ứng dụng; đăng ký không tạo phiên đăng nhập.</p><a href="${escapeHtml(clientHome)}">Tiếp tục đăng nhập</a></section>
<p>Đã có tài khoản? <a href="${escapeHtml(clientHome)}">Quay lại ứng dụng để đăng nhập</a></p></main></body></html>`);
  });
  // No credential-bearing native form POST is accepted on the presentation route.
  router.post("/register", (_req, res) => res.redirect(303, "/register"));
  router.get("/interaction/expired", (_req, res) => res.status(400).set("Cache-Control", "no-store").type("html").send(expiredPage(clientHome)));
  return router;
}
