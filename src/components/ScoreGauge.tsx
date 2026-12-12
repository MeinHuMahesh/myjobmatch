export function scoreColor(score: number): string {
  if (score >= 72) return "#9bd97a";
  if (score >= 52) return "#f2b45a";
  return "#f07070";
}

/**
 * Compact match score: a large numeral over a thin meter. Cheaper to paint than
 * a score ring and easier to scan at a glance on a phone.
 */
export function ScoreGauge({
  score,
  size = 76,
  label,
}: {
  score: number;
  size?: number;
  label?: string;
}) {
  const clamped = Math.max(0, Math.min(100, score));
  const color = scoreColor(clamped);
  const meterWidth = Math.min(size, 96);
  const meterHeight = size >= 96 ? 6 : 4;

  return (
    <div
      className="flex flex-col items-end gap-1"
      role="img"
      aria-label={`Match score ${Math.round(clamped)} out of 100`}
    >
      <span
        className="font-display font-semibold leading-none tabular-nums"
        style={{ color, fontSize: `${Math.round(size * 0.32)}px` }}
      >
        {Math.round(clamped)}
      </span>
      <span
        className="overflow-hidden rounded-full bg-white/10"
        style={{ width: `${meterWidth}px`, height: `${meterHeight}px` }}
        aria-hidden="true"
      >
        <span
          className="meter-fill block h-full rounded-full"
          style={{ width: `${clamped}%`, backgroundColor: color }}
        />
      </span>
      {label ? (
        <span className="text-[10px] uppercase tracking-[0.16em] text-slate-500">{label}</span>
      ) : null}
    </div>
  );
}
