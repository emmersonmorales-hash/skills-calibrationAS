"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AddLocationModal } from "@/components/locations/AddLocationModal";
import { addLocation } from "@/app/actions";
import type { NewLocationInput } from "@/lib/types";

interface AddLocationLauncherProps {
  defaultWorkspaceId: string;
  locationCount: number;
}

/**
 * Client island that owns the page-head "Add Location" entry point and the
 * modal. On submit it calls the addLocation server action; on success it closes
 * the modal and refreshes, so the revalidated table shows the new row.
 */
export function AddLocationLauncher({
  defaultWorkspaceId,
  locationCount,
}: AddLocationLauncherProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleSubmit(input: NewLocationInput): void {
    setError(null);
    startTransition(async () => {
      const result = await addLocation(input);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setOpen(false);
      router.refresh();
    });
  }

  return (
    <>
      <div className="page-head">
        <div>
          <div className="eyebrow">Portfolio</div>
          <h1 className="page-title">
            All Locations <span className="count">{locationCount}</span>
          </h1>
        </div>
        <button
          className="btn btn-primary"
          type="button"
          onClick={() => {
            setError(null);
            setOpen(true);
          }}
        >
          Add Location
        </button>
      </div>

      {error ? (
        <p className="form-error" role="alert">
          {error}
        </p>
      ) : null}

      <AddLocationModal
        open={open}
        onClose={() => setOpen(false)}
        onSubmit={handleSubmit}
        pending={pending}
        defaultWorkspaceId={defaultWorkspaceId}
      />
    </>
  );
}
