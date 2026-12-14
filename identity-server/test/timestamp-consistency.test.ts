import assert from "node:assert/strict";
import { test } from "node:test";
import { assertManagedDatabase } from "../scripts/test-database.mjs";
import { disconnectPrisma, getPrisma } from "../src/db/prisma.js";
import { withUserFixtures } from "./helpers.js";

test("Prisma connections preserve SQL and Node instants on every connection and reconnect", async () => {
  assertManagedDatabase();
  const previousOptions = process.env.PGOPTIONS;
  process.env.PGOPTIONS = "-c timezone=Asia/Bangkok";
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  let arrivals = 0;
  const fixed = new Date("2026-01-02T00:00:00.123Z");
  try {
    await disconnectPrisma();
    const client = getPrisma();
    const observations = await Promise.all(Array.from({ length: 3 }, () => client.$transaction(async tx => {
      const [connection] = await tx.$queryRaw<Array<{ pid: number; zone: string }>>`
        SELECT pg_backend_pid() AS pid, current_setting('TimeZone') AS zone`;
      arrivals++;
      if (arrivals === 3) release();
      let timer: ReturnType<typeof setTimeout> | undefined;
      try {
        await Promise.race([gate, new Promise<never>((_, reject) => {
          timer = setTimeout(() => reject(new Error("Timestamp connection barrier timed out")), 5000);
        })]);
      } finally { clearTimeout(timer); }
      assert.equal(connection.zone, "UTC");
      await tx.$executeRaw`CREATE TEMP TABLE hotfix_timestamp_probe (
        sql_default timestamptz(6) DEFAULT CURRENT_TIMESTAMP, node_value timestamptz(6)
      ) ON COMMIT DROP`;
      await tx.$executeRaw`INSERT INTO hotfix_timestamp_probe (node_value) VALUES (${fixed})`;
      const [row] = await tx.$queryRaw<Array<{ sql_default: Date; node_value: Date; sql_ms: number; node_ms: number }>>`
        SELECT sql_default, node_value,
          (extract(epoch FROM sql_default) * 1000)::double precision AS sql_ms,
          (extract(epoch FROM node_value) * 1000)::double precision AS node_ms
        FROM hotfix_timestamp_probe`;
      assert.ok(Math.abs(row.sql_default.getTime() - row.sql_ms) < 1);
      assert.equal(row.node_value.getTime(), fixed.getTime());
      assert.equal(row.node_ms, fixed.getTime());
      return connection;
    }, { timeout: 10000 })));
    assert.equal(new Set(observations.map(row => row.pid)).size, 3, "Must exercise three physical connections");
    // Ownership verification uses a separate pg connection and the harness's
    // original session settings; the adversarial option is for Prisma only.
    if (previousOptions === undefined) delete process.env.PGOPTIONS;
    else process.env.PGOPTIONS = previousOptions;
    await withUserFixtures(async fixtures => {
      const user = await getPrisma().user.create({ data: {
        email: fixtures.email(), passwordHash: "timestamp-fixture-not-an-authentication-hash", updatedAt: fixed,
      } });
      const [row] = await getPrisma().$queryRaw<Array<{ created_ms: number; updated_ms: number }>>`
        SELECT (extract(epoch FROM created_at) * 1000)::double precision AS created_ms,
          (extract(epoch FROM updated_at) * 1000)::double precision AS updated_ms
        FROM users WHERE id = ${user.id}::uuid`;
      assert.ok(Math.abs(user.createdAt.getTime() - row.created_ms) < 1);
      assert.equal(row.updated_ms, fixed.getTime());
      assert.equal(user.updatedAt.getTime(), fixed.getTime());
    });
    await disconnectPrisma();
    process.env.PGOPTIONS = "-c timezone=Asia/Bangkok";
    const [reconnected] = await getPrisma().$queryRaw<Array<{ zone: string; instant: Date; ms: number }>>`
      SELECT current_setting('TimeZone') AS zone, ${fixed}::timestamptz AS instant,
        (extract(epoch FROM ${fixed}::timestamptz) * 1000)::double precision AS ms`;
    assert.equal(reconnected.zone, "UTC");
    assert.equal(reconnected.instant.getTime(), fixed.getTime());
    assert.equal(reconnected.ms, fixed.getTime());
  } finally {
    release();
    await disconnectPrisma();
    if (previousOptions === undefined) delete process.env.PGOPTIONS;
    else process.env.PGOPTIONS = previousOptions;
  }
});

test("Prisma refuses URI startup options instead of allowing them to override UTC", async () => {
  assertManagedDatabase();
  const previous = process.env.DATABASE_URL;
  try {
    await disconnectPrisma();
    for (const key of ["options", "OPTIONS"]) {
      const url = new URL(previous!);
      url.searchParams.set(key, "-c timezone=Asia/Bangkok");
      process.env.DATABASE_URL = url.href;
      assert.throws(() => getPrisma(), /^Error: Database startup options are managed by the application$/);
    }
    for (const invalid of ["not-a-database-url", "https://localhost/app04_test"]) {
      process.env.DATABASE_URL = invalid;
      assert.throws(() => getPrisma(), /^Error: Database connection configuration is invalid$/);
    }
  } finally {
    await disconnectPrisma();
    process.env.DATABASE_URL = previous;
  }
});
