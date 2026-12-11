import assert from "node:assert/strict";
import { createHash, randomBytes } from "node:crypto";
import { test } from "node:test";
import { createIntegrationTestContext } from "./helpers.js";
import { authenticateUser } from "../src/users/authentication.js";

// Review finding F-04: client logout waits at most LOGOUT_REFRESH_WAIT_MS for an in-flight
// refresh. If the Provider already rotated RT1 -> RT2/AT2 but the response arrives too late,
// the client only holds RT1/id_token1 and revokes/ends the session with those.
//
// Why discarding the refresh response is equivalent to a >5s late response: the Provider
// commits the rotation (RT1 consumed, RT2/AT2 stored under the SAME grantId) before it
// writes the HTTP response. Whether the client sees that response late or never, the
// Provider-side state is identical. So the tests perform the refresh, keep RT2/AT2 only as
// an oracle, and then run the client's logout steps using only RT1 and id_token1.
type TokenSet = { access_token: string; refresh_token: string; id_token: string };
type Api = {
  tokens1: TokenSet; tokens2: TokenSet;
  refresh: (rt: string) => Promise<Response>;
  profile: (at: string) => Promise<Response>;
  revoke: (rt: string) => Promise<Response>;
  endSession: (idTokenHint: string, mode?: "yes" | "no" | "abandon") => Promise<Response | undefined>;
};

async function withLateRefreshState(run: (api: Api) => Promise<void>, options: { rotate?: boolean } = {}) {
  const rotate = options.rotate ?? true;
  const context = await createIntegrationTestContext(authenticateUser);
  try {
    const issuer = context.baseUrl;
    const resource = `${issuer}/api`;
    const email = context.fixtures.email();
    const password = "correct-test-password";
    const registered = await context.fixtures.track(() => fetch(`${issuer}/api/users/register`, {
      method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, password }),
    }));
    assert.equal(registered.status, 201);
    const jar = new Map<string, string>();
    const request = async (url: string | URL, init: RequestInit = {}) => {
      const response = await fetch(url, {
        ...init, redirect: "manual",
        headers: { ...init.headers, connection: "close", cookie: [...jar].map(([key, value]) => `${key}=${value}`).join("; ") },
      });
      for (const header of response.headers.getSetCookie()) {
        const pair = header.split(";")[0];
        const index = pair.indexOf("=");
        if (index > 0) jar.set(pair.slice(0, index), pair.slice(index + 1));
      }
      return response;
    };
    const formPost = (path: string, fields: Record<string, string>) => request(new URL(path, issuer), {
      method: "POST", headers: { "content-type": "application/x-www-form-urlencoded", connection: "close" }, body: new URLSearchParams(fields),
    });
    const token = (fields: Record<string, string>) => fetch(`${issuer}/token`, {
      method: "POST", headers: { "content-type": "application/x-www-form-urlencoded", connection: "close" }, body: new URLSearchParams(fields),
    });
    const refresh = (refreshToken: string) => token({ grant_type: "refresh_token", client_id: "app04-react-demo", refresh_token: refreshToken, resource });
    const profile = (bearer: string) => fetch(`${issuer}/api/protected/profile`, { headers: { authorization: `Bearer ${bearer}` } });
    // Same request the client's revokeAtProvider(um, refresh_token, "refresh_token") sends (public client, no secret).
    const revoke = (refreshToken: string) => fetch(`${issuer}/token/revocation`, {
      method: "POST", headers: { "content-type": "application/x-www-form-urlencoded", connection: "close" },
      body: new URLSearchParams({ client_id: "app04-react-demo", token: refreshToken, token_type_hint: "refresh_token" }),
    });
    const endSession = async (idTokenHint: string, mode: "yes" | "no" | "abandon" = "yes") => {
      const discovery = await (await fetch(`${issuer}/.well-known/openid-configuration`)).json() as { end_session_endpoint: string };
      const logout = new URL(discovery.end_session_endpoint);
      logout.searchParams.set("id_token_hint", idTokenHint);
      logout.searchParams.set("post_logout_redirect_uri", "http://localhost:5173/");
      const confirmation = await request(logout);
      assert.equal(confirmation.status, 200);
      const html = await confirmation.text();
      const action = html.match(/<form id="op.logoutForm" method="post" action="([^"]+)"/)?.[1];
      const xsrf = html.match(/name="xsrf" value="([^"]+)"/)?.[1];
      assert.ok(action && xsrf);
      if (mode === "abandon") return undefined; // confirmation page shown, never submitted
      // "No, stay signed in" button has no name/value, so the form carries only xsrf.
      return formPost(action, mode === "yes" ? { xsrf, logout: "yes" } : { xsrf });
    };
    const auth = new URL(`${issuer}/auth`);
    for (const [key, value] of Object.entries({
      client_id: "app04-react-demo", response_type: "code", redirect_uri: "http://localhost:5173/callback",
      scope: "openid profile email api:read offline_access", resource, prompt: "consent",
      code_challenge_method: "S256", state: "f04-state", nonce: randomBytes(16).toString("base64url"),
    })) auth.searchParams.set(key, value);
    const verifier = randomBytes(32).toString("base64url");
    auth.searchParams.set("code_challenge", createHash("sha256").update(verifier).digest("base64url"));
    let response = await request(auth);
    let callback: URL | undefined;
    for (let step = 0; step < 12; step++) {
      assert.equal(response.status, 303);
      const next = new URL(response.headers.get("location")!, issuer);
      if (next.origin !== issuer) { callback = next; break; }
      if (next.pathname.startsWith("/interaction/")) {
        const html = await (await request(next)).text();
        const csrf = html.match(/name="csrf" value="([a-f0-9]+)"/)?.[1];
        assert.ok(csrf);
        response = html.includes('name="password"')
          ? await formPost(`${next.pathname}/login`, { email, password, csrf })
          : await formPost(`${next.pathname}/consent`, { allow: "yes", csrf });
      } else response = await request(next);
    }
    assert.ok(callback);
    const code = callback.searchParams.get("code");
    assert.ok(code);
    const issued = await token({ grant_type: "authorization_code", client_id: "app04-react-demo", code,
      redirect_uri: "http://localhost:5173/callback", code_verifier: verifier, resource });
    assert.equal(issued.status, 200);
    const tokens1 = await issued.json() as TokenSet;
    assert.ok(tokens1.access_token && tokens1.refresh_token && tokens1.id_token);
    assert.equal((await profile(tokens1.access_token)).status, 200, "sanity: AT1 valid");
    if (!rotate) { await run({ tokens1, tokens2: tokens1, refresh, profile, revoke, endSession }); return; }
    // Provider-side rotation whose response the client never (or too late) sees.
    const rotated = await refresh(tokens1.refresh_token);
    assert.equal(rotated.status, 200);
    const tokens2 = await rotated.json() as TokenSet;
    assert.notEqual(tokens2.refresh_token, tokens1.refresh_token);
    assert.equal((await profile(tokens2.access_token)).status, 200, "sanity: AT2 valid");
    await run({ tokens1, tokens2, refresh, profile, revoke, endSession });
  } finally { await context.close(); }
}

async function assertDead(api: Api) {
  const rt2 = await api.refresh(api.tokens2.refresh_token);
  assert.equal(rt2.status, 400);
  assert.equal((await rt2.json() as { error: string }).error, "invalid_grant");
  assert.equal((await api.profile(api.tokens2.access_token)).status, 401, "AT2 must be dead");
  assert.equal((await api.profile(api.tokens1.access_token)).status, 401, "AT1 must be dead");
}

test("F-04 T1: revoking only the consumed RT1 kills rotated RT2/AT2 (same grant)", async () => {
  await withLateRefreshState(async api => {
    const revoked = await api.revoke(api.tokens1.refresh_token);
    assert.equal(revoked.status, 200);
    await assertDead(api);
  });
});

test("F-04 T2: full client logout sequence with stale RT1/id_token1 leaves nothing alive", async () => {
  await withLateRefreshState(async api => {
    assert.equal((await api.revoke(api.tokens1.refresh_token)).status, 200);
    const ended = await api.endSession(api.tokens1.id_token);
    assert.equal(ended!.status, 303);
    assert.equal(ended!.headers.get("location"), "http://localhost:5173/");
    await assertDead(api);
  });
});

test("F-04 T3: revocation request fails, end_session alone (stale id_token1) still kills RT2/AT2", async () => {
  await withLateRefreshState(async api => {
    // Client path where revocation failed: no revocation request reached the Provider.
    const ended = await api.endSession(api.tokens1.id_token);
    assert.equal(ended!.status, 303);
    assert.equal(ended!.headers.get("location"), "http://localhost:5173/");
    await assertDead(api);
  });
});

test("F-04 T4: no refresh at all, revocation fails, end_session alone kills unconsumed RT1/AT1", async () => {
  await withLateRefreshState(async api => {
    const ended = await api.endSession(api.tokens1.id_token);
    assert.equal(ended!.status, 303);
    assert.equal(ended!.headers.get("location"), "http://localhost:5173/");
    const rt1 = await api.refresh(api.tokens1.refresh_token);
    assert.equal(rt1.status, 400);
    assert.equal((await rt1.json() as { error: string }).error, "invalid_grant");
    assert.equal((await api.profile(api.tokens1.access_token)).status, 401, "AT1 must be dead");
  }, { rotate: false });
});

test("F-04 T5: logout 'No, stay signed in' also revokes the client grant", async () => {
  await withLateRefreshState(async api => {
    // Confirmation form posted WITHOUT the logout field (the "No" button); no revocation request.
    const ended = await api.endSession(api.tokens1.id_token, "no");
    assert.equal(ended!.status, 303);
    assert.equal(ended!.headers.get("location"), "http://localhost:5173/");
    await assertDead(api);
  });
});

test("F-04 T6: RESIDUAL RISK PIN - abandoned logout confirmation leaves tokens alive", async () => {
  await withLateRefreshState(async api => {
    // end_session GET only: confirmation page rendered, never submitted; no revocation request.
    assert.equal(await api.endSession(api.tokens1.id_token, "abandon"), undefined);
    assert.equal((await api.profile(api.tokens2.access_token)).status, 200, "AT2 still alive (known residual)");
    const rt2 = await api.refresh(api.tokens2.refresh_token);
    assert.equal(rt2.status, 200, "RT2 still refreshable (known residual)");
  });
});
