import { requireSession } from "@/server/auth";
import { getLocations, computePortfolioStats } from "@/server/locations";
import { Sidebar } from "@/components/locations/Sidebar";
import { Topbar } from "@/components/locations/Topbar";
import { StatStrip } from "@/components/locations/StatStrip";
import { LocationsTable } from "@/components/locations/LocationsTable";
import { AddLocationLauncher } from "@/components/locations/AddLocationLauncher";

export default async function AllLocationsPage() {
  const session = await requireSession();
  const locations = await getLocations(session.workspaceId);
  const stats = computePortfolioStats(locations);

  return (
    <div className="app">
      <Sidebar />
      <div className="main">
        <Topbar />

        <div className="scope-banner" role="status" aria-live="polite">
          <span>
            <b>Portfolio scope</b> · <span className="mono">{stats.locationCount}</span>{" "}
            locations across <span className="mono">1</span> workspace
          </span>
          <span className="sb-sep">·</span>
          <span>{session.workspaceName}</span>
        </div>

        <main className="content">
          <AddLocationLauncher
            defaultWorkspaceId={session.workspaceId}
            locationCount={stats.locationCount}
          />
          <StatStrip stats={stats} />
          <LocationsTable locations={locations} />
        </main>
      </div>
    </div>
  );
}
