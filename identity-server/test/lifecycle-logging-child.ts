import express from "express";
import type { Server } from "node:http";
import { writeSync } from "node:fs";
import { assertManagedDatabase } from "../scripts/test-database.mjs";
import { getPrisma } from "../src/db/prisma.js";

assertManagedDatabase();
const mode = process.env.M4_LIFECYCLE_CASE;
const modes = ["startup", "disconnect", "startup-cleanup", "http-close", "drain", "healthy"];
if (!mode || !modes.includes(mode)) throw new Error("Invalid lifecycle test case");
const primary = process.env.M4_LIFECYCLE_SECRET;
const secondary = process.env.M4_LIFECYCLE_SECONDARY_SECRET;
if (!primary || !secondary) throw new Error("Missing synthetic lifecycle test inputs");
const steps: string[] = [];
process.once("exit", () => { writeSync(3, JSON.stringify({ mode, steps })); });

const client = getPrisma();
const connect = client.$connect.bind(client);
const disconnect = client.$disconnect.bind(client);
client.$connect = async () => {
  if (mode === "startup" || mode === "startup-cleanup") {
    steps.push("connect-failed");
    throw new Error(`synthetic password/token detail: ${primary}`);
  }
  await connect();
  steps.push("connected");
};
client.$disconnect = async () => {
  steps.push("disconnect-start");
  await disconnect();
  steps.push("disconnect-done");
  if (mode === "disconnect" || mode === "startup-cleanup") {
    steps.push("disconnect-failed");
    throw new Error(`synthetic credential/cookie detail: ${secondary}`);
  }
};

// Patch only the child application's boundary, keeping the real listener,
// audit drain and database disconnection underneath each controlled failure.
const listen = express.application.listen;
Object.defineProperty(express.application, "listen", {
  value: function (this: express.Application, ...args: unknown[]) {
    const audit = this.locals.oidcAudit as { drain(): Promise<void> };
    const drain = audit.drain.bind(audit);
    audit.drain = async () => {
      steps.push("drain-start");
      await drain();
      await new Promise<void>(resolve => setImmediate(resolve));
      if (mode === "drain") {
        steps.push("drain-failed");
        throw new Error(`synthetic audit detail: ${primary}`);
      }
      steps.push("drain-done");
    };
    const server = Reflect.apply(listen, this, args) as Server;
    server.once("listening", () => { steps.push("listening"); });
    const close = server.close.bind(server);
    Object.defineProperty(server, "close", {
      value: (callback?: (error?: Error) => void) => {
        steps.push("close-start");
        return close(error => {
          steps.push("close-done");
          callback?.(error ?? (mode === "http-close" ? new Error(`synthetic HTTP close detail: ${primary}`) : undefined));
        });
      },
    });
    return server;
  },
});

if (mode === "startup" || mode === "startup-cleanup") {
  // An idle IPC listener would keep a correctly failed startup alive.
  process.disconnect();
} else {
  process.on("message", message => {
    if (message !== "shutdown") return;
    process.disconnect();
    // Windows does not deliver child.kill(SIGTERM) as a graceful POSIX signal.
    // Exercise the actual installed listeners, including their shared guard.
    process.emit("SIGTERM", "SIGTERM");
    process.emit("SIGINT", "SIGINT");
  });
}
await import("../src/server.js");
