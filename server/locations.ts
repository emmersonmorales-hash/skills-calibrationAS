import "server-only";
import { desc, eq } from "drizzle-orm";
import { db } from "@/server/db";
import { locations } from "@/server/db/schema";
import type { LocationRow, LocationStatus, PortfolioStats } from "@/lib/types";

const KNOWN_STATUSES: readonly LocationStatus[] = [
  "new",
  "building",
  "live",
  "critical",
];

function toStatus(value: string): LocationStatus {
  return (KNOWN_STATUSES as readonly string[]).includes(value)
    ? (value as LocationStatus)
    : "new";
}

/**
 * Typed Drizzle read of the Locations table, scoped to the caller's workspace.
 * RLS independently enforces the same boundary at the database (see init.sql).
 */
export async function getLocations(workspaceId: string): Promise<LocationRow[]> {
  const rows = await db
    .select()
    .from(locations)
    .where(eq(locations.workspaceId, workspaceId))
    .orderBy(desc(locations.lvi), desc(locations.createdAt));

  return rows.map((row) => ({
    id: row.id,
    workspaceId: row.workspaceId,
    name: row.name,
    address: row.address,
    category: row.category,
    phone: row.phone,
    status: toStatus(row.status),
    lvi: row.lvi,
    createdAt: row.createdAt.toISOString(),
  }));
}

/**
 * Stat-strip figures. locationCount and portfolioLvi are derived from live
 * data; napDrift and reviewsToAnswer are not part of the v1 data model and are
 * shown as static design placeholders (documented in DECISIONS.md §5).
 */
export function computePortfolioStats(rows: LocationRow[]): PortfolioStats {
  const scored = rows.filter((r): r is LocationRow & { lvi: number } => r.lvi !== null);
  const portfolioLvi =
    scored.length > 0
      ? Math.round(scored.reduce((sum, r) => sum + r.lvi, 0) / scored.length)
      : 0;

  return {
    locationCount: rows.length,
    portfolioLvi,
    napDrift: 3,
    reviewsToAnswer: 7,
  };
}
