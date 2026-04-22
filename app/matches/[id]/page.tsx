import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type PageProps = {
  params: Promise<{
    id: string;
  }>;
};

function formatStatus(status: string) {
  switch (status) {
    case "planned":
      return "Planerad";
    case "live":
      return "Live";
    case "finished":
      return "Färdigspelad";
    default:
      return status;
  }
}

function formatDate(dateString: string | null) {
  if (!dateString) return "Ej satt";
  return new Intl.DateTimeFormat("sv-SE", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(dateString));
}

export default async function MatchPage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: match, error } = await supabase
    .from("matches")
    .select(
      `
        id,
        opponent_name,
        match_date,
        venue,
        status,
        notes,
        team_id,
        teams (
          id,
          name
        )
      `
    )
    .eq("id", id)
    .single();

  if (error || !match) {
    notFound();
  }

  const team = Array.isArray(match.teams) ? match.teams[0] : match.teams;

  return (
    <main className="min-h-screen bg-black text-white">
      <div className="mx-auto max-w-5xl px-6 py-10">
        <Link href={`/teams/${match.team_id}`} className="text-sm text-white/60 hover:text-white">
          ← Tillbaka till laget
        </Link>

        <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-6">
          <p className="text-sm uppercase tracking-wide text-white/50">
            {team?.name ?? "Lag"}
          </p>
          <h1 className="mt-2 text-3xl font-semibold">
            {team?.name ?? "Lag"} vs {match.opponent_name}
          </h1>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <div className="rounded-xl border border-white/10 bg-black/40 p-4">
              <p className="text-sm text-white/50">Datum</p>
              <p className="mt-1 font-medium">{formatDate(match.match_date)}</p>
            </div>

            <div className="rounded-xl border border-white/10 bg-black/40 p-4">
              <p className="text-sm text-white/50">Arena</p>
              <p className="mt-1 font-medium">{match.venue || "Ej angiven"}</p>
            </div>

            <div className="rounded-xl border border-white/10 bg-black/40 p-4">
              <p className="text-sm text-white/50">Status</p>
              <p className="mt-1 font-medium">{formatStatus(match.status)}</p>
            </div>
          </div>

          {match.notes && (
            <div className="mt-6 rounded-xl border border-white/10 bg-black/40 p-4">
              <p className="text-sm text-white/50">Anteckningar</p>
              <p className="mt-1 whitespace-pre-wrap text-white/80">{match.notes}</p>
            </div>
          )}
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <Link
            href={`/matches/${match.id}/live`}
            className="rounded-2xl border border-white/10 bg-white/5 p-5 hover:bg-white/10"
          >
            <h2 className="text-lg font-semibold">Starta loggning</h2>
            <p className="mt-2 text-sm text-white/60">
              Logga situationsbaserad xG live under match.
            </p>
          </Link>

          <Link
            href={`/matches/${match.id}/analysis`}
            className="rounded-2xl border border-white/10 bg-white/5 p-5 hover:bg-white/10"
          >
            <h2 className="text-lg font-semibold">Analys</h2>
            <p className="mt-2 text-sm text-white/60">
              Se summerad xG och kommande analysvyer.
            </p>
          </Link>
        </div>
      </div>
    </main>
  );
}