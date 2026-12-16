import { once } from "node:events";
import { createServer } from "node:net";
import { randomBytes } from "node:crypto";
import type { AddressInfo } from "node:net";
import type { Server } from "node:http";
import type { Provider } from "oidc-provider";
import { assertManagedDatabase } from "../scripts/test-database.mjs";
import { createApp } from "../src/app.js";
import { disconnectPrisma, getPrisma } from "../src/db/prisma.js";
import { createFixtureScope } from "./fixture-scope.js";

export function createUserFixtures() {
  assertManagedDatabase();
  return createFixtureScope(async emails => {
    assertManagedDatabase();
    await getPrisma().user.deleteMany({ where: { email: { in: emails } } });
  });
}

export async function withUserFixtures<T>(run: (fixtures: ReturnType<typeof createUserFixtures>) => Promise<T>): Promise<T> {
  const fixtures = createUserFixtures();
  try { return await run(fixtures); }
  finally { await fixtures.cleanup(); }
}

export async function createIntegrationTestContext(authenticateUser?: Parameters<typeof createApp>[1], clientOrigin = "http://localhost:5173") {
  assertManagedDatabase(); // before Prisma connects, server starts, or any cleanup runs
  const fixtures = createUserFixtures();
  let server: Server | undefined;
  const close = async () => {
    try {
      await fixtures.cleanup(); // drain tracked registration before closing its HTTP server
    } finally {
      try { if (server?.listening) await new Promise<void>((resolve, reject) => server!.close(error => error ? reject(error) : resolve())); }
      finally { await disconnectPrisma(); }
    }
  };
  try {
    await getPrisma().$connect();
    const probe = createServer().listen(0, "127.0.0.1");
    await once(probe, "listening");
    const port = (probe.address() as AddressInfo).port;
    await new Promise<void>((resolve, reject) => probe.close(error => error ? reject(error) : resolve()));
    const issuer = `http://localhost:${port}`;
    const config = {
      port, issuer, clientId: "app04-react-demo", redirectUri: `${clientOrigin}/callback`,
      postLogoutRedirectUri: `${clientOrigin}/`, scopes: ["openid", "profile", "email"], corsOrigin: clientOrigin,
      cookieKeys: [randomBytes(32).toString("hex")],
      adapterKey: randomBytes(32).toString("hex"),
    };
    let app = createApp(config, authenticateUser);
    server = app.listen(port);
    await once(server, "listening");
    const restart = async () => {
      if (server?.listening) await new Promise<void>((resolve, reject) => server!.close(error => error ? reject(error) : resolve()));
      app = createApp(config, authenticateUser);
      server = app.listen(port);
      await once(server, "listening");
    };
    const getProvider = (): Provider => app.locals.oidcProvider as Provider;
    const drainAudit = (): Promise<void> =>
      (app.locals.oidcAudit as { drain(): Promise<void> }).drain();
    return { baseUrl: issuer, fixtures, close, restart, getProvider, drainAudit };
  } catch (error) {
    await close();
    throw error;
  }
}
