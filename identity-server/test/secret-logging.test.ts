import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { resolve } from "node:path";
import { test } from "node:test";

test("process stdout and stderr omit real authentication, MFA and Provider secrets", async () => {
  const child = spawn(process.execPath, [resolve("dist/test/secret-logging-child.js")], { cwd: resolve("."), env: { ...process.env, NODE_ENV: "test", M4_SECRET_CONTROL_FD: "3" }, stdio: ["ignore", "pipe", "pipe", "pipe"] });
  let stdout = ""; let stderr = ""; let control = ""; let spawnError: Error | undefined;
  assert.ok(child.stdout); assert.ok(child.stderr); assert.ok(child.stdio[3]);
  child.stdout.on("data", chunk => { stdout += chunk.toString(); }); child.stderr.on("data", chunk => { stderr += chunk.toString(); }); child.stdio[3]!.on("data", chunk => { control += chunk.toString(); });
  const result = await new Promise<{ code: number | null; signal: NodeJS.Signals | null; timedOut: boolean }>(resolveResult => {
    let timedOut = false;
    const timer = setTimeout(() => { timedOut = true; child.kill(); }, 30_000);
    child.once("error", error => { spawnError = error; });
    child.once("close", (code, signal) => { clearTimeout(timer); resolveResult({ code, signal, timedOut }); });
  });
  const safe = `status=${result.code};signal=${result.signal ?? "none"};timedOut=${result.timedOut};spawnError=${spawnError?.name ?? "none"};marker=${stdout.includes("M4_SECRET_FLOW_COMPLETE")};manifest=${control.length > 0}`;
  assert.equal(result.timedOut, false, "secret child exceeded timeout");
  assert.equal(spawnError, undefined, `secret child spawn failed (${safe})`); assert.equal(result.code, 0, `secret child failed (${safe})`); assert.match(stdout, /M4_SECRET_FLOW_COMPLETE/);
  const manifest = JSON.parse(control) as Record<string, string>;
  for (const field of ["password", "wrongPassword", "wrongMfa", "passwordHash", "demoCode", "pepper", "browserCookie", "authorizationCode", "accessToken", "refreshToken", "refreshedToken", "providerFailure", "genericError", "auditFailure"]) assert.equal(typeof manifest[field], "string", `missing secret field ${field}`);
  for (const field of ["authorizationCode", "accessToken", "refreshToken", "refreshedToken"]) assert.ok(manifest[field], `empty secret field ${field}`);
  for (const marker of ["wrongPasswordReached", "wrongMfaReached", "providerFailureReached", "genericErrorReached", "interactionAuditFailureReached", "oidcAuditFailureReached"]) assert.equal(manifest[marker], "true", `missing path marker ${marker}`);
  for (const [field, value] of Object.entries(manifest)) if (value) { assert.equal(stdout.includes(value), false, `secret leaked to stdout: ${field}`); assert.equal(stderr.includes(value), false, `secret leaked to stderr: ${field}`); }
});