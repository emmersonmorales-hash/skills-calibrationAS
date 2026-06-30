import type { PortfolioStats } from "@/lib/types";

type StatStripProps = {
  stats: PortfolioStats;
};

/** Color tier for the Portfolio LVI number, matching the table LVI thresholds. */
function lviScoreClass(value: number): "high" | "mid" | "low" {
  if (value >= 70) return "high";
  if (value >= 40) return "mid";
  return "low";
}

/**
 * Portfolio summary stat strip: Locations / Portfolio LVI / NAP drift /
 * Reviews to answer. Trend badges and sparklines are presentational accents
 * from the design export (not part of the data model) and stay static.
 */
export function StatStrip({ stats }: StatStripProps) {
  const { locationCount, portfolioLvi, napDrift, reviewsToAnswer } = stats;

  return (
    <section className="stat-strip" aria-label="Portfolio summary">
      <article className="stat">
        <div className="stat-top">
          <div className="lab">Locations</div>
          <span className="trend flat" title="No change">—</span>
        </div>
        <div className="num">
          {locationCount} <small>total</small>
        </div>
        <div className="meta">Locations under management</div>
        <svg className="spark" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="sp1" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#0D9488" stopOpacity=".18" />
              <stop offset="1" stopColor="#0D9488" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M0 32 L14 30 L28 30 L42 24 L56 24 L70 16 L84 14 L100 8 L100 40 L0 40 Z" fill="url(#sp1)" />
          <path d="M0 32 L14 30 L28 30 L42 24 L56 24 L70 16 L84 14 L100 8" fill="none" stroke="#0D9488" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        </svg>
      </article>

      <article className="stat">
        <div className="stat-top">
          <div className="lab">Portfolio LVI</div>
          <span className="trend up" title="Trending up">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="6 15 12 9 18 15" />
            </svg>
            +4
          </span>
        </div>
        <div className={`num score-color ${lviScoreClass(portfolioLvi)}`}>
          {portfolioLvi} <small>/ 100</small>
        </div>
        <div className="meta">6-month trend · <b>strong</b></div>
        <svg className="spark" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="sp2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#0D9488" stopOpacity=".18" />
              <stop offset="1" stopColor="#0D9488" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M0 30 L14 28 L28 32 L42 24 L56 22 L70 18 L84 12 L100 8 L100 40 L0 40 Z" fill="url(#sp2)" />
          <path d="M0 30 L14 28 L28 32 L42 24 L56 22 L70 18 L84 12 L100 8" fill="none" stroke="#0D9488" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        </svg>
      </article>

      <article className="stat">
        <div className="stat-top">
          <div className="lab">NAP drift</div>
          <span className="trend down" title="Trending up — worse">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="6 9 12 15 18 9" />
            </svg>
            +1
          </span>
        </div>
        <div className="num score-color low">
          {napDrift} <small>conflicts</small>
        </div>
        <div className="meta">NAP conflicts across portfolio · review</div>
        <svg className="spark" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="sp3" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#a52b30" stopOpacity=".18" />
              <stop offset="1" stopColor="#a52b30" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M0 34 L14 32 L28 30 L42 28 L56 24 L70 22 L84 16 L100 12 L100 40 L0 40 Z" fill="url(#sp3)" />
          <path d="M0 34 L14 32 L28 30 L42 28 L56 24 L70 22 L84 16 L100 12" fill="none" stroke="#a52b30" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        </svg>
      </article>

      <article className="stat">
        <div className="stat-top">
          <div className="lab">Reviews to answer</div>
          <span className="trend down" title="New this week">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="6 9 12 15 18 9" />
            </svg>
            +2
          </span>
        </div>
        <div className="num score-color low">
          {reviewsToAnswer} <small>pending</small>
        </div>
        <div className="meta">Reviews awaiting a response</div>
        <svg className="spark" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="sp4" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#a52b30" stopOpacity=".18" />
              <stop offset="1" stopColor="#a52b30" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M0 26 L14 28 L28 22 L42 28 L56 20 L70 22 L84 16 L100 10 L100 40 L0 40 Z" fill="url(#sp4)" />
          <path d="M0 26 L14 28 L28 22 L42 28 L56 20 L70 22 L84 16 L100 10" fill="none" stroke="#a52b30" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        </svg>
      </article>
    </section>
  );
}
