import "@/lib/global-error-handler";

import "dotenv/config";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

const connectionString = process.env.POSTGRES_URL;
if (!connectionString) {
  throw new Error("Missing POSTGRES_URL environment variable");
}

declare global {
  // eslint-disable-next-line no-var
  var __utip_postgres_client: ReturnType<typeof postgres> | undefined;
}

// In dev, Next/HMR can re-evaluate modules and create many clients.
// Cache the client on globalThis to avoid exhausting Postgres connections.
const client =
  globalThis.__utip_postgres_client ??
  postgres(connectionString, {
    // Railway/free tiers often have low connection limits.
    max: 5,
    idle_timeout: 20,
    connect_timeout: 10,
  });

if (process.env.NODE_ENV !== "production") {
  globalThis.__utip_postgres_client = client;
}

export const db = drizzle(client);
