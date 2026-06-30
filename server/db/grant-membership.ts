import postgres from "postgres";

/**
 * Grants a signed-up user membership in a workspace — needed because RLS makes
 * locations visible only to workspace members. After a user signs up through
 * the app, run this once to add them.
 *
 * Also used to set up the RLS verification (see DECISIONS.md §4):
 *   - user A -> "Authority Solutions"  (sees the 6 seeded locations)
 *   - user B -> "Rival SEO Co"         (sees none of A's locations)
 *
 * Usage:
 *   tsx server/db/grant-membership.ts <email> [workspaceName]
 * If the workspace does not exist it is created.
 */
async function main(): Promise<void> {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is required");
  }
  const email = process.argv[2];
  const workspaceName = process.argv[3] ?? "Authority Solutions";
  if (!email) {
    throw new Error("Usage: tsx server/db/grant-membership.ts <email> [workspaceName]");
  }

  const sql = postgres(url, { max: 1 });
  try {
    const users = await sql<{ id: string }[]>`
      select id from auth.users where email = ${email} limit 1
    `;
    const user = users[0];
    if (!user) {
      throw new Error(`No auth user found for ${email}. Sign up in the app first.`);
    }

    const ws = await sql<{ id: string }[]>`
      insert into public.workspaces (name)
      select ${workspaceName}
      where not exists (select 1 from public.workspaces where name = ${workspaceName})
      returning id
    `;
    const workspaceId =
      ws[0]?.id ??
      (await sql<{ id: string }[]>`select id from public.workspaces where name = ${workspaceName} limit 1`)[0]?.id;
    if (!workspaceId) {
      throw new Error(`Could not resolve workspace "${workspaceName}"`);
    }

    await sql`
      insert into public.memberships (user_id, workspace_id, role)
      values (${user.id}, ${workspaceId}, 'admin')
      on conflict (user_id, workspace_id) do nothing
    `;

    // eslint-disable-next-line no-console
    console.warn(`✓ ${email} is now a member of "${workspaceName}" (${workspaceId}).`);
  } finally {
    await sql.end();
  }
}

main().catch((err: unknown) => {
  // eslint-disable-next-line no-console
  console.error("grant-membership failed:", err);
  process.exit(1);
});
