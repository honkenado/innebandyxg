import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import DeleteMatchButton from "@/components/matches/DeleteMatchButton";

export default async function MatchesPage() {
  const supabase = await createClient();

  const { data: matches } = await supabase
    .from("matches")
    .select(`
      id,
      opponent_name,
      match_date,
      created_at,
      logging_mode,
      teams (
        name
      )
    `)
    .order("created_at", { ascending: false });

  const safeMatches = matches ?? [];

  return (
    <main className="min-h-screen text-white">
      <div className="mx-auto max-w-6xl px-4 py-8 md:px-6 md:py-10">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-white/40">
              Matcher
            </p>
            <h1 className="mt-2 text-3xl font-semibold">
              Alla matcher
            </h1>
          </div>

          <Link
            href="/dashboard"
            className="fb-btn fb-btn-ghost text-sm"
          >
            Dashboard
          </Link>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {safeMatches.map((match) => {
            const team =
              Array.isArray(match.teams)
                ? match.teams[0]
                : match.teams;

            const isSimple =
              match.logging_mode === "simple";

            const liveHref = isSimple
              ? `/matches/${match.id}/simple-live`
              : `/matches/${match.id}/live`;

            return (
              <div
                key={match.id}
                className="fb-panel p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold">
                      {team?.name ?? "Lag"} vs {match.opponent_name}
                    </h2>

                    <p className="mt-1 text-sm fb-muted">
                      {formatDate(
                        match.match_date ??
                          match.created_at
                      )}
                    </p>
                  </div>

                  <span
                    className={`fb-badge ${
                      isSimple
                        ? "fb-badge-blue"
                        : "fb-badge-away"
                    }`}
                  >
                    {isSimple ? "Simple" : "Full"}
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <Link
                    href={`/matches/${match.id}`}
                    className="fb-btn fb-btn-ghost text-sm"
                  >
                    Match
                  </Link>

                  <Link
                    href={liveHref}
                    className="fb-btn fb-btn-primary text-sm"
                  >
                    Live
                  </Link>

                  <Link
                    href={`/matches/${match.id}/analysis`}
                    className="fb-btn fb-btn-ghost text-sm"
                  >
                    Analys
                  </Link>
                  <DeleteMatchButton matchId={match.id} redirectTo="/matches" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}

function formatDate(date: string | null) {
  if (!date) return "Ej satt";

  return new Date(date).toLocaleDateString(
    "sv-SE",
    {
      year: "numeric",
      month: "short",
      day: "numeric",
    }
  );
}