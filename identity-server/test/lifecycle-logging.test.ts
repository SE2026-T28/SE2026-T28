import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { once } from "node:events";
import { createServer } from "node:net";
import { resolve } from "node:path";
import { test } from "node:test";
import { setTimeout as delay } from "node:timers/promises";
import { assertManagedDatabase } from "../scripts/test-database.mjs";

const normal = ["connected", "listening", "close-start", "close-done", "drain-start", "drain-done", "disconnect-start", "disconnect-done"];
const cases = [
  { mode: "startup", steps: ["connect-failed", "disconnect-start", "disconnect-done"], diagnostic: "Identity Server startup failed" },
  { mode: "disconnect", steps: [...normal, "disconnect-failed"], diagnostic: "Identity Server shutdown failed" },
  { mode: "startup-cleanup", steps: ["connect-failed", "disconnect-start", "disconnect-done", "disconnect-failed"], diagnostic: "Identity Server startup failed", extra: "Prisma cleanup failed" },
  { mode: "http-close", steps: normal, diagnostic: "HTTP server shutdown failed" },
  { mode: "drain", steps: normal.map(step => step === "drain-done" ? "drain-failed" : step), diagnostic: "Identity Server shutdown failed" },
  { mode: "healthy", steps: normal, diagnostic: null },
];

for (const scenario of cases) {
  test(`lifecycle logging: ${scenario.mode} preserves cleanup and redacts exceptions`, { timeout: 45_000 }, async () => {
    assertManagedDatabase();
    const probe = createServer().listen(0, "127.0.0.1");
    await once(probe, "listening");
    const address = probe.address();
    assert.ok(address && typeof address !== "string");
    const port = address.port;
    await new Promise<void>((resolveClose, reject) => probe.close(error => error ? reject(error) : resolveClose()));
    const primary = randomBytes(32).toString("hex");
    const secondary = randomBytes(32).toString("hex");
    const issuer = `http://localhost:${port}`;
    const child = spawn(process.execPath, [resolve("dist/test/lifecycle-logging-child.js")], {
      cwd: resolve("."), windowsHide: true,
      env: { ...process.env, NODE_ENV: "test", PORT: String(port), OIDC_ISSUER: issuer,
        OIDC_CLIENT_ID: "app04-react-demo", OIDC_REDIRECT_URI: "http://localhost:5173/callback",
        OIDC_POST_LOGOUT_REDIRECT_URI: "http://localhost:5173/", OIDC_CORS_ORIGIN: "http://localhost:5173",
        OIDC_SCOPES: "openid profile email", OIDC_COOKIE_KEYS: randomBytes(32).toString("hex"),
        OIDC_ADAPTER_KEY: randomBytes(32).toString("hex"), MFA_MOCK_ENABLED: "false", MFA_DEMO_CODE_ENABLED: "false",
        M4_LIFECYCLE_CASE: scenario.mode, M4_LIFECYCLE_SECRET: primary, M4_LIFECYCLE_SECONDARY_SECRET: secondary },
      stdio: ["ignore", "pipe", "pipe", "pipe", "ipc"],
    });
    let stdout = "", stderr = "", control = "", spawnError: Error | undefined;
    let didClose = false, timedOut = false;
    assert.ok(child.stdout && child.stderr && child.stdio[3]);
    child.stdout.on("data", chunk => { stdout += chunk.toString(); });
    child.stderr.on("data", chunk => { stderr += chunk.toString(); });
    child.stdio[3].on("data", chunk => { control += chunk.toString(); });
    child.once("error", error => { spawnError = error; });
    const closed = new Promise<{ code: number | null; signal: NodeJS.Signals | null }>(resolveClose => {
      child.once("close", (code, signal) => { didClose = true; resolveClose({ code, signal }); });
    });
    const timer = setTimeout(() => { timedOut = true; child.kill(); }, 30_000);
    try {
      if (!scenario.mode.startsWith("startup")) {
        let healthy = false;
        for (let attempt = 0; attempt < 100 && !didClose; attempt++) {
          try {
            healthy = (await fetch(`${issuer}/health`, { signal: AbortSignal.timeout(500) })).status === 200;
          } catch { /* Bounded readiness, never dump connection details. */ }
          if (healthy) break;
          await delay(100);
        }
        assert.equal(healthy, true, `${scenario.mode}: real server did not become healthy`);
        assert.equal(child.connected, true, "shutdown control channel unavailable");
        child.send("shutdown");
      }
      const result = await closed;
      assert.equal(timedOut, false, "lifecycle child timed out");
      assert.equal(Boolean(spawnError), false, "lifecycle child spawn failed");
      assert.equal(result.signal, null, "lifecycle child was terminated instead of exiting normally");
      assert.equal(result.code, scenario.mode === "healthy" ? 0 : 1);
      const manifest = JSON.parse(control) as { mode: string; steps: string[] };
      assert.equal(manifest.mode, scenario.mode);
      assert.deepEqual(manifest.steps, scenario.steps, "actual lifecycle order changed");
      // Boolean-only failures: never echo stream content or the synthetic input.
      for (const value of [primary, secondary]) {
        assert.equal(stdout.includes(value), false, `${scenario.mode}: synthetic detail leaked to stdout`);
        assert.equal(stderr.includes(value), false, `${scenario.mode}: synthetic detail leaked to stderr`);
      }
      const diagnostics = ["Identity Server startup failed", "Identity Server shutdown failed", "HTTP server shutdown failed", "Prisma cleanup failed"];
      const lines = stderr.split(/\r?\n/);
      for (const diagnostic of diagnostics) {
        assert.equal(lines.filter(line => line === diagnostic).length,
          diagnostic === scenario.diagnostic || diagnostic === scenario.extra ? 1 : 0, "fixed diagnostic occurrence changed");
      }
      assert.equal(stdout.split("Received SIGTERM; shutting down Identity Server...").length - 1,
        scenario.mode.startsWith("startup") ? 0 : 1, "shutdown guard failed");
      assert.equal(stdout.includes("Received SIGINT;"), false, "second shutdown was not ignored");
    } finally {
      clearTimeout(timer);
      if (!didClose) { child.kill(); await closed; }
    }
  });
}
