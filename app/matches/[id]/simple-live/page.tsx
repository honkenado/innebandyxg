import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import SimpleLiveLogger from "@/components/matches/SimpleLiveLogger";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function SimpleLivePage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: match, error } = await supabase
    .from("matches")
    .select(
      `
      id,
      team_id,
      opponent_name,
      match_date,
      venue,
      status,
      logging_mode,
      teams (
        name
      )
    `
    )
    .eq("id", id)
    .single();

  if (error || !match) {
    notFound();
  }

  return (
    <main className="min-h-screen text-white">
      <div className="mx-auto max-w-5xl px-3 py-3 md:px-6 md:py-10">
        <section className="fb-card p-4 md:p-8">
          <p className="text-[11px] uppercase tracking-[0.2em] text-white/40 md:text-xs">
            Live simple
          </p>

          <h1 className="mt-1 text-2xl font-semibold md:mt-2 md:text-4xl">
            {getTeamName(match.teams)} vs {match.opponent_name}
          </h1>

          <p className="mt-2 text-sm fb-muted md:mt-3 md:text-base">
            Snabb loggning av skott, mål, räddning, block och utanför.
          </p>

          <div className="mt-3 flex flex-wrap gap-2 md:mt-4">
            <Link
  href="/dashboard"
  className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-white/80 hover:bg-white/[0.08] md:text-sm"
>
  Dashboard
</Link>

            <Link
              href={`/matches/${match.id}/analysis`}
              className="rounded-xl border border-cyan-300/30 bg-cyan-400/10 px-3 py-2 text-xs font-semibold text-cyan-100 hover:bg-cyan-400/20 md:text-sm"
            >
              Analys
            </Link>

            <Link
              href={`/matches/${match.id}/live`}
              className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-white/80 hover:bg-white/[0.08] md:text-sm"
            >
              Full logg
            </Link>
          </div>

          <SimpleLiveLogger
            matchId={match.id}
            teamId={match.team_id}
            homeLabel={getTeamName(match.teams)}
            awayLabel={match.opponent_name}
          />
        </section>
      </div>
    </main>
  );
}

function getTeamName(
  teams: { name: string } | { name: string }[] | null | undefined
) {
  if (!teams) return "Lag";
  if (Array.isArray(teams)) return teams[0]?.name ?? "Lag";
  return teams.name;
}