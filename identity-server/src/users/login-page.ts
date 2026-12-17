export type LoginPageError = "invalid_credentials" | "expired_interaction";

export interface LoginPageOptions {
  uid: string;
  /** Interaction-bound token generated and verified by the interaction handler. */
  csrfToken: string;
  error?: LoginPageError;
  /** External progressive-enhancement asset; omitted by standalone renderer callers. */
  enhanced?: boolean;
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    switch (character) {
      case "&": return "&amp;";
      case "<": return "&lt;";
      case ">": return "&gt;";
      case '"': return "&quot;";
      case "'": return "&#39;";
      default: return character;
    }
  });
}

/**
 * Render the Identity Server-hosted login form used by the OIDC interaction.
 * No inline JS/CSS is emitted, so the existing Helmet CSP remains applicable.
 * The interaction handler must verify `csrf` before authenticating credentials.
 */
export function renderLoginPage(options: LoginPageOptions): string {
  if (typeof options.uid !== "string" || !options.uid.trim()) {
    throw new TypeError("A non-empty interaction uid is required.");
  }
  if (typeof options.csrfToken !== "string" || !options.csrfToken.trim()) {
    throw new TypeError("A session-bound CSRF token is required.");
  }

  const action = `/interaction/${encodeURIComponent(options.uid)}/login`;
  const errorMessage = options.error === "invalid_credentials"
    ? "Email hoặc mật khẩu không chính xác. Vui lòng thử lại."
    : options.error === "expired_interaction"
      ? "Phiên đăng nhập đã hết hạn. Vui lòng quay lại ứng dụng và thử lại."
      : "";

  const errorMarkup = errorMessage
    ? `<p id="login-error" role="alert">${errorMessage}</p>`
    : "";

  return `<!doctype html>
<html lang="vi">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="referrer" content="no-referrer">
    <title>Đăng nhập — APP-04</title>
    <link rel="stylesheet" href="/assets/auth.css">
    ${options.enhanced ? '<script defer src="/assets/interaction.js"></script>' : ""}
  </head>
  <body>
    <main>
      <aside class="auth-side" aria-label="Giới thiệu Identity Server"><div class="brand"><span class="brand-mark">A4</span><span>APP-04 Identity Server</span></div><div><h2>Một lần xác thực.<br>Nhiều lớp bảo vệ.</h2><p>Ứng dụng mẫu chuyển bạn đến Identity Server để đăng nhập an toàn qua OpenID Connect.</p></div><span class="side-foot">AUTHORIZATION CODE + PKCE</span></aside>
      <section class="auth-content" aria-label="Biểu mẫu đăng nhập">
      <p class="eyebrow">Bước 01 / Xác thực tài khoản</p>
      <h1>Đăng nhập</h1>
      <p class="intro">Đăng nhập vào tài khoản Identity Server để tiếp tục.</p>
      ${errorMarkup}
      <form method="post" action="${escapeHtml(action)}" accept-charset="UTF-8">
        <input type="hidden" name="csrf" value="${escapeHtml(options.csrfToken)}">
        <div>
          <label for="email">Email</label>
          <input id="email" name="email" type="email" autocomplete="username" maxlength="254" required>
        </div>
        <div>
          <label for="password">Mật khẩu</label>
          <input id="password" name="password" type="password" autocomplete="current-password" minlength="8" maxlength="128" required>
        </div>
        <button type="submit">Đăng nhập</button>
      </form>
      <p class="helper">Chưa có tài khoản? <a href="/register">Đăng ký</a></p>
      </section>
    </main>
  </body>
</html>`;
}
