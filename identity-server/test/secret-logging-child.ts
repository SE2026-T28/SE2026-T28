import { createHash, randomBytes } from "node:crypto";
import { EventEmitter } from "node:events";
import { writeSync } from "node:fs";
import { getPrisma } from "../src/db/prisma.js";
import { createIntegrationTestContext } from "./helpers.js";
import { authenticateUser } from "../src/users/authentication.js";
import { createInteractionAudit } from "../src/audit/interaction-events.js";
import { registerOidcAudit } from "../src/audit/oidc-events.js";

const password = "M4_RAW_PASSWORD_SENTINEL", wrongPassword = "M4_WRONG_PASSWORD_SENTINEL";
const wrongMfa = "654321", pepper = "M4_PEPPER_SENTINEL_012345678901234567890123456";
const providerFailure = "M4_PROVIDER_FAILURE_SENTINEL", genericError = "M4_GENERIC_ERROR_SENTINEL";
const auditFailure = "M4_AUDIT_FAILURE_SENTINEL", genericEmail = "m4-generic-error@example.test";
let context: Awaited<ReturnType<typeof createIntegrationTestContext>> | undefined;
let manifest: Record<string, string> = {};
type Jar = Map<string, string>;
const cookieHeader = (jar: Jar) => [...jar].map(([key, value]) => `${key}=${value}`).join("; ");

try {
  process.env.NODE_ENV = "test"; process.env.MFA_MOCK_ENABLED = "true";
  process.env.MFA_DEMO_CODE_ENABLED = "true"; process.env.MFA_CODE_PEPPER = pepper;
  const authenticate = async (email: string, candidate: string) => email === genericEmail && candidate === genericError
    ? (() => { throw new Error(genericError); })() : authenticateUser(email, candidate);
  context = await createIntegrationTestContext(authenticate);
  const issuer = context.baseUrl, email = context.fixtures.email();
  const registered = await context.fixtures.track(() => fetch(`${issuer}/api/users/register`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, password }) }));
  if (registered.status !== 201) throw new Error("registration did not execute");
  const account = await authenticateUser(email, password); if (!account) throw new Error("authentication did not execute");
  const stored = await getPrisma().user.findUnique({ where: { id: account.id }, select: { passwordHash: true } }); if (!stored) throw new Error("hash lookup did not execute");
  const flow = async (state: string) => {
    const jar: Jar = new Map(), request = async (url: URL | string, init: RequestInit = {}) => {
      const headers = new Headers(init.headers); headers.set("cookie", cookieHeader(jar));
      const response = await fetch(url, { ...init, headers, redirect: "manual" });
      for (const header of response.headers.getSetCookie()) { const pair = header.split(";")[0]!; const at = pair.indexOf("="); if (at > 0) jar.set(pair.slice(0, at), pair.slice(at + 1)); }
      return response;
    };
    const auth = new URL(`${issuer}/auth`), verifier = randomBytes(32).toString("base64url");
    for (const [key, value] of Object.entries({ client_id: "app04-react-demo", response_type: "code", redirect_uri: "http://localhost:5173/callback", scope: "openid email offline_access", state, nonce: `${state}-nonce`, prompt: "consent", code_challenge: createHash("sha256").update(verifier).digest("base64url"), code_challenge_method: "S256" })) auth.searchParams.set(key, value);
    const started = await request(auth), loginPath = started.headers.get("location"); if (started.status !== 303 || !loginPath) throw new Error("authorization did not start");
    const html = await (await request(new URL(loginPath, issuer))).text(), csrf = html.match(/name="csrf" value="([a-f0-9]+)"/)?.[1]; if (!csrf) throw new Error("login csrf missing");
    return { jar, request, loginPath, csrf, verifier };
  };
  const post = (request: (url: URL | string, init?: RequestInit) => Promise<Response>, path: string, fields: Record<string, string>) => request(new URL(path, issuer), { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(fields) });
  const success = await flow("m4-success");
  const successPassword = await post(success.request, `${success.loginPath}/login`, { email, password, csrf: success.csrf });
  if (successPassword.status !== 200) throw new Error("success password path did not execute");
  const successHtml = await successPassword.text();
  const successCsrf = successHtml.match(/name="csrf" value="([a-f0-9]+)"/)?.[1];
  const successMfa = successHtml.match(/MOCK — LOCAL\/TEST ONLY:<\/strong> <code>(\d{6})<\/code>/)?.[1];
  if (!successCsrf || !successMfa) throw new Error("success MFA setup did not execute");
  const successMfaResponse = await post(success.request, `${success.loginPath}/mfa`, { csrf: successCsrf, code: successMfa });
  if (successMfaResponse.status !== 303) throw new Error("success MFA path did not execute");
  let callback: URL | undefined = new URL(successMfaResponse.headers.get("location")!, issuer);
  for (let step = 0; step < 12 && callback.origin === issuer; step++) {
    if (callback.pathname.startsWith("/interaction/")) {
      const html = await (await success.request(callback)).text();
      const csrf = html.match(/name="csrf" value="([a-f0-9]+)"/)?.[1];
      if (!csrf) throw new Error("consent CSRF missing");
      const consent = await post(success.request, `${callback.pathname}/consent`, { allow: "yes", csrf });
      if (consent.status !== 303) throw new Error("consent did not execute");
      callback = new URL(consent.headers.get("location")!, issuer);
      continue;
    }
    const response = await success.request(callback);
    if (response.status !== 303) throw new Error("success redirect did not execute");
    callback = new URL(response.headers.get("location")!, issuer);
  }
  if (callback.origin !== "http://localhost:5173") throw new Error("OAuth callback did not execute");
  const authorizationCode = callback.searchParams.get("code");
  if (!authorizationCode) throw new Error("authorization code missing");
  const exchanged = await fetch(`${issuer}/token`, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ grant_type: "authorization_code", client_id: "app04-react-demo", redirect_uri: "http://localhost:5173/callback", code: authorizationCode, code_verifier: success.verifier }) });
  if (exchanged.status !== 200) throw new Error("authorization-code exchange failed");
  const tokens = await exchanged.json() as { access_token?: string; id_token?: string; refresh_token?: string };
  if (!tokens.access_token) throw new Error("access token missing");
  if (!tokens.refresh_token) throw new Error("refresh token missing");
  if (typeof tokens.id_token !== "string" || tokens.id_token.length === 0) throw new Error("ID Token missing");
  const refreshed = await fetch(`${issuer}/token`, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ grant_type: "refresh_token", client_id: "app04-react-demo", refresh_token: tokens.refresh_token }) });
  if (refreshed.status !== 200) throw new Error("refresh-token exchange failed");
  const rotated = await refreshed.json() as { access_token?: string; id_token?: string; refresh_token?: string };
  if (typeof rotated.access_token !== "string" || rotated.access_token.length === 0) throw new Error("refreshed access token missing");
  // Refresh ID Token issuance is optional; a returned value must still be covered.
  const refreshedIdTokenPresent = Object.hasOwn(rotated, "id_token");
  if (refreshedIdTokenPresent && (typeof rotated.id_token !== "string" || rotated.id_token.length === 0)) throw new Error("refreshed ID Token invalid");
  if (!rotated.refresh_token) throw new Error("rotated refresh token missing");
  if (rotated.refresh_token === tokens.refresh_token) throw new Error("refresh token did not rotate");
  const wrongPasswordFlow = await flow("m4-wrong-password"); const wrongPasswordResponse = await post(wrongPasswordFlow.request, `${wrongPasswordFlow.loginPath}/login`, { email, password: wrongPassword, csrf: wrongPasswordFlow.csrf });
  if (wrongPasswordResponse.status !== 401 || !(await wrongPasswordResponse.text()).includes("Email hoặc mật khẩu không chính xác")) throw new Error("wrong-password path did not execute");
  const wrongMfaFlow = await flow("m4-wrong-mfa"); const passwordResult = await post(wrongMfaFlow.request, `${wrongMfaFlow.loginPath}/login`, { email, password, csrf: wrongMfaFlow.csrf });
  const mfaHtml = await passwordResult.text(), mfaCsrf = mfaHtml.match(/name="csrf" value="([a-f0-9]+)"/)?.[1], demoCode = mfaHtml.match(/MOCK — LOCAL\/TEST ONLY:<\/strong> <code>(\d{6})<\/code>/)?.[1];
  if (passwordResult.status !== 200 || !mfaCsrf || !demoCode || demoCode === wrongMfa) throw new Error("MFA setup did not execute");
  const wrongMfaResponse = await post(wrongMfaFlow.request, `${wrongMfaFlow.loginPath}/mfa`, { csrf: mfaCsrf, code: wrongMfa });
  const pending = (await getPrisma().$queryRaw<Array<{ status: string; attempts: number }>>`SELECT "status", "attempts" FROM "mfa_challenges" WHERE "interaction_uid" = ${wrongMfaFlow.loginPath.split("/")[2]}`)[0];
  if (wrongMfaResponse.status !== 401 || pending?.status !== "PENDING" || pending.attempts !== 1) throw new Error("wrong-MFA path did not execute");
  const failureFlow = await flow("m4-provider-failure"), failurePassword = await post(failureFlow.request, `${failureFlow.loginPath}/login`, { email, password, csrf: failureFlow.csrf }), failureHtml = await failurePassword.text();
  const failureCsrf = failureHtml.match(/name="csrf" value="([a-f0-9]+)"/)?.[1], failureCode = failureHtml.match(/MOCK — LOCAL\/TEST ONLY:<\/strong> <code>(\d{6})<\/code>/)?.[1]; if (!failureCsrf || !failureCode) throw new Error("Provider failure setup did not execute");
  const provider = context.getProvider(), originalFinish = provider.interactionFinished; let failureResponse: Response;
  try { provider.interactionFinished = async () => { throw new Error(providerFailure); }; failureResponse = await post(failureFlow.request, `${failureFlow.loginPath}/mfa`, { csrf: failureCsrf, code: failureCode }); } finally { provider.interactionFinished = originalFinish; }
  const consumed = (await getPrisma().$queryRaw<Array<{ status: string }>>`SELECT "status" FROM "mfa_challenges" WHERE "interaction_uid" = ${failureFlow.loginPath.split("/")[2]}`)[0]; if (failureResponse!.status !== 503 || consumed?.status !== "CONSUMED" || (await failureResponse!.text()).includes(providerFailure)) throw new Error("Provider failure path did not execute safely");
  const genericFlow = await flow("m4-generic-error"), genericResponse = await post(genericFlow.request, `${genericFlow.loginPath}/login`, { email: genericEmail, password: genericError, csrf: genericFlow.csrf }), genericBody = await genericResponse.text(); if (genericResponse.status !== 500 || !genericBody.includes("INTERNAL_ERROR") || genericBody.includes(genericError)) throw new Error("generic error path did not execute safely");
  let interactionFailures = 0; const interactionAudit = createInteractionAudit("app04-react-demo", async () => { throw new Error(auditFailure); }, () => { interactionFailures++; }); interactionAudit.loginFailure("m4-audit-interaction"); await interactionAudit.drain(); if (interactionFailures !== 1) throw new Error("interaction audit callback did not execute");
  let oidcFailures = 0; const providerEvents = new EventEmitter(); const oidcAudit = registerOidcAudit(providerEvents as never, "app04-react-demo", async () => { throw new Error(auditFailure); }, () => { oidcFailures++; }); providerEvents.emit("grant.success", { oidc: { entities: { AccessToken: { accountId: account.id, scope: "openid" } }, params: { grant_type: "authorization_code" } } }); await oidcAudit.drain(); if (oidcFailures !== 1) throw new Error("OIDC audit callback did not execute");
  await context.drainAudit();
  manifest = { password, wrongPassword, wrongMfa, pepper, providerFailure, genericError, auditFailure, passwordHash: stored.passwordHash, demoCode, browserCookie: wrongMfaFlow.jar.get("app04_mfa_browser") ?? "", authorizationCode, accessToken: tokens.access_token, idToken: tokens.id_token, refreshToken: tokens.refresh_token, refreshedAccessToken: rotated.access_token, refreshedToken: rotated.refresh_token, refreshedIdTokenPresent: String(refreshedIdTokenPresent), ...(refreshedIdTokenPresent ? { refreshedIdToken: rotated.id_token! } : {}), wrongPasswordReached: "true", wrongMfaReached: "true", providerFailureReached: "true", genericErrorReached: "true", interactionAuditFailureReached: "true", oidcAuditFailureReached: "true" };
} finally { await context?.close(); }
const fd = Number(process.env.M4_SECRET_CONTROL_FD ?? "3"); writeSync(fd, JSON.stringify(manifest), undefined, "utf8"); console.log("M4_SECRET_FLOW_COMPLETE");
