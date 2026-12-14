import assert from "node:assert/strict";
import { createHash, randomBytes } from "node:crypto";
import { test } from "node:test";
import { createIntegrationTestContext } from "./helpers.js";
import { authenticateUser } from "../src/users/authentication.js";
import { getPrisma } from "../src/db/prisma.js";

test("M3 password login requires a bound, one-time MFA challenge before Provider issues a code", async () => {
  const previous = {
    enabled: process.env.MFA_MOCK_ENABLED,
    demo: process.env.MFA_DEMO_CODE_ENABLED,
    pepper: process.env.MFA_CODE_PEPPER,
  };
  process.env.MFA_MOCK_ENABLED = "true";
  process.env.MFA_DEMO_CODE_ENABLED = "true";
  process.env.MFA_CODE_PEPPER = randomBytes(32).toString("hex");
  let context: Awaited<ReturnType<typeof createIntegrationTestContext>> | undefined;
  try {
    context = await createIntegrationTestContext(authenticateUser);
    const issuer = context.baseUrl;
    const email = context.fixtures.email();
    const password = "m3-mfa-provider-fixture";
    const registered = await context.fixtures.track(() => fetch(`${issuer}/api/users/register`, {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, password }),
    }));
    assert.equal(registered.status, 201);
    const registeredUser = await registered.json() as { user: { id: string } };
    const jar = new Map<string, string>();
    const request = async (url: URL | string, init: RequestInit = {}) => {
      const headers = new Headers(init.headers);
      headers.set("cookie", [...jar].map(([key, value]) => `${key}=${value}`).join("; "));
      const response = await fetch(url, { ...init, headers, redirect: "manual" });
      for (const header of response.headers.getSetCookie()) {
        const [pair] = header.split(";");
        const separator = pair!.indexOf("=");
        if (separator > 0) jar.set(pair!.slice(0, separator), pair!.slice(separator + 1));
      }
      return response;
    };
    const post = (path: string, fields: Record<string, string>) => request(new URL(path, issuer), {
      method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams(fields),
    });
    const verifier = randomBytes(32).toString("base64url");
    const auth = new URL(`${issuer}/auth`);
    for (const [key, value] of Object.entries({
      client_id: "app04-react-demo", response_type: "code", redirect_uri: "http://localhost:5173/callback",
      scope: "openid email", state: "m3-mfa-state", nonce: "m3-mfa-nonce", prompt: "consent",
      code_challenge: createHash("sha256").update(verifier).digest("base64url"), code_challenge_method: "S256",
    })) auth.searchParams.set(key, value);
    const start = await request(auth);
    assert.equal(start.status, 303);
    const loginPath = start.headers.get("location");
    if (!loginPath?.startsWith("/interaction/")) throw new Error("Expected login interaction path");
    const login = await request(new URL(loginPath, issuer));
    const loginHtml = await login.text();
    const loginCsrf = loginHtml.match(/name="csrf" value="([a-f0-9]+)"/)?.[1];
    assert.ok(loginCsrf);

    const badPassword = await post(`${loginPath}/login`, { email, password: "wrong-password", csrf: loginCsrf });
    assert.equal(badPassword.status, 401);

    const passwordResult = await post(`${loginPath}/login`, { email, password, csrf: loginCsrf });
    assert.equal(passwordResult.status, 200);
    assert.equal(passwordResult.headers.get("location"), null, "Password alone must not finish the interaction");
    assert.equal(passwordResult.headers.get("cache-control"), "no-store");
    const mfaHtml = await passwordResult.text();
    const mfaCsrf = mfaHtml.match(/name="csrf" value="([a-f0-9]+)"/)?.[1];
    const demoCode = mfaHtml.match(/MOCK — LOCAL\/TEST ONLY:<\/strong> <code>(\d{6})<\/code>/)?.[1];
    assert.ok(mfaCsrf && demoCode);
    assert.notEqual(mfaCsrf, loginCsrf, "MFA must rotate the password-form CSRF token");
    const reload = await request(new URL(loginPath, issuer));
    assert.equal(reload.status, 200);
    assert.match(await reload.text(), /Xác minh MFA/);

    const wrongCsrf = await post(`${loginPath}/mfa`, { csrf: loginCsrf, code: demoCode });
    assert.equal(wrongCsrf.status, 403);
    const wrongCode = await post(`${loginPath}/mfa`, { csrf: mfaCsrf, code: demoCode === "000000" ? "111111" : "000000" });
    assert.equal(wrongCode.status, 401);
    assert.equal(wrongCode.headers.get("location"), null);
    const verified = await post(`${loginPath}/mfa`, { csrf: mfaCsrf, code: demoCode });
    assert.equal(verified.status, 303);
    assert.match(verified.headers.getSetCookie().join("; "), /app04_mfa_browser=; Path=\/interaction; Max-Age=0; HttpOnly; SameSite=Lax/);
    await context.drainAudit();
    const loginAudit = await getPrisma().auditEvent.findMany({ where: {
      actorId: registeredUser.user.id, eventType: "login.success",
    } });
    assert.equal(loginAudit.length, 1, "Only completed Provider handoff can create login.success");
    const correlationId = loginAudit[0]!.correlationId;
    assert.ok(correlationId);
    const interactionAudit = await getPrisma().auditEvent.findMany({ where: { correlationId } });
    assert.deepEqual(interactionAudit.map(row => row.eventType).sort(),
      ["login.failure", "login.success", "mfa.failure", "mfa.success"].sort());
    assert.ok(interactionAudit.every(row => row.clientId === "app04-react-demo"));
    assert.ok(interactionAudit.filter(row => row.eventType.startsWith("mfa.")).every(row => row.actorId === registeredUser.user.id));
    assert.ok(!JSON.stringify(interactionAudit.map(row => row.metadata)).includes(password));
    assert.ok(!JSON.stringify(interactionAudit.map(row => row.metadata)).includes(demoCode));
    await getPrisma().auditEvent.deleteMany({ where: { correlationId } });
    let destination = new URL(verified.headers.get("location")!, issuer);
    for (let step = 0; step < 10 && destination.origin === issuer; step++) {
      if (destination.pathname.startsWith("/interaction/")) {
        const form = await request(destination);
        const html = await form.text();
        assert.match(html, /Cấp quyền/);
        const csrf = html.match(/name="csrf" value="([a-f0-9]+)"/)?.[1];
        assert.ok(csrf);
        const next = await post(`${destination.pathname}/consent`, { allow: "yes", csrf });
        assert.equal(next.status, 303);
        destination = new URL(next.headers.get("location")!, issuer);
      } else {
        const next = await request(destination);
        assert.equal(next.status, 303);
        destination = new URL(next.headers.get("location")!, issuer);
      }
    }
    assert.equal(destination.origin, "http://localhost:5173");
    assert.equal(destination.searchParams.get("state"), "m3-mfa-state");
    const code = destination.searchParams.get("code");
    assert.ok(code);
    const exchanged = await fetch(`${issuer}/token`, {
      method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ grant_type: "authorization_code", client_id: "app04-react-demo",
        redirect_uri: "http://localhost:5173/callback", code, code_verifier: verifier }),
    });
    assert.equal(exchanged.status, 200);
    const tokens = await exchanged.json() as Record<string, unknown>;
    assert.ok(typeof tokens.access_token === "string" && typeof tokens.id_token === "string");
    const replay = await post(`${loginPath}/mfa`, { csrf: mfaCsrf, code: demoCode });
    assert.notEqual(replay.status, 303, "Consumed MFA must not complete Provider twice");

    // A new browser verifies MFA, but Provider completion fails. The challenge
    // stays consumed and no login.success may be persisted for this attempt.
    jar.clear();
    const failedStart = await request(new URL(auth));
    assert.equal(failedStart.status, 303);
    const failedPath = failedStart.headers.get("location");
    if (!failedPath?.startsWith("/interaction/")) throw new Error("Expected a fresh login interaction");
    const failedLoginHtml = await (await request(new URL(failedPath, issuer))).text();
    const failedLoginCsrf = failedLoginHtml.match(/name="csrf" value="([a-f0-9]+)"/)?.[1];
    assert.ok(failedLoginCsrf);
    const failedPassword = await post(`${failedPath}/login`, { email, password, csrf: failedLoginCsrf });
    assert.equal(failedPassword.status, 200);
    const failedMfaHtml = await failedPassword.text();
    const failedMfaCsrf = failedMfaHtml.match(/name="csrf" value="([a-f0-9]+)"/)?.[1];
    const failedCode = failedMfaHtml.match(/MOCK — LOCAL\/TEST ONLY:<\/strong> <code>(\d{6})<\/code>/)?.[1];
    assert.ok(failedMfaCsrf && failedCode);
    const provider = context.getProvider();
    const originalFinish = provider.interactionFinished;
    try {
      provider.interactionFinished = async () => { throw new Error("test-only Provider completion failure"); };
      const failedHandoff = await post(`${failedPath}/mfa`, { csrf: failedMfaCsrf, code: failedCode });
      assert.equal(failedHandoff.status, 503);
      assert.match(failedHandoff.headers.getSetCookie().join("; "), /app04_mfa_browser=; Path=\/interaction; Max-Age=0; HttpOnly; SameSite=Lax/);
    } finally {
      provider.interactionFinished = originalFinish;
    }
    await context.drainAudit();
    const failedMfaAudit = await getPrisma().auditEvent.findMany({ where: {
      actorId: registeredUser.user.id, eventType: "mfa.success",
    } });
    assert.equal(failedMfaAudit.length, 1);
    const failedCorrelation = failedMfaAudit[0]!.correlationId;
    assert.ok(failedCorrelation);
    assert.equal(await getPrisma().auditEvent.count({ where: {
      correlationId: failedCorrelation, eventType: "login.success",
    } }), 0);
    await getPrisma().auditEvent.deleteMany({ where: { correlationId: failedCorrelation } });
  } finally {
    await context?.close();
    for (const [name, value] of Object.entries({ MFA_MOCK_ENABLED: previous.enabled,
      MFA_DEMO_CODE_ENABLED: previous.demo, MFA_CODE_PEPPER: previous.pepper })) {
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    }
  }
});

test("M3 replacing a pending MFA challenge on one interaction with another user never returns 500", async () => {
  const previous = {
    enabled: process.env.MFA_MOCK_ENABLED,
    demo: process.env.MFA_DEMO_CODE_ENABLED,
    pepper: process.env.MFA_CODE_PEPPER,
  };
  process.env.MFA_MOCK_ENABLED = "true";
  process.env.MFA_DEMO_CODE_ENABLED = "true";
  process.env.MFA_CODE_PEPPER = randomBytes(32).toString("hex");
  let context: Awaited<ReturnType<typeof createIntegrationTestContext>> | undefined;
  try {
    context = await createIntegrationTestContext(authenticateUser);
    const issuer = context.baseUrl;
    const password = "m3-cross-user-mfa-fixture";
    const register = async () => {
      const email = context!.fixtures.email();
      const response = await context!.fixtures.track(() => fetch(`${issuer}/api/users/register`, {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password }),
      }));
      assert.equal(response.status, 201);
      const body = await response.json() as { user: { id: string } };
      return { email, id: body.user.id };
    };
    const first = await register();
    const second = await register();
    const cookies = new Map<string, string>();
    const request = async (url: URL | string, init: RequestInit = {}) => {
      const headers = new Headers(init.headers);
      headers.set("cookie", [...cookies].map(([name, value]) => `${name}=${value}`).join("; "));
      const response = await fetch(url, { ...init, headers, redirect: "manual" });
      for (const header of response.headers.getSetCookie()) {
        const pair = header.split(";")[0]!;
        const separator = pair.indexOf("=");
        if (separator > 0) cookies.set(pair.slice(0, separator), pair.slice(separator + 1));
      }
      return response;
    };
    const auth = new URL(`${issuer}/auth`);
    for (const [key, value] of Object.entries({
      client_id: "app04-react-demo", response_type: "code", redirect_uri: "http://localhost:5173/callback",
      scope: "openid email", state: "m3-replacement", nonce: "m3-replacement-nonce",
      code_challenge: createHash("sha256").update(randomBytes(32)).digest("base64url"),
      code_challenge_method: "S256",
    })) auth.searchParams.set(key, value);
    const started = await request(auth);
    assert.equal(started.status, 303);
    const loginPath = started.headers.get("location");
    if (!loginPath?.startsWith("/interaction/")) throw new Error("Expected login interaction path");
    const login = async (email: string) => {
      const form = await request(new URL(loginPath, issuer));
      assert.equal(form.status, 200);
      const csrf = (await form.text()).match(/name="csrf" value="([a-f0-9]+)"/)?.[1];
      assert.ok(csrf);
      return request(new URL(`${loginPath}/login`, issuer), {
        method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ email, password, csrf }),
      });
    };
    const firstMfa = await login(first.email);
    assert.equal(firstMfa.status, 200);
    assert.match(await firstMfa.text(), /Xác minh MFA/);
    const interactionUid = loginPath.split("/")[2]!;
    const oldChallenge = await getPrisma().$queryRaw<Array<{ id: string; status: string }>>`
      SELECT "id", "status" FROM "mfa_challenges"
      WHERE "interaction_uid" = ${interactionUid} AND "user_id" = ${first.id}::uuid
    `;
    assert.equal(oldChallenge.length, 1);
    assert.equal(oldChallenge[0]!.status, "PENDING");

    // A lost MFA binding cookie exposes the login form again on the same Provider interaction.
    cookies.delete("app04_mfa_browser");
    const secondMfa = await login(second.email);
    assert.equal(secondMfa.status, 200, "Replacing the challenge must not violate the unique interaction index");
    assert.match(await secondMfa.text(), /Xác minh MFA/);
    const rows = await getPrisma().$queryRaw<Array<{ user_id: string; status: string }>>`
      SELECT "user_id", "status" FROM "mfa_challenges" WHERE "interaction_uid" = ${interactionUid}
    `;
    assert.equal(rows.length, 2);
    assert.equal(rows.find(row => row.user_id === first.id)?.status, "SUPERSEDED");
    assert.equal(rows.find(row => row.user_id === second.id)?.status, "PENDING");
  } finally {
    await context?.close();
    for (const [name, value] of Object.entries({ MFA_MOCK_ENABLED: previous.enabled,
      MFA_DEMO_CODE_ENABLED: previous.demo, MFA_CODE_PEPPER: previous.pepper })) {
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    }
  }
});

test("M4 expired MFA challenge cannot finish Provider interaction", async () => {
  const previous = { enabled: process.env.MFA_MOCK_ENABLED, demo: process.env.MFA_DEMO_CODE_ENABLED, pepper: process.env.MFA_CODE_PEPPER };
  process.env.MFA_MOCK_ENABLED = "true";
  process.env.MFA_DEMO_CODE_ENABLED = "true";
  process.env.MFA_CODE_PEPPER = randomBytes(32).toString("hex");
  let context: Awaited<ReturnType<typeof createIntegrationTestContext>> | undefined;
  try {
    context = await createIntegrationTestContext(authenticateUser);
    const issuer = context.baseUrl;
    const email = context.fixtures.email();
    const password = "m4-expired-mfa-fixture";
    const registered = await context.fixtures.track(() => fetch(`${issuer}/api/users/register`, {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, password }),
    }));
    assert.equal(registered.status, 201);
    const user = await registered.json() as { user: { id: string } };
    const cookies = new Map<string, string>();
    const request = async (url: URL | string, init: RequestInit = {}) => {
      const headers = new Headers(init.headers);
      headers.set("cookie", [...cookies].map(([name, value]) => `${name}=${value}`).join("; "));
      const response = await fetch(url, { ...init, headers, redirect: "manual" });
      for (const header of response.headers.getSetCookie()) {
        const pair = header.split(";")[0]!;
        const separator = pair.indexOf("=");
        if (separator > 0) cookies.set(pair.slice(0, separator), pair.slice(separator + 1));
      }
      return response;
    };
    const post = (path: string, fields: Record<string, string>) => request(new URL(path, issuer), {
      method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams(fields),
    });
    const verifier = randomBytes(32).toString("base64url");
    const auth = new URL(`${issuer}/auth`);
    for (const [key, value] of Object.entries({
      client_id: "app04-react-demo", response_type: "code", redirect_uri: "http://localhost:5173/callback",
      scope: "openid email", state: "m4-expired", nonce: "m4-expired-nonce",
      code_challenge: createHash("sha256").update(verifier).digest("base64url"), code_challenge_method: "S256",
    })) auth.searchParams.set(key, value);
    const started = await request(auth);
    assert.equal(started.status, 303);
    const loginPath = started.headers.get("location")!;
    const loginHtml = await (await request(new URL(loginPath, issuer))).text();
    const loginCsrf = loginHtml.match(/name="csrf" value="([a-f0-9]+)"/)?.[1];
    assert.ok(loginCsrf);
    const passwordResult = await post(`${loginPath}/login`, { email, password, csrf: loginCsrf });
    assert.equal(passwordResult.status, 200);
    const mfaHtml = await passwordResult.text();
    const mfaCsrf = mfaHtml.match(/name="csrf" value="([a-f0-9]+)"/)?.[1];
    const code = mfaHtml.match(/MOCK — LOCAL\/TEST ONLY:<\/strong> <code>(\d{6})<\/code>/)?.[1];
    assert.ok(mfaCsrf && code);
    const interactionUid = loginPath.split("/")[2]!;
    const expiredRows = await getPrisma().$executeRaw`
      UPDATE "mfa_challenges"
      SET "created_at" = CURRENT_TIMESTAMP - INTERVAL '2 seconds',
          "expires_at" = CURRENT_TIMESTAMP - INTERVAL '1 second'
      WHERE "interaction_uid" = ${interactionUid} AND "user_id" = ${user.user.id}::uuid
    `;
    assert.equal(expiredRows, 1, "Expiry setup must update exactly the owned challenge");
    const [expiry] = await getPrisma().$queryRaw<Array<{ expires_at: Date; expired: boolean; epoch_ms: number }>>`
      SELECT expires_at, expires_at < CURRENT_TIMESTAMP AS expired,
        (extract(epoch FROM expires_at) * 1000)::double precision AS epoch_ms
      FROM mfa_challenges WHERE interaction_uid = ${interactionUid} AND user_id = ${user.user.id}::uuid`;
    assert.equal(expiry.expired, true);
    assert.ok(Math.abs(expiry.expires_at.getTime() - expiry.epoch_ms) < 1, "Expiry must preserve the SQL instant");
    assert.ok(expiry.expires_at.getTime() < Date.now());
    const provider = context.getProvider();
    let providerCalls = 0;
    const originalFinish = provider.interactionFinished;
    provider.interactionFinished = async (...args) => { providerCalls++; return originalFinish.apply(provider, args); };
    let expired: Response;
    try {
      expired = await post(`${loginPath}/mfa`, { csrf: mfaCsrf, code });
    } finally { provider.interactionFinished = originalFinish; }
    assert.equal(expired.status, 401);
    assert.equal(expired.headers.get("location"), null);
    assert.match(expired.headers.getSetCookie().join("; "), /app04_mfa_browser=; Path=\/interaction; Max-Age=0; HttpOnly; SameSite=Lax/);
    assert.equal((await expired.text()).includes(code), false);
    const replay = await post(`${loginPath}/mfa`, { csrf: mfaCsrf, code });
    assert.notEqual(replay.status, 303);
    assert.equal(providerCalls, 0);
    await context.drainAudit();
    assert.equal(await getPrisma().auditEvent.count({ where: { actorId: user.user.id, eventType: "login.success" } }), 0);
  } finally {
    await context?.close();
    for (const [name, value] of Object.entries({ MFA_MOCK_ENABLED: previous.enabled, MFA_DEMO_CODE_ENABLED: previous.demo, MFA_CODE_PEPPER: previous.pepper })) {
      if (value === undefined) delete process.env[name]; else process.env[name] = value;
    }
  }
});

test("M4 invalid MFA submissions lock challenge, invalidate CSRF, and clear browser binding", async () => {
  const previous = { enabled: process.env.MFA_MOCK_ENABLED, demo: process.env.MFA_DEMO_CODE_ENABLED, pepper: process.env.MFA_CODE_PEPPER };
  process.env.MFA_MOCK_ENABLED = "true";
  process.env.MFA_DEMO_CODE_ENABLED = "true";
  process.env.MFA_CODE_PEPPER = randomBytes(32).toString("hex");
  let context: Awaited<ReturnType<typeof createIntegrationTestContext>> | undefined;
  try {
    context = await createIntegrationTestContext(authenticateUser);
    const issuer = context.baseUrl;
    const email = context.fixtures.email();
    const password = "m4-locked-mfa-fixture";
    const registered = await context.fixtures.track(() => fetch(`${issuer}/api/users/register`, {
      method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, password }),
    }));
    assert.equal(registered.status, 201);
    const user = await registered.json() as { user: { id: string } };
    const cookies = new Map<string, string>();
    const request = async (url: URL | string, init: RequestInit = {}) => {
      const headers = new Headers(init.headers);
      headers.set("cookie", [...cookies].map(([name, value]) => `${name}=${value}`).join("; "));
      const response = await fetch(url, { ...init, headers, redirect: "manual" });
      for (const header of response.headers.getSetCookie()) {
        const pair = header.split(";")[0]!; const separator = pair.indexOf("=");
        if (separator > 0) cookies.set(pair.slice(0, separator), pair.slice(separator + 1));
      }
      return response;
    };
    const post = (path: string, fields: Record<string, string>) => request(new URL(path, issuer), {
      method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(fields),
    });
    const auth = new URL(`${issuer}/auth`);
    for (const [key, value] of Object.entries({ client_id: "app04-react-demo", response_type: "code", redirect_uri: "http://localhost:5173/callback", scope: "openid email", state: "m4-locked", nonce: "m4-locked-nonce", code_challenge: createHash("sha256").update(randomBytes(32)).digest("base64url"), code_challenge_method: "S256" })) auth.searchParams.set(key, value);
    const started = await request(auth);
    assert.equal(started.status, 303);
    const loginPath = started.headers.get("location")!;
    const loginHtml = await (await request(new URL(loginPath, issuer))).text();
    const loginCsrf = loginHtml.match(/name="csrf" value="([a-f0-9]+)"/)?.[1];
    assert.ok(loginCsrf);
    const passwordResult = await post(`${loginPath}/login`, { email, password, csrf: loginCsrf });
    assert.equal(passwordResult.status, 200);
    const mfaHtml = await passwordResult.text();
    const mfaCsrf = mfaHtml.match(/name="csrf" value="([a-f0-9]+)"/)?.[1];
    const code = mfaHtml.match(/MOCK — LOCAL\/TEST ONLY:<\/strong> <code>(\d{6})<\/code>/)?.[1];
    assert.ok(mfaCsrf && code);
    for (let attempt = 0; attempt < 5; attempt++) {
      const wrong = await post(`${loginPath}/mfa`, { csrf: mfaCsrf, code: code === "000000" ? "111111" : "000000" });
      assert.equal(wrong.status, attempt === 4 ? 429 : 401);
      assert.equal(wrong.headers.get("location"), null);
      if (attempt === 4) {
        assert.match(wrong.headers.getSetCookie().join("; "), /app04_mfa_browser=; Path=\/interaction; Max-Age=0; HttpOnly; SameSite=Lax/);
        assert.equal(cookies.get("app04_mfa_browser"), "");
      }
    }
    const csrfReplay = await post(`${loginPath}/mfa`, { csrf: mfaCsrf, code });
    assert.equal(csrfReplay.status, 403);
    assert.equal(csrfReplay.headers.get("location"), null);
    const freshStart = await request(new URL(auth));
    assert.equal(freshStart.status, 303);
    const freshPath = freshStart.headers.get("location")!;
    const freshHtml = await (await request(new URL(freshPath, issuer))).text();
    const freshCsrf = freshHtml.match(/name="csrf" value="([a-f0-9]+)"/)?.[1];
    assert.ok(freshCsrf);
    const blocked = await post(`${freshPath}/login`, { email, password, csrf: freshCsrf });
    assert.equal(blocked.status, 429);
    assert.match(await blocked.text(), /Xác minh MFA/);
    await context.drainAudit();
    assert.equal(await getPrisma().auditEvent.count({ where: { actorId: user.user.id, eventType: "login.success" } }), 0);
  } finally {
    await context?.close();
    for (const [name, value] of Object.entries({ MFA_MOCK_ENABLED: previous.enabled, MFA_DEMO_CODE_ENABLED: previous.demo, MFA_CODE_PEPPER: previous.pepper })) {
      if (value === undefined) delete process.env[name]; else process.env[name] = value;
    }
  }
});

test("M4 concurrent MFA POST submissions complete one Provider interaction at most once", async () => {
  const previous = { enabled: process.env.MFA_MOCK_ENABLED, demo: process.env.MFA_DEMO_CODE_ENABLED, pepper: process.env.MFA_CODE_PEPPER };
  process.env.MFA_MOCK_ENABLED = "true";
  process.env.MFA_DEMO_CODE_ENABLED = "true";
  process.env.MFA_CODE_PEPPER = randomBytes(32).toString("hex");
  let context: Awaited<ReturnType<typeof createIntegrationTestContext>> | undefined;
  try {
    context = await createIntegrationTestContext(authenticateUser);
    const issuer = context.baseUrl;
    const email = context.fixtures.email();
    const password = "m4-concurrent-post-fixture";
    const registered = await context.fixtures.track(() => fetch(`${issuer}/api/users/register`, {
      method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, password }),
    }));
    assert.equal(registered.status, 201);
    const user = await registered.json() as { user: { id: string } };
    const jar = new Map<string, string>();
    const request = async (url: URL | string, init: RequestInit = {}) => {
      const headers = new Headers(init.headers);
      headers.set("cookie", [...jar].map(([name, value]) => `${name}=${value}`).join("; "));
      const response = await fetch(url, { ...init, headers, redirect: "manual" });
      for (const header of response.headers.getSetCookie()) {
        const pair = header.split(";")[0]!; const separator = pair.indexOf("=");
        if (separator > 0) jar.set(pair.slice(0, separator), pair.slice(separator + 1));
      }
      return response;
    };
    const auth = new URL(`${issuer}/auth`);
    const verifier = randomBytes(32).toString("base64url");
    for (const [key, value] of Object.entries({
      client_id: "app04-react-demo", response_type: "code", redirect_uri: "http://localhost:5173/callback",
      scope: "openid email", state: "m4-concurrent-post", nonce: "m4-concurrent-post-nonce",
      code_challenge: createHash("sha256").update(verifier).digest("base64url"), code_challenge_method: "S256",
    })) auth.searchParams.set(key, value);
    const start = await request(auth);
    assert.equal(start.status, 303);
    const loginPath = start.headers.get("location")!;
    const loginHtml = await (await request(new URL(loginPath, issuer))).text();
    const loginCsrf = loginHtml.match(/name="csrf" value="([a-f0-9]+)"/)?.[1];
    assert.ok(loginCsrf);
    const passwordResult = await request(new URL(`${loginPath}/login`, issuer), {
      method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ email, password, csrf: loginCsrf }),
    });
    assert.equal(passwordResult.status, 200);
    const mfaHtml = await passwordResult.text();
    const csrf = mfaHtml.match(/name="csrf" value="([a-f0-9]+)"/)?.[1];
    const code = mfaHtml.match(/MOCK — LOCAL\/TEST ONLY:<\/strong> <code>(\d{6})<\/code>/)?.[1];
    assert.ok(csrf && code);
    const interactionUid = loginPath.split("/")[2]!;
    const cookieSnapshot = [...jar].map(([name, value]) => `${name}=${value}`).join("; ");
    const body = new URLSearchParams({ csrf, code }).toString();
    const provider = context.getProvider();
    const originalFinish = provider.interactionFinished;
    const originalDetails = provider.interactionDetails;
    let providerCompletions = 0;
    let detailsCalls = 0;
    let releaseDetails!: () => void;
    const detailsBarrier = new Promise<void>(resolve => { releaseDetails = resolve; });
    provider.interactionDetails = async (...args) => {
      const interaction = await originalDetails.apply(provider, args);
      detailsCalls++;
      if (detailsCalls === 2) releaseDetails();
      await detailsBarrier;
      return interaction;
    };
    provider.interactionFinished = async (...args) => {
      providerCompletions++;
      return originalFinish.apply(provider, args);
    };
    let responses: Response[];
    try {
      const post = () => fetch(new URL(`${loginPath}/mfa`, issuer), {
        method: "POST", redirect: "manual",
        headers: { cookie: cookieSnapshot, "content-type": "application/x-www-form-urlencoded" },
        body,
      });
      responses = await Promise.all([post(), post()]);
    } finally {
      provider.interactionFinished = originalFinish;
      provider.interactionDetails = originalDetails;
    }
    assert.equal(detailsCalls, 2);
    assert.equal(providerCompletions, 1);
    assert.equal(responses.filter(response => response.status === 303).length, 1);
    assert.equal(responses.filter(response => response.status === 409).length, 1);
    assert.equal(responses.filter(response => response.status === 503).length, 0);
    const challenge = await getPrisma().$queryRaw<Array<{ status: string; consumed_at: Date | null }>>`
      SELECT "status", "consumed_at" FROM "mfa_challenges"
      WHERE "interaction_uid" = ${interactionUid} AND "user_id" = ${user.user.id}::uuid
    `;
    assert.equal(challenge.length, 1);
    assert.equal(challenge[0]!.status, "CONSUMED");
    assert.ok(challenge[0]!.consumed_at);
    const replay = await fetch(new URL(`${loginPath}/mfa`, issuer), {
      method: "POST", redirect: "manual",
      headers: { cookie: cookieSnapshot, "content-type": "application/x-www-form-urlencoded" }, body,
    });
    assert.notEqual(replay.status, 303);
    await context.drainAudit();
    assert.equal(await getPrisma().auditEvent.count({ where: { actorId: user.user.id, eventType: "login.success" } }), 1);
    assert.equal(await getPrisma().auditEvent.count({ where: { actorId: user.user.id, eventType: "mfa.success" } }), 1);
  } finally {
    await context?.close();
    for (const [name, value] of Object.entries({ MFA_MOCK_ENABLED: previous.enabled, MFA_DEMO_CODE_ENABLED: previous.demo, MFA_CODE_PEPPER: previous.pepper })) {
      if (value === undefined) delete process.env[name]; else process.env[name] = value;
    }
  }
});
