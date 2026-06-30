import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

/**
 * Drizzle client over a direct Postgres connection.
 * Server-only. Used by data-layer reads and the insert action.
 * Note: this connection authenticates as the Postgres role in DATABASE_URL.
 * Row scoping in the app is enforced in queries via the caller's workspace
 * membership; RLS is the backstop and the source of truth for isolation.
 */
const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is not set");
}

// Reuse the client across HMR reloads in dev to avoid exhausting connections.
const globalForDb = globalThis as unknown as {
  __grsPg?: ReturnType<typeof postgres>;
};

const client = globalForDb.__grsPg ?? postgres(connectionString, { prepare: false });
if (process.env.NODE_ENV !== "production") {
  globalForDb.__grsPg = client;
}

export const db = drizzle(client, { schema });
export { schema };
