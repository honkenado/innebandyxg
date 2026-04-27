type TeamBreakdown = {
  xg: number;
  shots: number;
  goals: number;
  onTarget: number;
  xgPerShot: number;
  shotAccuracy: number;
};

type Props = {
  teamName: string;
  awayName: string;
  teamBreakdown: {
    home: TeamBreakdown;
    away: TeamBreakdown;
  };
};

export default function AnalysisTeamBreakdown({
  teamName,
  awayName,
  teamBreakdown,
}: Props) {
  return (
    <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,rgba(19,31,54,0.92)_0%,rgba(10,18,34,0.92)_100%)] p-3 shadow-[0_18px_60px_rgba(0,0,0,0.35)] backdrop-blur-xl">
  <div className="absolute inset-x-0 top-0 h-1 bg-emerald-300/90 shadow-[0_0_18px_rgba(110,231,183,0.8)]" />
      <h2 className="text-lg font-semibold text-white">Lagjämförelse</h2>

      <div className="mt-4 grid gap-3">
        <TeamBreakdownCard
          label={teamName}
          xg={teamBreakdown.home.xg}
          shots={teamBreakdown.home.shots}
          goals={teamBreakdown.home.goals}
          onTarget={teamBreakdown.home.onTarget}
          xgPerShot={teamBreakdown.home.xgPerShot}
          shotAccuracy={teamBreakdown.home.shotAccuracy}
          accent="home"
        />

        <TeamBreakdownCard
          label={awayName}
          xg={teamBreakdown.away.xg}
          shots={teamBreakdown.away.shots}
          goals={teamBreakdown.away.goals}
          onTarget={teamBreakdown.away.onTarget}
          xgPerShot={teamBreakdown.away.xgPerShot}
          shotAccuracy={teamBreakdown.away.shotAccuracy}
          accent="away"
        />
      </div>
    </div>
  );
}

function TeamBreakdownCard({
  label,
  xg,
  shots,
  goals,
  onTarget,
  xgPerShot,
  shotAccuracy,
  accent,
}: {
  label: string;
  xg: number;
  shots: number;
  goals: number;
  onTarget: number;
  xgPerShot: number;
  shotAccuracy: number;
  accent: "home" | "away";
}) {
  const accentClass =
    accent === "home"
      ? "border-lime-300/20 bg-[linear-gradient(180deg,rgba(183,255,0,0.14)_0%,rgba(183,255,0,0.08)_100%)] shadow-[0_0_28px_rgba(183,255,0,0.08)]"
      : "border-orange-300/20 bg-[linear-gradient(180deg,rgba(255,122,0,0.14)_0%,rgba(255,122,0,0.08)_100%)] shadow-[0_0_28px_rgba(255,122,0,0.08)]";

  return (
    <div className={`rounded-[24px] border p-4 ${accentClass}`}>
      <p className="truncate text-sm font-semibold text-white">{label}</p>

      <div className="mt-3 grid grid-cols-3 gap-2 text-sm">
        <MiniMetric label="xG" value={xg.toFixed(2)} />
        <MiniMetric label="Skott" value={String(shots)} />
        <MiniMetric label="Mål" value={String(goals)} />
        <MiniMetric label="På mål" value={String(onTarget)} />
        <MiniMetric label="xG/skott" value={xgPerShot.toFixed(2)} />
        <MiniMetric label="Träff%" value={`${shotAccuracy.toFixed(0)}%`} />
      </div>
    </div>
  );
}

function MiniMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-black/20 px-3 py-2">
      <p className="text-[11px] uppercase tracking-[0.14em] text-[#dbe8ff]/42">
        {label}
      </p>
      <p className="mt-1 text-base font-semibold text-white">{value}</p>
    </div>
  );
}