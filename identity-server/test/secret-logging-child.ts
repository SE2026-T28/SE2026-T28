import { createHash, randomBytes, randomUUID } from "node:crypto";
import { writeSync } from "node:fs";
import { getPrisma } from "../src/db/prisma.js";
import { createIntegrationTestContext } from "./helpers.js";
import { authenticateUser } from "../src/users/authentication.js";

const password = "M4_RAW_PASSWORD_SENTINEL";
const pepper = "M4_PEPPER_SENTINEL_012345678901234567890123456";
const providerFailure = "M4_PROVIDER_FAILURE_SENTINEL";
let context: Awaited<ReturnType<typeof createIntegrationTestContext>> | undefined;
let manifest: Record<string, string> = {};
try {
  process.env.NODE_ENV = "test"; process.env.MFA_MOCK_ENABLED = "true";
  process.env.MFA_DEMO_CODE_ENABLED = "true"; process.env.MFA_CODE_PEPPER = pepper;
  context = await createIntegrationTestContext(authenticateUser);
  const issuer = context.baseUrl; const email = context.fixtures.email();
  const registered = await context.fixtures.track(() => fetch(`${issuer}/api/users/register`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, password }) }));
  if (registered.status !== 201) throw new Error("registration did not execute");
  const account = await authenticateUser(email, password); if (!account) throw new Error("authentication did not execute");
  const stored = await getPrisma().user.findUnique({ where: { id: account.id }, select: { passwordHash: true } }); if (!stored) throw new Error("hash lookup did not execute");
  const verifier = randomBytes(32).toString("base64url"); const jar = new Map<string, string>();
  const request = async (url: URL | string, init: RequestInit = {}) => { const headers = new Headers(init.headers); headers.set("cookie", [...jar].map(([k, v]) => `${k}=${v}`).join("; ")); const response = await fetch(url, { ...init, headers, redirect: "manual" }); for (const header of response.headers.getSetCookie()) { const pair = header.split(";")[0]!; const at = pair.indexOf("="); if (at > 0) jar.set(pair.slice(0, at), pair.slice(at + 1)); } return response; };
  const post = (path: string, fields: Record<string, string>) => request(new URL(path, issuer), { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(fields) });
  const auth = new URL(`${issuer}/auth`); for (const [key, value] of Object.entries({ client_id: "app04-react-demo", response_type: "code", redirect_uri: "http://localhost:5173/callback", scope: "openid email offline_access", state: "m4-secret", nonce: "m4-secret-nonce", prompt: "consent", code_challenge: createHash("sha256").update(verifier).digest("base64url"), code_challenge_method: "S256" })) auth.searchParams.set(key, value);
  const start = await request(auth); const loginPath = start.headers.get("location"); if (!loginPath) throw new Error("login did not start");
  const loginHtml = await (await request(new URL(loginPath, issuer))).text(); const loginCsrf = loginHtml.match(/name="csrf" value="([a-f0-9]+)"/)?.[1]; if (!loginCsrf) throw new Error("login csrf missing");
  const passwordResult = await post(`${loginPath}/login`, { email, password, csrf: loginCsrf }); const mfaHtml = await passwordResult.text(); const mfaCsrf = mfaHtml.match(/name="csrf" value="([a-f0-9]+)"/)?.[1]; const demoCode = mfaHtml.match(/MOCK — LOCAL\/TEST ONLY:<\/strong> <code>(\d{6})<\/code>/)?.[1]; if (!mfaCsrf || !demoCode) throw new Error("mfa challenge did not render");
  const browserCookie = jar.get("app04_mfa_browser"); if (!browserCookie) throw new Error("browser binding missing");
  const verified = await post(`${loginPath}/mfa`, { csrf: mfaCsrf, code: demoCode }); if (verified.status !== 303) throw new Error("mfa did not complete");
  let destination = new URL(verified.headers.get("location")!, issuer); for (let i = 0; i < 8 && destination.origin === issuer; i++) { if (destination.pathname.startsWith("/interaction/")) { const html = await (await request(destination)).text(); const csrf = html.match(/name="csrf" value="([a-f0-9]+)"/)?.[1]; const next = await post(`${destination.pathname}/consent`, { allow: "yes", csrf: csrf! }); destination = new URL(next.headers.get("location")!, issuer); } else { const next = await request(destination); destination = new URL(next.headers.get("location")!, issuer); } }
  const code = destination.searchParams.get("code"); if (!code) throw new Error("authorization code missing");
  const exchanged = await fetch(`${issuer}/token`, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ grant_type: "authorization_code", client_id: "app04-react-demo", redirect_uri: "http://localhost:5173/callback", code, code_verifier: verifier }) });
  const tokens = await exchanged.json() as { access_token?: string; refresh_token?: string }; if (exchanged.status !== 200 || !tokens.access_token) throw new Error("token exchange failed");
  let refreshToken = tokens.refresh_token ?? ""; let refreshedToken = "";
  if (refreshToken) { const refresh = await fetch(`${issuer}/token`, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ grant_type: "refresh_token", client_id: "app04-react-demo", refresh_token: refreshToken }) }); if (refresh.status !== 200) throw new Error("refresh exchange failed"); const refreshed = await refresh.json() as { refresh_token?: string }; refreshedToken = refreshed.refresh_token ?? ""; }
  manifest = { password, passwordHash: stored.passwordHash, demoCode, pepper, browserCookie, authorizationCode: code, accessToken: tokens.access_token, refreshToken, refreshedToken, providerFailure };
} finally { await context?.close(); }
const fd = Number(process.env.M4_SECRET_CONTROL_FD ?? "3");
writeSync(fd, JSON.stringify(manifest), undefined, "utf8");
console.log("M4_SECRET_FLOW_COMPLETE");