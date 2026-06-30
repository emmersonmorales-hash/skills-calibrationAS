type LviBadgeProps = {
  /** Local Visibility Index, 0–100. Null when not yet scanned. */
  value: number | null;
};

type LviTier = "high" | "mid" | "low" | "none";

/** Map an LVI value to its color tier. high ≥70, mid 40–69, low <40, none when null. */
function lviTier(value: number | null): LviTier {
  if (value === null) return "none";
  if (value >= 70) return "high";
  if (value >= 40) return "mid";
  return "low";
}

/**
 * Renders the LVI score badge exactly as the design export does:
 * <span class="lvi-num high|mid|low|none">NN</span>, with "—" when null.
 */
export function LviBadge({ value }: LviBadgeProps) {
  const tier = lviTier(value);
  return <span className={`lvi-num ${tier}`}>{value === null ? "—" : value}</span>;
}
