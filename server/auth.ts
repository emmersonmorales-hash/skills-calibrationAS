import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { db } from "@/server/db";
import { memberships, workspaces } from "@/server/db/schema";
import { eq } from "drizzle-orm";

export interface ActiveSession {
  userId: string;
  email: string;
  workspaceId: string;
  workspaceName: string;
}

/**
 * Resolves the signed-in user and their active workspace for a protected page.
 * Redirects to /login when unauthenticated. Returns null workspace handling to
 * the caller is avoided: a user with no membership is sent to /login as well,
 * since the dashboard is meaningless without a workspace.
 */
export async function requireSession(): Promise<ActiveSession> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const rows = await db
    .select({ workspaceId: workspaces.id, workspaceName: workspaces.name })
    .from(memberships)
    .innerJoin(workspaces, eq(memberships.workspaceId, workspaces.id))
    .where(eq(memberships.userId, user.id))
    .limit(1);

  const membership = rows[0];
  if (!membership) {
    redirect("/login?error=no-workspace");
  }

  return {
    userId: user.id,
    email: user.email ?? "",
    workspaceId: membership.workspaceId,
    workspaceName: membership.workspaceName,
  };
}
