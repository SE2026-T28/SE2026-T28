import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client.js";

let prismaClient: PrismaClient | undefined;

/**
 * Khởi tạo Prisma khi API thực sự cần dùng database.
 * Cách lazy này cho phép O1 Discovery tests import createApp() mà không cần
 * DATABASE_URL, miễn là các test đó không gọi Registration API.
 */
export function getPrisma(): PrismaClient {
  if (prismaClient) return prismaClient;

  const connectionString = process.env.DATABASE_URL?.trim();
  if (!connectionString) {
    throw new Error("DATABASE_URL is required for the Registration API");
  }

  let url: URL;
  try {
    url = new URL(connectionString);
    if (!["postgres:", "postgresql:"].includes(url.protocol)) throw new Error();
  } catch {
    throw new Error("Database connection configuration is invalid");
  }
  // pg parses URI options after the config object, so they could override UTC.
  // Refuse that ambiguous configuration without exposing the connection string.
  if ([...url.searchParams.keys()].some(key => key.toLowerCase() === "options")) {
    throw new Error("Database startup options are managed by the application");
  }
  // Startup options apply before the first query on every new pooled connection,
  // including transactions/reconnects, and override the PGOPTIONS environment.
  const adapter = new PrismaPg({ connectionString, options: "-c timezone=UTC" });
  prismaClient = new PrismaClient({ adapter });
  return prismaClient;
}

export async function disconnectPrisma(): Promise<void> {
  if (!prismaClient) return;

  const client = prismaClient;
  prismaClient = undefined;
  await client.$disconnect();
}
