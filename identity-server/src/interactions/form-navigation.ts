import type { RequestHandler } from "express";

export const interactionScript = String.raw`
(() => {
  let pending = false;
  document.addEventListener('submit', async event => {
    const form = event.target;
    if (!(form instanceof HTMLFormElement) || !form.action.startsWith(location.origin + '/interaction/')) return;
    event.preventDefault();
    if (pending) return;
    pending = true;
    const data = new URLSearchParams(new FormData(form));
    if (event.submitter && event.submitter.name) data.set(event.submitter.name, event.submitter.value);
    form.querySelectorAll('input[type=password],input[name=code]').forEach(input => input.value = '');
    form.querySelectorAll('button').forEach(button => button.disabled = true);
    const failure = message => {
      const panel = document.createElement('section');
      panel.setAttribute('role', 'alert');
      const text = document.createElement('p');
      text.textContent = message;
      const recovery = document.createElement('a');
      recovery.href = location.pathname.replace(/\/(login|mfa|consent)$/, '');
      recovery.textContent = 'Tải lại biểu mẫu (không gửi lại dữ liệu)';
      panel.append(text, recovery);
      form.replaceWith(panel);
    };
    try {
      const response = await fetch(form.action, { method: 'POST', credentials: 'same-origin',
        headers: { 'X-APP04-Form': '1', 'Content-Type': 'application/x-www-form-urlencoded' }, body: data });
      form.querySelectorAll('input[type=password],input[name=code]').forEach(input => input.value = '');
      if (response.status >= 500) {
        failure('Máy chủ chưa thể xử lý yêu cầu. Không gửi lại dữ liệu; hãy tải lại biểu mẫu trước khi thử lại.');
        return;
      }
      if (response.status === 403) {
        failure('Yêu cầu không vượt qua kiểm tra bảo mật. Hãy tải lại biểu mẫu trước khi thử lại.');
        return;
      }
      if (response.status === 409) {
        failure('Yêu cầu trước đang được xử lý. Không gửi lại dữ liệu; hãy tải lại biểu mẫu trước khi thử lại.');
        return;
      }
      if (response.headers.get('content-type')?.includes('application/json')) {
        if (!response.ok) {
          failure('Yêu cầu không hợp lệ. Hãy tải lại biểu mẫu trước khi thử lại.');
          return;
        }
        const result = await response.json();
        if (typeof result.redirect !== 'string' || !result.redirect) throw new Error('Invalid navigation');
        const target = new URL(result.redirect, location.origin);
        if (target.origin !== location.origin || !target.pathname.startsWith('/auth/')) throw new Error('Invalid navigation');
        location.replace(target.href);
        return;
      }
      const html = new DOMParser().parseFromString(await response.text(), 'text/html');
      const main = html.querySelector('main');
      if (!main) {
        failure('Yêu cầu không hợp lệ. Hãy tải lại biểu mẫu trước khi thử lại.');
        return;
      }
      document.querySelector('main').replaceWith(document.importNode(main, true));
      // The address remains a credential-free GET interaction, even while MFA is displayed.
      history.replaceState(null, '', form.action.replace(/\/(login|mfa|consent)$/, ''));
    } catch {
      // The POST may have completed. Never retry it or infer that the interaction expired.
      failure('Không thể xác nhận kết quả do lỗi kết nối hoặc phản hồi không hợp lệ. Không gửi lại dữ liệu; hãy tải lại biểu mẫu trước khi thử lại.');
    } finally { pending = false; }
  });
})();
`;

/** Presentation transport only. Provider still performs the original completion/CSRF/MFA checks. */
export function formNavigation(issuer: string): RequestHandler {
  return (req, res, next) => {
    if (req.method !== "POST" || req.get("X-APP04-Form") !== "1") return next();
    const end = res.end;
    res.end = function (...args: Parameters<typeof end>) {
      const destination = res.getHeader("Location");
      if (res.statusCode === 303 && typeof destination === "string" && !res.headersSent) {
        const target = new URL(destination, issuer);
        if (target.origin === new URL(issuer).origin && target.pathname.startsWith("/auth/")) {
          res.statusCode = 200;
          res.removeHeader("Location");
          res.removeHeader("Content-Length");
          res.setHeader("Content-Type", "application/json; charset=utf-8");
          res.setHeader("Cache-Control", "no-store");
          return end.call(res, JSON.stringify({ redirect: target.href }), "utf8", undefined);
        }
      }
      return end.apply(res, args);
    } as typeof end;
    next();
  };
}
