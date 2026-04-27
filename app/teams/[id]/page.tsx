import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getAuthContext } from "@/lib/auth-role";
import TeamMembersPanel from "@/components/teams/TeamMembersPanel";

type TeamPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function TeamPage({ params }: TeamPageProps) {
  const { id } = await params;

  const supabase = await createClient();

  const auth = await getAuthContext();

if (!auth) {
  redirect("/login");
}

const { data: team, error } = await supabase
  .from("teams")
  .select("id, name, club_name, created_at, organization_id")
  .eq("id", id)
  .single();

if (error || !team) {
  notFound();
}

if (!auth.isSuperadmin && team.organization_id !== auth.organization?.id) {
  notFound();
}

  return (
    <main className="min-h-screen text-white">
      <div className="mx-auto max-w-6xl px-6 py-10">
        <Link href="/dashboard" className="fb-link text-sm">
          ← Tillbaka till dashboard
        </Link>

        <section className="fb-card mt-6 overflow-hidden p-6 md:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-white/40">
                Lagöversikt
              </p>
              <h1 className="mt-2 text-3xl font-semibold md:text-4xl">
                {team.name}
              </h1>
              <p className="mt-3 text-base fb-muted">
                {team.club_name || "Ingen klubb angiven"}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <InfoPill label="Klubb" value={team.club_name || "Ej satt"} />
              <InfoPill label="Lag-ID" value={team.id.slice(0, 8)} />
              <InfoPill label="Status" value="Redo" />
            </div>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <QuickLinkCard
              href={`/teams/${team.id}/players`}
              title="Spelare"
              description="Bygg trupp, massimportera spelare och hantera lagets register."
              accent="blue"
            />

            <QuickLinkCard
              href={`/teams/${team.id}/formations`}
              title="Formationer"
              description="Skapa uppställningar och testa olika matchscenarier."
              accent="pink"
            />

            <QuickLinkCard
              href={`/matches/new?teamId=${team.id}`}
              title="Ny match"
              description="Skapa match, sätt matchtrupp och börja logga direkt."
              accent="orange"
            />

            <QuickLinkCard
  href="/analysis"
  title="Analyscenter"
  description="Se säsongsdata, xG-trender, shot maps och alla matcher samlat."
  accent="blue"
/>

          </div>
        </section>

        <div className="mt-8">
          <TeamMembersPanel teamId={team.id} />
        </div>
      </div>
    </main>
  );
}

function QuickLinkCard({
  href,
  title,
  description,
  accent,
}: {
  href: string;
  title: string;
  description: string;
  accent: "blue" | "pink" | "orange";
}) {
  const accentStyles =
    accent === "blue"
      ? "shadow-[var(--fb-shadow-blue)]"
      : accent === "pink"
      ? "shadow-[0_0_24px_rgba(255,60,172,0.16)]"
      : "shadow-[var(--fb-shadow-orange)]";

  return (
    <Link
      href={href}
      className={`fb-panel block p-5 transition hover:-translate-y-0.5 hover:brightness-105 ${accentStyles}`}
    >
      <h2 className="text-lg font-semibold text-white">{title}</h2>
      <p className="mt-2 text-sm fb-muted">{description}</p>
      <p className="mt-4 text-sm font-semibold text-white/85">Öppna →</p>
    </Link>
  );
}

function InfoPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="fb-soft px-3 py-3">
      <p className="text-[11px] uppercase tracking-wide text-white/45">{label}</p>
      <p className="mt-1 truncate text-sm font-semibold text-white">{value}</p>
    </div>
  );
}