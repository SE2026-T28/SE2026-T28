import assert from "node:assert/strict";
import { once } from "node:events";
import { randomBytes } from "node:crypto";
import type { AddressInfo } from "node:net";
import { test } from "node:test";
import { createApp } from "../src/app.js";
import express from "express";

async function serve(run: (base: string) => Promise<void>) {
  const server = createApp({
    port: 3000, issuer: "http://localhost:3000", clientId: "app04-react-demo",
    redirectUri: "http://localhost:5173/callback", postLogoutRedirectUri: "http://localhost:5173/",
    corsOrigin: "http://localhost:5173", scopes: ["openid", "email"],
    cookieKeys: [randomBytes(32).toString("hex")], adapterKey: randomBytes(32).toString("hex"),
  }).listen(0);
  await once(server, "listening");
  try { await run(`http://localhost:${(server.address() as AddressInfo).port}`); }
  finally { await new Promise<void>((resolve, reject) => server.close(e => e ? reject(e) : resolve())); }
}

test("registration page is hosted by Identity Server with same-origin assets and password confirmation", async () => {
  await serve(async base => {
    const response = await fetch(`${base}/register`);
    assert.equal(response.status, 200);
    assert.match(response.headers.get("content-security-policy")!, /script-src 'self'/);
    assert.equal(response.headers.get("cache-control"), "no-store");
    const html = await response.text();
    assert.match(html, /name="confirmPassword"/);
    assert.match(html, /autocomplete="new-password"/);
    assert.match(html, /\/assets\/registration.js/);
    assert.match(html, /\/assets\/auth.css/);
    assert.equal((await fetch(`${base}/assets/registration.js`)).status, 200);
    assert.equal((await fetch(`${base}/assets/auth.css`)).status, 200);
    assert.equal(html.includes("returnTo="), false);
  });
});

test("expired interaction GET has a fixed friendly recovery page, not INVALID_JSON", async () => {
  await serve(async base => {
    const response = await fetch(`${base}/interaction/old-interaction`, { headers: { accept: "text/html" } });
    assert.equal(response.status, 400);
    const body = await response.text();
    assert.match(response.headers.get("content-type")!, /text\/html/);
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.match(body, /href="http:\/\/localhost:5173\/"/);
    assert.equal(body.includes("INVALID_JSON"), false);
    assert.equal(body.includes("cookie not found"), false);
    assert.equal(body.includes("old-interaction"), false);
    const oldAction = await fetch(`${base}/interaction/old-interaction/login`);
    assert.equal(oldAction.status, 400);
    assert.match(await oldAction.text(), /Phiên đăng nhập đã kết thúc/);
  });
});

test("expired native POST redirects to credential-free GET; enhanced POST gets safe recovery HTML", async () => {
  await serve(async base => {
    const post = (enhanced: boolean) => fetch(`${base}/interaction/old/login`, {
      method: "POST", redirect: "manual", headers: { "content-type": "application/x-www-form-urlencoded", accept: "text/html", ...(enhanced ? { "X-APP04-Form": "1" } : {}) },
      body: new URLSearchParams({ password: "synthetic-sensitive-value", csrf: "invalid" }),
    });
    const native = await post(false);
    assert.equal(native.status, 303);
    assert.equal(native.headers.get("location"), "/interaction/expired");
    const enhanced = await post(true);
    assert.equal(enhanced.status, 400);
    const body = await enhanced.text();
    assert.match(enhanced.headers.get("content-type")!, /html/);
    assert.equal(body.includes("synthetic-sensitive-value"), false);
  });
});

test("malformed Registration JSON still has its original API error contract", async () => {
  await serve(async base => {
    const result = await fetch(`${base}/api/users/register`, { method: "POST", headers: { "content-type": "application/json" }, body: "{" });
    assert.equal(result.status, 400);
    assert.equal((await result.json() as { error: { code: string } }).error.code, "INVALID_JSON");
  });
});

for (const sample of [
  { name: "JSON parse failure", fault: { status: 400, type: "entity.parse.failed" }, status: 400, code: "INVALID_JSON", message: "Request body phải là JSON hợp lệ." },
  { name: "non-JSON bad request", fault: { status: 400, type: "request.size.invalid" }, status: 400, code: "BAD_REQUEST", message: "Yêu cầu không hợp lệ." },
  { name: "real server failure", fault: { status: 500 }, status: 500, code: "INTERNAL_ERROR", message: "Đã xảy ra lỗi máy chủ." },
]) {
  test(`registered application error handler preserves ${sample.name} status and redacts details`, async t => {
    const app = createApp({
      port: 3000, issuer: "http://localhost:3000", clientId: "app04-react-demo",
      redirectUri: "http://localhost:5173/callback", postLogoutRedirectUri: "http://localhost:5173/",
      corsOrigin: "http://localhost:5173", scopes: ["openid", "email"],
      cookieKeys: [randomBytes(32).toString("hex")], adapterKey: randomBytes(32).toString("hex"),
    });
    // Exercise the exact final middleware registered by createApp over HTTP. No public fault route
    // or production injection hook is added, and no Provider/database operation is mocked.
    const layer = app.router.stack.at(-1);
    assert.ok(layer);
    const errorHandler = layer.handle;
    assert.equal(errorHandler.length, 4);
    const fault = Object.assign(new Error("synthetic-private-error-detail"), sample.fault);
    const logs: unknown[][] = [];
    t.mock.method(console, "error", (...args: unknown[]) => { logs.push(args); });
    const server = express().use((_req, _res, next) => next(fault)).use(errorHandler).listen(0);
    await once(server, "listening");
    try {
      const response = await fetch(`http://localhost:${(server.address() as AddressInfo).port}`);
      assert.equal(response.status, sample.status);
      const text = await response.text();
      assert.equal(text.includes(fault.message), false, "Private error detail must not be reflected");
      assert.deepEqual(JSON.parse(text), { error: { code: sample.code, message: sample.message } });
      assert.deepEqual(logs, sample.status === 500 ? [["Unhandled request error"]] : []);
    } finally { await new Promise<void>((resolve, reject) => server.close(e => e ? reject(e) : resolve())); }
  });
}
