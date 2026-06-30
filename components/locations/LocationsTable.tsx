import type { LocationRow, LocationStatus } from "@/lib/types";
import { LocationTableRow } from "@/components/locations/LocationTableRow";

type LocationsTableProps = {
  locations: LocationRow[];
};

const COLSPAN = 7;

function countByStatus(locations: LocationRow[], status: LocationStatus): number {
  return locations.filter((l) => l.status === status).length;
}

/**
 * Locations table card: card head with status-filter chips, the table head, and
 * the mapped rows. Renders a friendly empty state inside the table when there
 * are no locations. Presentational — chips/sort/pager are static accents.
 */
export function LocationsTable({ locations }: LocationsTableProps) {
  const total = locations.length;
  const isEmpty = total === 0;

  return (
    <section className="card" aria-label="Locations">
      <header className="card-head">
        <h2>Locations</h2>
        <span className="ct">{total}</span>
        <div className="filter">
          <div className="chip-row" role="tablist" aria-label="Status filter">
            <button className="chip is-active" type="button">
              All <span className="ct">{total}</span>
            </button>
            <button className="chip" type="button">
              Live <span className="ct">{countByStatus(locations, "live")}</span>
            </button>
            <button className="chip" type="button">
              Building <span className="ct">{countByStatus(locations, "building")}</span>
            </button>
            <button className="chip" type="button">
              Critical <span className="ct">{countByStatus(locations, "critical")}</span>
            </button>
            <button className="chip" type="button">
              New <span className="ct">{countByStatus(locations, "new")}</span>
            </button>
          </div>
          <button className="btn btn-ghost btn-sm" type="button" title="Sort by LVI">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 6h18" />
              <path d="M6 12h12" />
              <path d="M10 18h4" />
            </svg>
            LVI desc
          </button>
          <button className="kebab" type="button" aria-label="Card menu">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <circle cx="5" cy="12" r="1.7" />
              <circle cx="12" cy="12" r="1.7" />
              <circle cx="19" cy="12" r="1.7" />
            </svg>
          </button>
        </div>
      </header>

      <div className="table-wrap">
        <table className="locs" aria-label="All locations sorted by LVI">
          <colgroup>
            <col className="c-loc" />
            <col className="c-cat" />
            <col className="c-lvi" />
            <col className="c-trend" />
            <col className="c-status" />
            <col className="c-scan" />
            <col className="c-kebab" />
          </colgroup>
          <thead>
            <tr>
              <th>Location</th>
              <th className="h-cat">Category</th>
              <th>LVI</th>
              <th>30-day</th>
              <th>Status</th>
              <th className="h-scan">Last scan</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {isEmpty ? (
              <tr>
                <td colSpan={COLSPAN}>
                  <div className="locs-empty">
                    <div className="locs-empty-title">No locations yet</div>
                    <div>Add your first location to start tracking its Local Visibility Index.</div>
                  </div>
                </td>
              </tr>
            ) : (
              locations.map((location) => <LocationTableRow key={location.id} location={location} />)
            )}
          </tbody>
        </table>
      </div>

      <footer className="card-foot">
        <div>
          Showing <span className="mono">{total}</span> of <span className="mono">{total}</span> · sorted by LVI desc
        </div>
        <div className="right">
          <div className="pager" role="navigation" aria-label="Pagination">
            <button type="button" aria-label="Previous" disabled>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>
            <span className="pg-cur">1 / 1</span>
            <button type="button" aria-label="Next" disabled>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
          </div>
        </div>
      </footer>
    </section>
  );
}
