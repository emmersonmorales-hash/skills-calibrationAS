import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { eq } from "drizzle-orm";
import { workspaces, locations } from "./schema";

/**
 * Seeds one workspace ("Authority Solutions") and the 6 sample locations from
 * the design export so the table renders on first load.
 *
 * Connects via DATABASE_URL (Postgres superuser → bypasses RLS by design;
 * seeding is a privileged operation). Idempotent: re-running does not duplicate.
 *
 * Run: npm run db:seed
 *
 * Sample data only — never real consultant client names.
 */
const WORKSPACE_NAME = "Authority Solutions";

const SAMPLE_LOCATIONS = [
  { name: "Authority Solutions — San Antonio", address: "110 E Houston St · San Antonio, TX", category: "Marketing agency", lvi: 82, status: "live" },
  { name: "Superior Grouting — San Antonio", address: "1207 Probandt St · San Antonio, TX", category: "Concrete contractor", lvi: 78, status: "live" },
  { name: "TriStar Built — Houston", address: "5120 Woodway Dr · Houston, TX", category: "Custom home builder", lvi: 74, status: "live" },
  { name: "Dr. Brian Harkins — Houston", address: "7900 Fannin St · Houston, TX", category: "Surgeon", lvi: 58, status: "building" },
  { name: "example-client-4 — Austin", address: "600 Congress Ave · Austin, TX", category: "HVAC contractor", lvi: 26, status: "critical" },
  { name: "example-client-7 — Dallas", address: "1401 Elm St · Dallas, TX", category: "Law firm", lvi: null, status: "new" },
] as const;

async function main(): Promise<void> {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is required");
  }

  const client = postgres(url, { max: 1 });
  const db = drizzle(client, { schema: { workspaces, locations } });

  try {
    const existing = await db
      .select()
      .from(workspaces)
      .where(eq(workspaces.name, WORKSPACE_NAME))
      .limit(1);

    const workspace =
      existing[0] ??
      (await db.insert(workspaces).values({ name: WORKSPACE_NAME }).returning())[0];

    if (!workspace) {
      throw new Error("Failed to create or find the seed workspace");
    }

    const current = await db
      .select({ name: locations.name })
      .from(locations)
      .where(eq(locations.workspaceId, workspace.id));
    const present = new Set(current.map((row) => row.name));

    const toInsert = SAMPLE_LOCATIONS.filter((loc) => !present.has(loc.name)).map(
      (loc) => ({ ...loc, workspaceId: workspace.id }),
    );

    if (toInsert.length > 0) {
      await db.insert(locations).values(toInsert);
    }

    // eslint-disable-next-line no-console
    console.warn(
      `✓ Seeded "${WORKSPACE_NAME}" (${workspace.id}); inserted ${toInsert.length} new location(s).`,
    );
  } finally {
    await client.end();
  }
}

main().catch((err: unknown) => {
  // eslint-disable-next-line no-console
  console.error("Seed failed:", err);
  process.exit(1);
});
