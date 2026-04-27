import { getTeamName } from "@/features/matches/lib/match-formatters";

type MatchRow = {
  id: string;
  team_id: string;
  opponent_name: string;
  created_at: string;
  teams: { name: string } | { name: string }[] | null;
};

type MatchSummary = {
  xg: number;
  totalShots: number;
  goals: number;
  xgPerShot: number;
};

type Props = {
  matchRows: {
    match: MatchRow;
    summary: MatchSummary;
  }[];
};

export default function SeasonFormTrend({ matchRows }: Props) {
  const latestMatches = matchRows.slice(0, 5);

  const averageXg =
    latestMatches.length > 0
      ? latestMatches.reduce((sum, row) => sum + row.summary.xg, 0) /
        latestMatches.length
      : 0;

  const bestMatch = latestMatches.reduce<{
    match: MatchRow;
    summary: MatchSummary;
  } | null>((best, row) => {
    if (!best) return row;
    return row.summary.xg > best.summary.xg ? row : best;
  }, null);

  return (
    <section className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,rgba(19,31,54,0.92)_0%,rgba(10,18,34,0.92)_100%)] p-3 shadow-[0_18px_60px_rgba(0,0,0,0.35)] md:p-4">
      <div className="absolute inset-x-0 top-0 h-1 bg-cyan-300/90 shadow-[0_0_18px_rgba(34,211,238,0.8)]" />
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-white">
            Form senaste 5 matcher
          </h2>

          <p className="mt-1 text-sm text-[#dbe8ff]/50">
            Snabb trend baserat på senaste matcherna.
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3">
          <p className="text-[11px] uppercase tracking-[0.16em] text-white/40">
            Snitt xG
          </p>
          <p className="mt-1 text-xl font-semibold text-white">
            {averageXg.toFixed(2)}
          </p>
        </div>
      </div>

      {bestMatch ? (
        <div className="mt-4 rounded-[22px] border border-emerald-300/20 bg-emerald-400/10 p-3">
          <p className="text-xs uppercase tracking-[0.16em] text-emerald-100/60">
            Starkaste xG-match
          </p>

          <p className="mt-1 font-semibold text-white">
            {getTeamName(bestMatch.match.teams)} vs{" "}
            {bestMatch.match.opponent_name}
          </p>

          <p className="mt-1 text-sm text-emerald-100/70">
            {bestMatch.summary.xg.toFixed(2)} xG ·{" "}
            {bestMatch.summary.totalShots} skott · {bestMatch.summary.goals} mål
          </p>
        </div>
      ) : null}

      <div className="mt-3 grid gap-2 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
        {latestMatches.map((row, index) => {
          const previous = latestMatches[index + 1];
          const diff = previous ? row.summary.xg - previous.summary.xg : 0;

          return (
            <div
              key={row.match.id}
              className="rounded-[18px] border border-white/10 bg-white/[0.04] p-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-white">
                    {getTeamName(row.match.teams)} vs {row.match.opponent_name}
                  </p>

                  <p className="mt-1 text-xs text-[#dbe8ff]/45">
                    Match {index + 1} av senaste {latestMatches.length}
                  </p>
                </div>

                <TrendBadge diff={diff} />
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                <MiniStat label="xG" value={row.summary.xg.toFixed(2)} />
                <MiniStat
                  label="Skott"
                  value={String(row.summary.totalShots)}
                />
                <MiniStat label="Mål" value={String(row.summary.goals)} />
                <MiniStat
                  label="xG/skott"
                  value={row.summary.xgPerShot.toFixed(2)}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function TrendBadge({ diff }: { diff: number }) {
  if (diff > 0.25) {
    return (
      <span className="rounded-full border border-emerald-300/20 bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-100">
        ↑ +{diff.toFixed(2)} xG
      </span>
    );
  }

  if (diff < -0.25) {
    return (
      <span className="rounded-full border border-red-300/20 bg-red-400/10 px-3 py-1 text-xs font-semibold text-red-100">
        ↓ {diff.toFixed(2)} xG
      </span>
    );
  }

  return (
    <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-semibold text-white/55">
      → stabilt
    </span>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-black/15 px-3 py-2">
      <p className="text-[11px] uppercase tracking-wide text-white/40">
        {label}
      </p>
      <p className="mt-1 font-semibold text-white">{value}</p>
    </div>
  );
}