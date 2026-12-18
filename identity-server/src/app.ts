import express from "express";
import { Provider, errors } from "oidc-provider";
import { securityHeaders } from "./security/headers.js";
import type { AppConfig } from "./config.js";
import { userRouter } from "./users/user.routes.js";
import { interactionRouter, type AuthenticateUser } from "./interactions/routes.js";
import { findUserById } from "./users/authentication.js";
import { PostgresOidcAdapter } from "./oidc/postgres-adapter.js";
import { protectedProfileRouter } from "./resources/protected-profile.js";
import { registerOidcAudit } from "./audit/oidc-events.js";
import { createInteractionAudit } from "./audit/interaction-events.js";
import { accountPages, expiredPage } from "./users/account-pages.js";
import { formNavigation, interactionScript } from "./interactions/form-navigation.js";

/**
 * CORS riêng cho Registration API.
 * OIDC Provider's clientBasedCORS chỉ bảo vệ các endpoint của Provider,
 * không tự áp dụng cho Express route /api/users.
 */
function registrationCors(allowedOrigin: string, issuer: string): express.RequestHandler {
  return (req, res, next) => {
    const origin = req.get("Origin");

    // Requests không phải cross-origin (ví dụ curl/server-to-server) vẫn được phép.
    if (!origin) return next();

    // Our own registration page uses same-origin fetch. This is not a CORS grant:
    // no additional Access-Control-Allow-Origin/Headers values are emitted.
    if (origin === new URL(issuer).origin) return next();

    if (origin !== allowedOrigin) {
      return res.status(403).json({
        error: {
          code: "ORIGIN_NOT_ALLOWED",
          message: "Origin không được phép truy cập API đăng ký.",
        },
      });
    }

    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");

    if (req.method === "OPTIONS") {
      res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
      res.setHeader("Access-Control-Allow-Headers", "Content-Type");
      res.setHeader("Access-Control-Max-Age", "600");
      return res.sendStatus(204);
    }

    return next();
  };
}

export function createApp(config: AppConfig, authenticateUser?: AuthenticateUser) {
  const app = express();
  app.disable("x-powered-by");
  app.use(securityHeaders(config.issuer, config.corsOrigin));

  // A1: JSON body parser và Registration API. S4 applies security headers above.
  app.use("/api/users", registrationCors(config.corsOrigin, config.issuer));
  app.use(express.json({ limit: "10kb" }));
  app.get("/health", (_req, res) => res.json({ status: "ok" }));
  app.use("/api/users", userRouter);
  app.use(accountPages(config.postLogoutRedirectUri));
  app.get("/assets/interaction.js", (_req, res) => res.type("js").send(interactionScript));

  // O1: giữ nguyên OIDC Provider configuration và Discovery middleware.
  let oidcAudit: ReturnType<typeof registerOidcAudit> | undefined;
  const provider = new Provider(config.issuer, {
    clients: [
      {
        client_id: config.clientId,
        token_endpoint_auth_method: "none",
        response_types: ["code"],
        grant_types: ["authorization_code", "refresh_token"],
        redirect_uris: [config.redirectUri],
        post_logout_redirect_uris: [config.postLogoutRedirectUri],
      },
    ],
    // Refresh grant is only enabled by oidc-provider when offline_access is advertised.
    // Preserve older deployments whose configured scopes predate M3.
    scopes: [...new Set([...config.scopes.filter(scope => scope !== "api:read"), "offline_access"])],
    adapter: name => new PostgresOidcAdapter(name, config.adapterKey),
    ttl: { AccessToken: 300, RefreshToken: 3600 },
    rotateRefreshToken: true,
    // SPA tokens must die with the Provider session: the default exempts offline_access, so a
    // confirmed RP logout would leave the grant (and RT) usable if the client's revocation failed.
    // Refresh tokens are still issued for offline_access, but bound to the session.
    expiresWithSession: () => true,
    // Preserve Provider 9.12.2's default return value and audit the live AT.
    // Returning false does not skip token-model revokeByGrantId(): our adapter
    // fences the grant and deletes its artifacts, including Grant and its RTs.
    // The callback runs after token.destroy(); reauthorization needs a new Grant.
    revokeGrantPolicy(ctx) {
      if (ctx.oidc.route === "revocation" && ctx.oidc.entities.AccessToken) {
        oidcAudit?.directAccessTokenRevocation(ctx);
        return false;
      }
      return true;
    },
    claims: { email: ["email"] },
    pkce: { required: () => true },
    interactions: { url: (_ctx, interaction) => `/interaction/${interaction.uid}` },
    async findAccount(_ctx, sub) {
      const user = await findUserById(sub);
      if (!user) return undefined;
      return {
        accountId: user.id,
        async claims(_use, scope) {
          return scope.split(" ").includes("email") ? { sub: user.id, email: user.email } : { sub: user.id };
        },
      };
    },
    clientBasedCORS(_ctx, origin, client) {
      return origin === config.corsOrigin && client.clientId === config.clientId;
    },
    cookies: { keys: config.cookieKeys },
    features: {
      devInteractions: { enabled: false },
      revocation: { enabled: true },
      rpInitiatedLogout: {
        enabled: true,
        logoutSource(ctx, form) {
          // React has already cleared its own session before this Provider confirmation.
          // Keep the library-generated form and its XSRF token unchanged.
          ctx.type = "html";
          ctx.body = `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Đăng xuất — APP-04</title><link rel="stylesheet" href="/assets/logout.css"></head><body><main><div class="brand"><span class="brand-mark">A4</span><span>APP-04 Identity Server</span></div><p class="eyebrow">Quản lý phiên đăng nhập</p><span class="status">✓ Đã đăng xuất khỏi ứng dụng</span><h1>Tiếp tục với Identity Server?</h1><p>Phiên trong ứng dụng mẫu đã kết thúc. Bạn có thể kết thúc cả phiên tại Identity Server hoặc giữ phiên đó để lần đăng nhập tiếp theo có thể bỏ qua bước nhập mật khẩu.</p><div class="choice"><h2>Chọn cách tiếp tục</h2><p>Dù chọn cách nào, dữ liệu và phiên của ứng dụng mẫu vẫn đã được xóa.</p></div>${form}<div class="actions"><button autofocus class="primary" type="submit" form="op.logoutForm" value="yes" name="logout">Đăng xuất khỏi Identity Server</button><button type="submit" form="op.logoutForm">Giữ phiên tại Identity Server</button></div></main></body></html>`;
        },
      },
      resourceIndicators: {
        enabled: true,
        getResourceServerInfo(_ctx, resource, client) {
          if (client.clientId !== config.clientId || resource !== `${config.issuer}/api`) {
            throw new errors.InvalidTarget();
          }
          return { scope: "api:read", audience: `${config.issuer}/api`, accessTokenFormat: "opaque" };
        },
      },
    },
  });
  app.locals.oidcProvider = provider;
  oidcAudit = registerOidcAudit(provider, config.clientId);
  const providerAudit = oidcAudit;
  const interactionAudit = createInteractionAudit(config.clientId);
  app.locals.oidcAudit = { async drain() {
    await Promise.all([providerAudit.drain(), interactionAudit.drain()]);
  } };

  app.use("/interaction", formNavigation(config.issuer), express.urlencoded({ extended: false, limit: "10kb" }), interactionRouter(provider, authenticateUser, interactionAudit, config.postLogoutRedirectUri));
  app.use("/interaction", (error: unknown, req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (!(error instanceof errors.SessionNotFound)) return next(error);
    res.set("Cache-Control", "no-store");
    if (req.method === "POST" && req.get("X-APP04-Form") !== "1" && req.get("Accept")?.includes("text/html")) return res.redirect(303, "/interaction/expired");
    return res.status(400).type("html").send(expiredPage(config.postLogoutRedirectUri));
  });
  app.use("/api/protected", protectedProfileRouter(provider, config.corsOrigin));
  app.use(provider.callback());

  // Body parser errors are returned using the Registration API error shape.
  app.use((error: unknown, _req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (res.headersSent) return next(error);

    const candidate = error as { status?: unknown; type?: unknown } | null;
    if (candidate?.type === "entity.too.large" || candidate?.status === 413) {
      return res.status(413).json({
        error: {
          code: "PAYLOAD_TOO_LARGE",
          message: "Request body vượt quá giới hạn 10 KB.",
        },
      });
    }

    if (candidate?.type === "entity.parse.failed") {
      return res.status(400).json({
        error: {
          code: "INVALID_JSON",
          message: "Request body phải là JSON hợp lệ.",
        },
      });
    }

    if (candidate?.status === 400) {
      return res.status(400).json({
        error: {
          code: "BAD_REQUEST",
          message: "Yêu cầu không hợp lệ.",
        },
      });
    }

    // Error messages from dependencies may contain credentials or request data.
    console.error("Unhandled request error");

    return res.status(500).json({
      error: {
        code: "INTERNAL_ERROR",
        message: "Đã xảy ra lỗi máy chủ.",
      },
    });
  });

  return app;
}
