import Link from "next/link";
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

export default function SeasonMatchesList({ matchRows }: Props) {
  return (
    <section className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,rgba(19,31,54,0.92)_0%,rgba(10,18,34,0.92)_100%)] p-4 shadow-[0_18px_60px_rgba(0,0,0,0.35)] md:p-5">
  <div className="absolute inset-x-0 top-0 h-1 bg-slate-300/90 shadow-[0_0_18px_rgba(203,213,225,0.8)]" />
      <h2 className="text-lg font-semibold text-white">Matcher</h2>

      <p className="mt-1 text-sm text-[#dbe8ff]/50">
        Grunddata per match, oberoende av filter.
      </p>

      <div className="mt-4 grid gap-3 md:hidden">
        {matchRows.map(({ match, summary }) => (
          <Link
            key={match.id}
            href={`/matches/${match.id}/analysis`}
            className="rounded-[24px] border border-white/10 bg-white/[0.04] p-3"
          >
            <p className="font-semibold text-white">
              {getTeamName(match.teams)} vs {match.opponent_name}
            </p>

            <div className="mt-3 grid grid-cols-3 gap-2 text-sm">
              <MiniStat label="xG" value={summary.xg.toFixed(2)} />
              <MiniStat label="Skott" value={String(summary.totalShots)} />
              <MiniStat label="Mål" value={String(summary.goals)} />
            </div>
          </Link>
        ))}
      </div>

      <div className="mt-4 hidden overflow-hidden rounded-[24px] border border-white/10 bg-black/15 md:block">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="border-b border-white/10 text-left text-[#dbe8ff]/45">
              <th className="px-4 py-3 font-medium">Match</th>
              <th className="px-4 py-3 font-medium">xG</th>
              <th className="px-4 py-3 font-medium">Skott</th>
              <th className="px-4 py-3 font-medium">Mål</th>
              <th className="px-4 py-3 font-medium">xG/skott</th>
              <th className="px-4 py-3 font-medium"></th>
            </tr>
          </thead>

          <tbody>
            {matchRows.map(({ match, summary }) => (
              <tr
                key={match.id}
                className="border-b border-white/5 last:border-0"
              >
                <td className="px-4 py-3 font-semibold text-white">
                  {getTeamName(match.teams)} vs {match.opponent_name}
                </td>

                <td className="px-4 py-3">{summary.xg.toFixed(2)}</td>
                <td className="px-4 py-3">{summary.totalShots}</td>
                <td className="px-4 py-3">{summary.goals}</td>
                <td className="px-4 py-3">
                  {summary.xgPerShot.toFixed(2)}
                </td>

                <td className="px-4 py-3 text-right">
                  <Link
                    href={`/matches/${match.id}/analysis`}
                    className="text-cyan-200"
                  >
                    Öppna →
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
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