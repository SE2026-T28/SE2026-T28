import assert from "node:assert/strict";
import { createHash, randomBytes } from "node:crypto";
import { test } from "node:test";
import { createIntegrationTestContext } from "./helpers.js";
import { authenticateUser } from "../src/users/authentication.js";
import { getPrisma } from "../src/db/prisma.js";

test("same-origin registration emits no new CORS grant; enhanced completion preserves CSRF and Provider authorization", async () => {
  const context = await createIntegrationTestContext(authenticateUser);
  let actorId: string | undefined;
  try {
    const email = context.fixtures.email();
    const password = `synthetic-${randomBytes(12).toString("hex")}`;
    const registration = await context.fixtures.track(() => fetch(`${context.baseUrl}/api/users/register`, {
      method: "POST", headers: { origin: context.baseUrl, "content-type": "application/json" }, body: JSON.stringify({ email, password }),
    }));
    assert.equal(registration.status, 201);
    assert.equal(registration.headers.get("access-control-allow-origin"), null);
    actorId = (await registration.json() as { user: { id: string } }).user.id;
    const rejected = await fetch(`${context.baseUrl}/api/users/register`, { method: "POST", headers: { origin: "https://untrusted.example", "content-type": "application/json" }, body: "{}" });
    assert.equal(rejected.status, 403);
    assert.equal(rejected.headers.get("access-control-allow-origin"), null);
    const verifier = randomBytes(32).toString("base64url");
    const auth = new URL(`${context.baseUrl}/auth`);
    auth.search = new URLSearchParams({ client_id: "app04-react-demo", response_type: "code", redirect_uri: "http://localhost:5173/callback", scope: "openid email", state: "synthetic-state", nonce: "synthetic-nonce", code_challenge_method: "S256", code_challenge: createHash("sha256").update(verifier).digest("base64url") }).toString();
    const start = await fetch(auth, { redirect: "manual" });
    const cookie = start.headers.getSetCookie().map(header => header.split(";")[0]).join("; ");
    const path = start.headers.get("location")!;
    const page = await fetch(new URL(path, context.baseUrl), { headers: { cookie } });
    const html = await page.text();
    assert.match(html, /src="\/assets\/interaction.js"/);
    const csrf = html.match(/name="csrf" value="([a-f0-9]+)"/)?.[1];
    assert.ok(csrf);
    const post = (token: string) => fetch(new URL(`${path}/login`, context.baseUrl), { method: "POST", redirect: "manual", headers: { cookie, "content-type": "application/x-www-form-urlencoded", "X-APP04-Form": "1" }, body: new URLSearchParams({ email, password, csrf: token }) });
    const bad = await post("invalid");
    assert.equal(bad.status, 403);
    assert.equal(bad.headers.get("location"), null);
    const good = await post(csrf);
    assert.equal(good.status, 200);
    assert.match(good.headers.get("content-type")!, /application\/json/);
    const body = await good.json() as { redirect: string };
    assert.deepEqual(Object.keys(body), ["redirect"]);
    const redirect = new URL(body.redirect);
    assert.equal(redirect.origin, context.baseUrl);
    assert.match(redirect.pathname, /^\/auth\//);
    assert.equal(redirect.searchParams.has("code"), false);
    // A foreign URL UID remains forbidden even when an active browser cookie is present.
    const mismatch = await fetch(`${context.baseUrl}/interaction/other-uid`, { headers: { cookie } });
    assert.equal(mismatch.status, 403);
    assert.match(await mismatch.text(), /Phiên đăng nhập đã kết thúc/);
  } finally {
    try {
      await context.drainAudit();
      if (actorId) await getPrisma().auditEvent.deleteMany({ where: { actorId } });
    } finally { await context.close(); }
  }
});
