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
    try {
      const response = await fetch(form.action, { method: 'POST', credentials: 'same-origin',
        headers: { 'X-APP04-Form': '1', 'Content-Type': 'application/x-www-form-urlencoded' }, body: data });
      form.querySelectorAll('input[type=password],input[name=code]').forEach(input => input.value = '');
      if (response.headers.get('content-type')?.includes('application/json')) {
        const result = await response.json();
        const target = new URL(result.redirect, location.origin);
        if (target.origin !== location.origin || !target.pathname.startsWith('/auth/')) throw new Error('Invalid navigation');
        location.replace(target.href);
        return;
      }
      const html = new DOMParser().parseFromString(await response.text(), 'text/html');
      const main = html.querySelector('main');
      if (!main) throw new Error('Invalid page');
      document.querySelector('main').replaceWith(document.importNode(main, true));
      // The address remains a credential-free GET interaction, even while MFA is displayed.
      history.replaceState(null, '', form.action.replace(/\/(login|mfa|consent)$/, ''));
    } catch {
      // Do not retry a POST: it may already have completed. Start a fresh OIDC flow instead.
      location.replace('/interaction/expired');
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
