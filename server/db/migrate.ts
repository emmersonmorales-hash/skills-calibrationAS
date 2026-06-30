import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import postgres from "postgres";

/**
 * Applies the canonical schema + RLS migration (init.sql) to the database in
 * DATABASE_URL. Idempotent — safe to run repeatedly.
 *
 * Run: npm run db:migrate
 */
async function main(): Promise<void> {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is required");
  }

  const here = dirname(fileURLToPath(import.meta.url));
  const sql = readFileSync(join(here, "init.sql"), "utf8");

  const client = postgres(url, { max: 1 });
  try {
    await client.unsafe(sql);
    // eslint-disable-next-line no-console
    console.warn("✓ Migration applied (schema + RLS).");
  } finally {
    await client.end();
  }
}

main().catch((err: unknown) => {
  // eslint-disable-next-line no-console
  console.error("Migration failed:", err);
  process.exit(1);
});
