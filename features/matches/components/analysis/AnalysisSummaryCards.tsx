type Props = {
  summary: {
    xg: number;
    totalShots: number;
    goals: number;
    onTarget: number;
    missed: number;
    blocked: number;
    xgPerShot: number;
    goalsMinusXg: number;
    shotOnTargetRate: number;
    goalRate: number;
  };
};

function StatCard({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-3 min-h-[74px]">
      <div className="text-xs uppercase tracking-wide text-white/50">
        {label}
      </div>
      <div className="mt-1 text-lg font-semibold text-white sm:text-xl">
        {value}
      </div>
    </div>
  );
}

export default function AnalysisSummaryCards({ summary }: Props) {
  return (
    <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
      <StatCard label="xG" value={summary.xg.toFixed(2)} />
      <StatCard label="Skott" value={String(summary.totalShots)} />
      <StatCard label="Mål" value={String(summary.goals)} />
      <StatCard
        label="Träffprocent"
        value={`${summary.shotOnTargetRate.toFixed(0)}%`}
      />
      <StatCard
        label="Målprocent"
        value={`${summary.goalRate.toFixed(0)}%`}
      />
      <StatCard
        label="xG / skott"
        value={summary.xgPerShot.toFixed(2)}
      />
      <StatCard
        label="Mål - xG"
        value={summary.goalsMinusXg.toFixed(2)}
      />
      <StatCard
        label="Missade / Block"
        value={`${summary.missed} / ${summary.blocked}`}
      />
    </div>
  );
}