import type { LocationStatus } from "@/lib/types";

type StatusPillProps = {
  status: LocationStatus;
};

const STATUS_LABEL: Record<LocationStatus, string> = {
  new: "New",
  building: "Building",
  live: "Live",
  critical: "Critical",
};

/**
 * Renders the status pill exactly as the design export does:
 * <span class="pill live|building|critical|new">Live|Building|Critical|New</span>
 */
export function StatusPill({ status }: StatusPillProps) {
  return <span className={`pill ${status}`}>{STATUS_LABEL[status]}</span>;
}
