import assert from "node:assert/strict";
import { createHash, randomBytes } from "node:crypto";
import type { Provider } from "oidc-provider";
import { createIntegrationTestContext } from "./helpers.js";
import { authenticateUser } from "../src/users/authentication.js";

// Shared real-HTTP fixture; close owned context even if setup fails.
export async function createRefreshFlow() {
  const context = await createIntegrationTestContext(authenticateUser);
  try {
    const issuer = context.baseUrl;
    const resource = `${issuer}/api`;
    const email = context.fixtures.email();
    const password = randomBytes(24).toString("hex");
    const registered = await context.fixtures.track(() => fetch(`${issuer}/api/users/register`, {
      method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, password }),
    }));
    assert.equal(registered.status, 201);
    const { user } = await registered.json() as { user: { id: string } };
    const jar = new Map<string, string>();
    const request = async (url: URL, init: RequestInit = {}) => {
      const headers = new Headers(init.headers);
      headers.set("cookie", [...jar].map(([key, value]) => `${key}=${value}`).join("; "));
      headers.set("connection", "close");
      const response = await fetch(url, { ...init, headers, redirect: "manual" });
      for (const header of response.headers.getSetCookie()) {
        const pair = header.split(";")[0]!;
        const index = pair.indexOf("=");
        jar.set(pair.slice(0, index), pair.slice(index + 1));
      }
      return response;
    };
    const verifier = randomBytes(32).toString("base64url");
    const authorization = new URL(`${issuer}/auth`);
    for (const [key, value] of Object.entries({
      client_id: "app04-react-demo", response_type: "code", redirect_uri: "http://localhost:5173/callback",
      scope: "openid email api:read offline_access", resource, prompt: "consent",
      state: randomBytes(16).toString("hex"), nonce: randomBytes(16).toString("hex"),
      code_challenge_method: "S256", code_challenge: createHash("sha256").update(verifier).digest("base64url"),
    })) authorization.searchParams.set(key, value);
    let response = await request(authorization);
    let callback: URL | undefined;
    for (let step = 0; step < 12; step++) {
      assert.equal(response.status, 303);
      const next = new URL(response.headers.get("location")!, issuer);
      if (next.origin !== issuer) { callback = next; break; }
      if (next.pathname.startsWith("/interaction/")) {
        const html = await (await request(next)).text();
        const csrf = html.match(/name="csrf" value="([a-f0-9]+)"/)?.[1];
        assert.ok(csrf);
        const login = html.includes('name="password"');
        response = await request(new URL(`${next.pathname}/${login ? "login" : "consent"}`, issuer), {
          method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams(login ? { email, password, csrf } : { allow: "yes", csrf }),
        });
      } else response = await request(next);
    }
    assert.ok(callback && callback.origin === "http://localhost:5173" && callback.pathname === "/callback");
    assert.ok(callback.searchParams.get("state") === authorization.searchParams.get("state"), "Callback state must match");
    const code = callback.searchParams.get("code");
    assert.ok(code);
    const token = (fields: Record<string, string>) => fetch(`${issuer}/token`, {
      method: "POST", headers: { "content-type": "application/x-www-form-urlencoded", connection: "close" },
      body: new URLSearchParams(fields),
    });
    const issued = await token({ grant_type: "authorization_code", client_id: "app04-react-demo", code,
      redirect_uri: "http://localhost:5173/callback", code_verifier: verifier, resource });
    assert.equal(issued.status, 200);
    type Tokens = { access_token: string; refresh_token: string };
    const initial = await issued.json() as Tokens;
    assert.ok(initial.refresh_token && initial.access_token);
    const refresh = (value: string) => token({ grant_type: "refresh_token", client_id: "app04-react-demo", refresh_token: value, resource });
    const profile = (accessToken: string) => fetch(`${resource}/protected/profile`, { headers: { authorization: `Bearer ${accessToken}` } });
    return { context, initial, refresh, profile, user };
  } catch (error) { await context.close(); throw error; }
}

type SnapshotMode = "two-fresh" | "consumed-replay";

// Scheduling only: original find/HTTP results are never replaced or retried.
export async function raceRefreshSnapshots(
  model: Provider["RefreshToken"],
  token: string,
  refresh: (value: string) => Promise<Response>,
  mode: SnapshotMode,
) {
  const originalFind = model.find;
  const snapshots: boolean[] = [];
  const events: string[] = [];
  let arrivals = 0;
  let releaseEntered!: () => void, releaseFresh!: () => void, releaseWinner!: () => void;
  const entered = new Promise<void>(resolve => { releaseEntered = resolve; });
  const fresh = new Promise<void>(resolve => { releaseFresh = resolve; });
  const winnerObserved = new Promise<void>(resolve => { releaseWinner = resolve; });
  const bounded = async (gate: Promise<void>) => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      await Promise.race([gate, new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error("Refresh snapshot barrier timed out")), 5000);
      })]);
    } finally { clearTimeout(timer); }
  };
  model.find = async function<T>(this: new (...args: any[]) => T, value: string, options?: { ignoreExpiration?: boolean }) {
    if (value !== token) return originalFind.call(this, value, options) as Promise<T | undefined>;
    const ticket = ++arrivals;
    assert.ok(ticket <= 2, "Snapshot fixture permits exactly two original-token requests");
    events.push(`entered${ticket}`);
    if (arrivals === 2) releaseEntered();
    await bounded(entered);
    if (mode === "consumed-replay" && ticket === 2) await bounded(winnerObserved);
    const found = await originalFind.call(this, value, options) as T | undefined;
    assert.ok(found, "Controlled lookup must find the real issued RT");
    const consumed = Boolean(Reflect.get(Object(found), "consumed"));
    snapshots.push(consumed);
    events.push(`snapshot${ticket}:${consumed ? "consumed" : "fresh"}`);
    if (mode === "two-fresh") {
      assert.equal(consumed, false, "Both snapshots must be unconsumed before atomic claim");
      if (snapshots.length === 2) releaseFresh();
      await bounded(fresh);
    }
    return found;
  };
  let responses: Response[];
  try {
    const request = () => refresh(token).then(response => {
      if (response.status === 200) { events.push("winner200"); releaseWinner(); }
      return response;
    });
    // Drain both attempts even on transport failure before restoring the hook.
    const settled = await Promise.allSettled([request(), request()]);
    assert.ok(settled.every(result => result.status === "fulfilled"), "Controlled HTTP request failed");
    responses = settled.map(result => (result as PromiseFulfilledResult<Response>).value);
  } finally {
    releaseEntered(); releaseFresh(); releaseWinner();
    model.find = originalFind;
  }
  assert.equal(arrivals, 2, "The barrier must actually observe both requests");
  assert.deepEqual(snapshots, mode === "two-fresh" ? [false, false] : [false, true]);
  if (mode === "consumed-replay") {
    assert.ok(events.indexOf("entered2") < events.indexOf("snapshot1:fresh"), "Both requests must enter before the first lookup completes");
    assert.ok(events.indexOf("winner200") < events.indexOf("snapshot2:consumed"), "Replay snapshot must follow actual winner response");
  }
  return { responses, snapshots };
}

export async function assertInvalidGrantWithoutTokens(response: Response, sensitiveValues: readonly string[]): Promise<void> {
  assert.equal(response.status, 400);
  const body = await response.json() as Record<string, unknown>;
  assert.equal(body.error === "invalid_grant", true, "Expected OAuth invalid_grant");
  for (const field of ["access_token", "refresh_token", "id_token"]) {
    assert.equal(Object.hasOwn(body, field), false, `Error must not issue ${field}`);
  }
  for (const value of sensitiveValues) {
    assert.equal(JSON.stringify(body).includes(value), false, "Error must not reflect token values");
  }
}
