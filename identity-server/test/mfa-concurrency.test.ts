import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { after, before, test } from "node:test";
import { getPrisma } from "../src/db/prisma.js";
import { createMfaChallengeService } from "../src/mfa/service.js";
import { createIntegrationTestContext } from "./helpers.js";

const PEPPER = "m4-concurrency-test-pepper-32-bytes-minimum-000000";
const PASSWORD = "M4-Concurrency-Password-123!";
let context: Awaited<ReturnType<typeof createIntegrationTestContext>> | undefined;
const users: string[] = [];

async function createUser(): Promise<string> {
  assert.ok(context);
  const response = await context.fixtures.track(() => fetch(`${context!.baseUrl}/api/users/register`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email: context!.fixtures.email(), password: PASSWORD }),
  }));
  assert.equal(response.status, 201);
  const body = await response.json() as { user: { id: string } };
  users.push(body.user.id);
  return body.user.id;
}

function makeService() {
  return createMfaChallengeService({
    codePepper: PEPPER,
    exposeDemoCode: false,
    makeCode: () => String(Math.floor(Math.random() * 1_000_000)).padStart(6, "0"),
  });
}

before(async () => {
  process.env.NODE_ENV = "test";
  process.env.MFA_MOCK_ENABLED = "true";
  context = await createIntegrationTestContext();
  for (let index = 0; index < 3; index++) await createUser();
});

after(async () => { await context?.close(); });

test("concurrent challenge creation for one account leaves one pending and preserves attempt state", async () => {
  const userId = users[0]!;
  await getPrisma().$executeRaw`
    INSERT INTO "mfa_attempt_limits" ("user_id", "window_started_at", "failed_attempts")
    VALUES (${userId}::uuid, CURRENT_TIMESTAMP, 2)
    ON CONFLICT ("user_id") DO UPDATE SET "window_started_at" = CURRENT_TIMESTAMP,
      "failed_attempts" = 2, "locked_until" = NULL
  `;
  const service = makeService();
  const results = await Promise.allSettled(Array.from({ length: 8 }, (_, index) =>
    service.createChallenge({
      userId,
      interactionUid: `m4-concurrent-account-${index}-${randomBytes(4).toString("hex")}`,
      browserBinding: `m4-browser-account-${index}-${randomBytes(4).toString("hex")}`,
    }),
  ));
  assert.equal(results.filter(result => result.status === "fulfilled").length, 8);
  const rows = await getPrisma().$queryRaw<Array<{ status: string }>>`
    SELECT "status" FROM "mfa_challenges" WHERE "user_id" = ${userId}::uuid
  `;
  assert.equal(rows.filter(row => row.status === "PENDING").length, 1);
  assert.equal(rows.filter(row => row.status === "SUPERSEDED").length, 7);
  const limits = await getPrisma().$queryRaw<Array<{ failed_attempts: number }>>`
    SELECT "failed_attempts" FROM "mfa_attempt_limits" WHERE "user_id" = ${userId}::uuid
  `;
  assert.equal(Number(limits[0]?.failed_attempts), 2);
});

test("concurrent challenge creation for one interaction leaves one active pending row", async () => {
  const userId = users[1]!;
  const interactionUid = "m4-concurrent-interaction-0001";
  const service = makeService();
  const results = await Promise.allSettled(Array.from({ length: 8 }, (_, index) =>
    service.createChallenge({
      userId,
      interactionUid,
      browserBinding: `m4-browser-interaction-${index}-${randomBytes(4).toString("hex")}`,
    }),
  ));
  assert.equal(results.filter(result => result.status === "fulfilled").length, 8);
  const rows = await getPrisma().$queryRaw<Array<{ status: string }>>`
    SELECT "status" FROM "mfa_challenges" WHERE "interaction_uid" = ${interactionUid}
  `;
  assert.equal(rows.filter(row => row.status === "PENDING").length, 1);
  assert.equal(rows.filter(row => row.status === "SUPERSEDED").length, 7);
});

test("repeated concurrent creation rounds preserve one pending challenge invariant", async () => {
  const userId = users[2]!;
  const service = makeService();
  for (let round = 0; round < 4; round++) {
    const interactionUid = `m4-concurrent-round-${round}`;
    const results = await Promise.allSettled(Array.from({ length: 5 }, (_, index) =>
      service.createChallenge({
        userId,
        interactionUid,
        browserBinding: `m4-browser-round-${round}-${index}-${randomBytes(4).toString("hex")}`,
      }),
    ));
    assert.equal(results.filter(result => result.status === "fulfilled").length, 5);
    const rows = await getPrisma().$queryRaw<Array<{ status: string }>>`
      SELECT "status" FROM "mfa_challenges" WHERE "user_id" = ${userId}::uuid
    `;
    assert.equal(rows.filter(row => row.status === "PENDING").length, 1);
  }
});