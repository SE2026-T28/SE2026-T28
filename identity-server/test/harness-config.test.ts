import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
import { test } from "node:test";

test("isolated harness rejects unknown, duplicate and unsafe timezone arguments before provisioning", () => {
  for (const args of [
    ["--driver=native", "--timezone=Asia/Saigon"],
    ["--timezone=UTC", "--timezone=UTC"],
    ["--driver=native", "--driver=docker"],
    ["--timezone=UTC -c port=5432"],
    ["--url=postgresql://localhost/app04"],
    ["--driver=shared"],
  ]) {
    const result = spawnSync(process.execPath, [resolve("scripts/run-isolated-tests.mjs"), ...args], {
      encoding: "utf8", timeout: 5000, windowsHide: true,
    });
    assert.equal(result.error, undefined);
    assert.equal(result.signal, null);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /^Error: Invalid or duplicate isolated-test argument$/m,
      "The failure must be argument validation, not an import, spawn or infrastructure error");
    assert.ok(!result.stdout.includes("creating new"), "Invalid arguments must not provision a database");
  }
});
