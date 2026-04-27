import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import MatchSquadManager from "@/components/matches/MatchSquadManager";
import DeleteMatchButton from "@/components/matches/DeleteMatchButton";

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
    .select(`
  id,
  team_id,
  opponent_name,
  match_date,
  venue,
  status,
  notes,
  logging_mode,
  created_at,
  teams (
    name
  )
`)
    .eq("id", id)
    .single();

  if (error || !match) {
    notFound();
  }

  const team = Array.isArray(match.teams) ? match.teams[0] : match.teams;

  return (
    <main className="min-h-screen text-white">
      <div className="mx-auto max-w-6xl px-6 py-10">
        <Link href={`/teams/${match.team_id}`} className="fb-link text-sm">
          ← Tillbaka till laget
        </Link>
<div className="mt-4 rounded-[24px] border border-red-400/15 bg-red-500/5 p-4">
  <p className="text-sm font-semibold text-red-100">Radera match</p>
  <p className="mt-1 text-sm text-red-100/60">
    Tar bort matchen och all kopplad data.
  </p>

  <div className="mt-3">
    <DeleteMatchButton matchId={match.id} redirectTo={`/teams/${match.team_id}`} />
  </div>
</div>
        <section className="fb-card mt-6 p-6 md:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-white/40">
                Matchöversikt
              </p>
              <h1 className="mt-2 text-3xl font-semibold md:text-4xl">
                {team?.name ?? "Lag"} vs {match.opponent_name}
              </h1>
              <p className="mt-3 text-base fb-muted">
                Allt samlat inför loggning, matchtrupp och analys.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <InfoPill
                label="Datum"
                value={formatDate(match.match_date)}
              />
              <InfoPill
                label="Arena"
                value={match.venue || "Ej angiven"}
              />
              <InfoPill
                label="Status"
                value={formatStatus(match.status)}
              />
            </div>
          </div>

          {match.notes && (
            <div className="fb-soft mt-6 p-4">
              <p className="text-sm text-white/50">Anteckningar</p>
              <p className="mt-1 whitespace-pre-wrap text-white/85">
                {match.notes}
              </p>
            </div>
          )}

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <ActionCard
  href={
    match.logging_mode === "simple"
      ? `/matches/${match.id}/simple-live`
      : `/matches/${match.id}/live`
  }
  title="Starta loggning"
              description="Logga situationsbaserad xG live under match med snabbflöden för skott, PP och omställningar."
              accent="lime"
            />
<ActionCard
  href={`/matches/${match.id}/formations`}
  title="Uppställningar"
  description="Skapa matchformationer, välj PP/BP och förbered aktiv femma inför live-loggningen."
  accent="blue"
/>

            <ActionCard
              href={`/matches/${match.id}/analysis`}
              title="Analys"
              description="Se matchens summering, shot map, situationsdata och jämförelser mellan lagen."
              accent="blue"
            />
          </div>
        </section>

        <div className="mt-8">
          <MatchSquadManager matchId={match.id} />
        </div>
      </div>
    </main>
  );
}

function ActionCard({
  href,
  title,
  description,
  accent,
}: {
  href: string;
  title: string;
  description: string;
  accent: "lime" | "blue";
}) {
  const accentClass =
    accent === "lime"
      ? "shadow-[var(--fb-shadow-lime)]"
      : "shadow-[var(--fb-shadow-blue)]";

  const badgeClass =
    accent === "lime" ? "fb-badge-home" : "fb-badge-blue";

  return (
    <Link
      href={href}
      className={`fb-panel block p-5 transition hover:-translate-y-0.5 hover:brightness-105 ${accentClass}`}
    >
      <div className={`fb-badge ${badgeClass}`}>{title}</div>
      <h2 className="mt-4 text-xl font-semibold text-white">{title}</h2>
      <p className="mt-2 text-sm fb-muted">{description}</p>
      <p className="mt-4 text-sm font-semibold text-white/85">Öppna →</p>
    </Link>
  );
}

function InfoPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="fb-soft px-3 py-3">
      <p className="text-[11px] uppercase tracking-wide text-white/45">{label}</p>
      <p className="mt-1 text-sm font-semibold text-white">{value}</p>
    </div>
  );
}