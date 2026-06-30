import type { LocationRow } from "@/lib/types";
import { LviBadge } from "@/components/ui/LviBadge";
import { StatusPill } from "@/components/ui/StatusPill";

type LocationTableRowProps = {
  location: LocationRow;
};

/**
 * Derive the glyph initials from a location name: first letters of the first
 * two significant words, uppercased. Falls back to the first two characters.
 */
function glyphInitials(name: string): string {
  const words = name
    .split(/[\s—·-]+/)
    .map((w) => w.trim())
    .filter(Boolean);
  const letters = words
    .slice(0, 2)
    .map((w) => w[0])
    .filter((c): c is string => Boolean(c))
    .join("");
  return (letters || name.slice(0, 2)).toUpperCase();
}

/** Format an ISO timestamp to the export's YYYY-MM-DD scan-date format. */
function formatScanDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const yyyy = d.getUTCFullYear();
  const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(d.getUTCDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

/**
 * One location row, matching the design export's table cell structure:
 * loc-cell (glyph + name + address), category, LVI badge, a static flat 30-day
 * trend, status pill, last-scan, and the row kebab.
 */
export function LocationTableRow({ location }: LocationTableRowProps) {
  const isNew = location.status === "new";

  return (
    <tr>
      <td>
        <div className="loc-cell">
          <div className={`loc-glyph${isNew ? " is-new" : ""}`}>{glyphInitials(location.name)}</div>
          <div className="loc-text">
            <div className="loc-name">{location.name}</div>
            {location.address ? <div className="loc-addr">{location.address}</div> : null}
          </div>
        </div>
      </td>
      <td className="cat-cell t-cat">{location.category ?? "—"}</td>
      <td>
        <LviBadge value={location.lvi} />
      </td>
      <td>
        <span className="delta flat">—</span>
      </td>
      <td>
        <StatusPill status={location.status} />
      </td>
      <td className="t-scan">
        {isNew ? (
          <span className="scan-date pending">pending</span>
        ) : (
          <span className="scan-date">{formatScanDate(location.createdAt)}</span>
        )}
      </td>
      <td className="right">
        <button className="kebab" type="button" aria-label="Row menu">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <circle cx="12" cy="5" r="1.7" />
            <circle cx="12" cy="12" r="1.7" />
            <circle cx="12" cy="19" r="1.7" />
          </svg>
        </button>
      </td>
    </tr>
  );
}
