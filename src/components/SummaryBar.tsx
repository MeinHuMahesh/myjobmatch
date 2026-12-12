import {
  BriefcaseIcon,
  CheckCircleIcon,
  AwardIcon,
  TrendingUpIcon,
  CalendarIcon,
} from "./Icons";

export function SummaryBar({
  total,
  matched,
  eligible,
  topScore,
  averageScore,
  updated,
}: {
  total: number;
  matched: number;
  eligible: number;
  topScore: number | null;
  averageScore: number | null;
  updated: string;
}) {
  const facts = [
    { label: "openings", value: String(total), icon: <BriefcaseIcon className="h-4 w-4" /> },
    { label: "eligible for you", value: String(eligible), icon: <CheckCircleIcon className="h-4 w-4" /> },
    { label: "top match", value: topScore === null ? "—" : String(topScore), icon: <AwardIcon className="h-4 w-4" /> },
    { label: "average", value: averageScore === null ? "—" : String(averageScore), icon: <TrendingUpIcon className="h-4 w-4" /> },
    { label: "updated", value: updated, icon: <CalendarIcon className="h-4 w-4" /> },
  ];

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3 animate-slide-up">
      {facts.map((fact, index) => (
        <span key={fact.label} className="flex items-center gap-1.5 animate-fade-in" style={{ animationDelay: `${index * 0.05}s` }}>
          {index > 0 ? (
            <span aria-hidden="true" className="mr-1.5 text-slate-600">
              ·
            </span>
          ) : null}
          <span className="flex items-center gap-1" style={{ color: "inherit" }}>
            {fact.icon}
          </span>
          <span className="tabular-nums text-sm font-semibold text-slate-100">{fact.value}</span>
          <span className="text-xs text-slate-500">{fact.label}</span>
        </span>
      ))}
      {matched !== total ? (
        <span className="ml-auto text-xs text-slate-500 animate-fade-in">{matched} shown after filters</span>
      ) : null}
    </div>
  );
}
