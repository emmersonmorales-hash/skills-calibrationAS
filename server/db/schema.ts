import {
  pgTable,
  pgSchema,
  uuid,
  text,
  integer,
  timestamp,
} from "drizzle-orm/pg-core";

/**
 * Supabase manages `auth.users`. We declare a thin reference to it so Drizzle
 * can express foreign keys, but we never create/migrate this table ourselves.
 */
const authSchema = pgSchema("auth");
export const authUsers = authSchema.table("users", {
  id: uuid("id").primaryKey(),
});

export const workspaces = pgTable("workspaces", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const memberships = pgTable("memberships", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => authUsers.id, { onDelete: "cascade" }),
  workspaceId: uuid("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  role: text("role").notNull().default("member"),
});

export const locations = pgTable("locations", {
  id: uuid("id").primaryKey().defaultRandom(),
  workspaceId: uuid("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  address: text("address"),
  category: text("category"),
  phone: text("phone"),
  status: text("status").notNull().default("new"),
  lvi: integer("lvi"),
  createdBy: uuid("created_by").references(() => authUsers.id, {
    onDelete: "set null",
  }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type WorkspaceRecord = typeof workspaces.$inferSelect;
export type MembershipRecord = typeof memberships.$inferSelect;
export type LocationRecord = typeof locations.$inferSelect;
export type NewLocationRecord = typeof locations.$inferInsert;
