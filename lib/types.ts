/**
 * Shared domain types for the Geo Ranking System — All Locations screen.
 * These are the contract between the data layer (server) and the
 * presentational components (client). Keep in sync with server/db/schema.ts.
 */

export type LocationStatus = "new" | "building" | "live" | "critical";

/** A single location row as rendered in the Locations table. */
export interface LocationRow {
  id: string;
  workspaceId: string;
  name: string;
  address: string | null;
  category: string | null;
  phone: string | null;
  status: LocationStatus;
  /** Local Visibility Index, 0–100. Null when not yet scanned. */
  lvi: number | null;
  createdAt: string;
}

/** Payload accepted by the "Add Location" form / insert action. */
export interface NewLocationInput {
  name: string;
  category: string;
  phone: string;
  address: string;
  workspaceId: string;
  group?: string;
}

/** Result shape returned by the insert server action. */
export type AddLocationResult =
  | { ok: true; location: LocationRow }
  | { ok: false; error: string };

/** Aggregate figures shown in the dashboard stat strip. */
export interface PortfolioStats {
  locationCount: number;
  portfolioLvi: number;
  napDrift: number;
  reviewsToAnswer: number;
}

/** Categories offered in the Add Location form (from the design export). */
export const LOCATION_CATEGORIES = [
  "Concrete contractor",
  "Custom home builder",
  "Marketing agency",
  "Surgeon",
  "HVAC contractor",
  "Law firm",
] as const;

/** Optional location groups (from the design export). */
export const LOCATION_GROUPS = [
  "Texas · Builders",
  "Texas · Medical",
  "Internal",
] as const;
