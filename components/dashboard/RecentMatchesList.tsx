"use client";

import Link from "next/link";
import DeleteMatchButton from "@/components/matches/DeleteMatchButton";

type RecentMatch = {
  id: string;
  team_id: string;
  opponent_name: string;
  match_date: string | null;
  created_at: string;
  logging_mode: "simple" | "full" | null;
  teams:
    | { name: string }
    | { name: string }[]
    | null;
};

type Props = {
  matches: RecentMatch[];
};

export default function RecentMatchesList({ matches }: Props) {
  

  const visibleMatches = matches;

  return (
    <div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {visibleMatches.map((match) => {
          const teamName = getMatchTeamName(match.teams);
          const dateLabel = formatMatchDate(match.match_date ?? match.created_at);
          const isSimple = match.logging_mode === "simple";
          const liveHref = isSimple
            ? `/matches/${match.id}/simple-live`
            : `/matches/${match.id}/live`;

          return (
            <div key={match.id} className="fb-panel p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold text-white">
                    {teamName} vs {match.opponent_name}
                  </h3>

                  {dateLabel ? (
                    <p className="mt-1 text-sm fb-muted">{dateLabel}</p>
                  ) : null}
                </div>

                <span
                  className={`fb-badge ${
                    isSimple ? "fb-badge-blue" : "fb-badge-away"
                  }`}
                >
                  {isSimple ? "Simple" : "Full"}
                </span>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <Link
                  href={`/matches/${match.id}`}
                  className="fb-btn fb-btn-ghost min-h-[40px] px-3 text-sm"
                >
                  Match
                </Link>

                <Link
                  href={liveHref}
                  className="fb-btn fb-btn-primary min-h-[40px] px-3 text-sm"
                >
                  Live
                </Link>

                <Link
                  href={`/matches/${match.id}/analysis`}
                  className="fb-btn fb-btn-ghost min-h-[40px] px-3 text-sm"
                >
                  Analys
                </Link>

                <DeleteMatchButton
                  matchId={match.id}
                  redirectTo="/dashboard"
                />
              </div>
            </div>
          );
        })}
      </div>

      <Link
  href="/matches"
  className="mt-4 inline-flex rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-semibold text-white/80 hover:bg-white/[0.08]"
>
  Alla matcher →
</Link>
    </div>
  );
}

function getMatchTeamName(
  teams:
    | { name: string }
    | { name: string }[]
    | null
    | undefined
) {
  if (!teams) return "Lag";
  if (Array.isArray(teams)) return teams[0]?.name ?? "Lag";
  return teams.name;
}

function formatMatchDate(date: string | null | undefined) {
  if (!date) return null;

  try {
    return new Date(date).toLocaleDateString("sv-SE", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return null;
  }
}