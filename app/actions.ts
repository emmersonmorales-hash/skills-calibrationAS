"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { AddLocationResult, LocationRow, NewLocationInput } from "@/lib/types";

function validate(input: NewLocationInput): string | null {
  if (!input.name?.trim()) return "Business name is required.";
  if (!input.category?.trim()) return "Category is required.";
  if (!input.workspaceId?.trim()) return "Workspace is required.";
  return null;
}

/**
 * Inserts a location through the Supabase server client (user session + anon
 * key), so the RLS INSERT policy authorizes the write at the database — a user
 * can only insert into a workspace they belong to. Revalidates the dashboard so
 * the new row appears without a manual refresh.
 */
export async function addLocation(
  input: NewLocationInput,
): Promise<AddLocationResult> {
  const invalid = validate(input);
  if (invalid) {
    return { ok: false, error: invalid };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { ok: false, error: "Not authenticated." };
  }

  const { data, error } = await supabase
    .from("locations")
    .insert({
      workspace_id: input.workspaceId,
      name: input.name.trim(),
      category: input.category.trim(),
      phone: input.phone?.trim() || null,
      address: input.address?.trim() || null,
      status: "new",
      created_by: user.id,
    })
    .select()
    .single();

  if (error || !data) {
    return {
      ok: false,
      error: error?.message ?? "Insert failed (check workspace membership / RLS).",
    };
  }

  const location: LocationRow = {
    id: data.id,
    workspaceId: data.workspace_id,
    name: data.name,
    address: data.address,
    category: data.category,
    phone: data.phone,
    status: "new",
    lvi: data.lvi,
    createdAt: data.created_at,
  };

  revalidatePath("/");
  return { ok: true, location };
}
