import assert from "node:assert/strict";
import { test } from "node:test";
import { drainAuditBeforeDisconnect } from "../src/audit/shutdown.js";

test("shutdown keeps the database available until a pending audit write finishes", async () => {
  let finishAudit!: () => void;
  const pendingAudit = new Promise<void>(resolve => { finishAudit = resolve; });
  const order: string[] = [];
  const shutdown = drainAuditBeforeDisconnect(
    async () => { order.push("drain-start"); await pendingAudit; order.push("drain-done"); },
    async () => { order.push("disconnect"); },
  );
  await Promise.resolve();
  assert.deepEqual(order, ["drain-start"]);
  finishAudit();
  await shutdown;
  assert.deepEqual(order, ["drain-start", "drain-done", "disconnect"]);
});

test("shutdown still disconnects when audit drain fails", async () => {
  const order: string[] = [];
  await assert.rejects(drainAuditBeforeDisconnect(
    async () => { order.push("drain"); throw new Error("audit failure"); },
    async () => { order.push("disconnect"); },
  ), /audit failure/);
  assert.deepEqual(order, ["drain", "disconnect"]);
});
