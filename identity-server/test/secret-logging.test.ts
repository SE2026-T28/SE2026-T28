import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { resolve } from "node:path";
import { test } from "node:test";

// Values stay in the private control pipe; failures expose field names only.
const requiredTokenFields = ["authorizationCode", "accessToken", "idToken", "refreshToken", "refreshedAccessToken", "refreshedToken"] as const;
function assertTokenFields(manifest: Record<string, string>): void {
  for (const field of requiredTokenFields) assert.ok(typeof manifest[field] === "string" && manifest[field].length > 0, `missing or empty secret field ${field}`);
  assert.ok(manifest.refreshedIdTokenPresent === "true" || manifest.refreshedIdTokenPresent === "false", "missing refresh ID Token presence marker");
  if (manifest.refreshedIdTokenPresent === "true") assert.ok(typeof manifest.refreshedIdToken === "string" && manifest.refreshedIdToken.length > 0, "missing optional refresh ID Token");
  else assert.equal(Object.hasOwn(manifest, "refreshedIdToken"), false, "unexpected refresh ID Token without presence marker");
}
function assertNoLoggedSecrets(manifest: Record<string, string>, stdout: string, stderr: string): void {
  for (const [field, value] of Object.entries(manifest)) if (value) {
    assert.equal(stdout.includes(value), false, `secret leaked to stdout: ${field}`);
    assert.equal(stderr.includes(value), false, `secret leaked to stderr: ${field}`);
  }
}

test("logging assertions detect synthetic token leaks in either stream without echoing values", () => {
  for (const field of [...requiredTokenFields, "refreshedIdToken"]) {
    const value = `harmless-synthetic-${field}-control`;
    assertNoLoggedSecrets({ [field]: value }, "clean stdout", "clean stderr");
    for (const stream of ["stdout", "stderr"] as const) {
      let failure: unknown;
      try { assertNoLoggedSecrets({ [field]: value }, stream === "stdout" ? value : "", stream === "stderr" ? value : ""); }
      catch (error) { failure = error; }
      assert.ok(failure instanceof Error, `synthetic ${field} leak in ${stream} was not detected`);
      assert.equal(failure.message.includes(`secret leaked to ${stream}: ${field}`), true, "missing safe diagnostic");
      assert.equal(failure.message.includes(value), false, "diagnostic must not echo a secret value");
    }
  }
});

test("token manifest requires issued tokens and covers optional refresh ID Token presence", () => {
  const required = Object.fromEntries(requiredTokenFields.map(field => [field, `harmless-${field}`]));
  assertTokenFields({ ...required, refreshedIdTokenPresent: "false" });
  assertTokenFields({ ...required, refreshedIdTokenPresent: "true", refreshedIdToken: "harmless-refresh-id" });
  for (const field of requiredTokenFields) {
    const missing = { ...required }; delete missing[field];
    assert.throws(() => assertTokenFields({ ...missing, refreshedIdTokenPresent: "false" }));
    assert.throws(() => assertTokenFields({ ...required, [field]: "", refreshedIdTokenPresent: "false" }));
  }
  const invalidOptional: Record<string, string>[] = [{}, { refreshedIdToken: "" }];
  for (const optional of invalidOptional) assert.throws(() => assertTokenFields({ ...required, ...optional, refreshedIdTokenPresent: "true" }));
  assert.throws(() => assertTokenFields({ ...required, refreshedIdTokenPresent: "false", refreshedIdToken: "harmless-unmarked" }));
});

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
  assert.equal(spawnError, undefined, `secret child spawn failed (${safe})`); assert.equal(result.code, 0, `secret child failed (${safe})`); assert.equal(stdout.includes("M4_SECRET_FLOW_COMPLETE"), true, "secret child completion marker missing");
  let manifest: Record<string, string>;
  try { manifest = JSON.parse(control) as Record<string, string>; }
  catch { throw new Error("invalid secret control manifest"); }
  for (const field of ["password", "wrongPassword", "wrongMfa", "passwordHash", "demoCode", "pepper", "browserCookie", "authorizationCode", "accessToken", "idToken", "refreshToken", "refreshedAccessToken", "refreshedToken", "providerFailure", "genericError", "auditFailure"]) assert.equal(typeof manifest[field], "string", `missing secret field ${field}`);
  assertTokenFields(manifest);
  for (const marker of ["wrongPasswordReached", "wrongMfaReached", "providerFailureReached", "genericErrorReached", "interactionAuditFailureReached", "oidcAuditFailureReached"]) assert.equal(manifest[marker], "true", `missing path marker ${marker}`);
  assertNoLoggedSecrets(manifest, stdout, stderr);
  console.log(`M4_SECRET_TOKEN_COVERAGE codeIDToken=true;refreshAccessToken=true;refreshTokenRotation=true;refreshIDTokenPresent=${manifest.refreshedIdTokenPresent}`);
});
