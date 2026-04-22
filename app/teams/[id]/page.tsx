import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type TeamPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function TeamPage({ params }: TeamPageProps) {
  const { id } = await params;

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: team, error } = await supabase
    .from("teams")
    .select("id, name, club_name, created_at")
    .eq("id", id)
    .single();

  if (error || !team) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-black text-white">
      <div className="mx-auto max-w-5xl px-6 py-10">
        <Link href="/dashboard" className="text-sm text-white/60 hover:text-white">
          ← Tillbaka till dashboard
        </Link>

        <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-6">
          <h1 className="text-3xl font-semibold">{team.name}</h1>
          <p className="mt-2 text-white/60">
            {team.club_name || "Ingen klubb angiven"}
          </p>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <Link
            href={`/teams/${team.id}/players`}
            className="rounded-2xl border border-white/10 bg-white/5 p-5 hover:bg-white/10"
          >
            <h2 className="text-lg font-semibold">Spelare</h2>
            <p className="mt-2 text-sm text-white/60">Lägg till och hantera spelare.</p>
          </Link>

          <Link
            href={`/teams/${team.id}/formations`}
            className="rounded-2xl border border-white/10 bg-white/5 p-5 hover:bg-white/10"
          >
            <h2 className="text-lg font-semibold">Formationer</h2>
            <p className="mt-2 text-sm text-white/60">Bygg och spara uppställningar.</p>
          </Link>

          <Link
            href={`/matches/new?teamId=${team.id}`}
            className="rounded-2xl border border-white/10 bg-white/5 p-5 hover:bg-white/10"
          >
            <h2 className="text-lg font-semibold">Ny match</h2>
            <p className="mt-2 text-sm text-white/60">Skapa match och börja logga.</p>
          </Link>
        </div>
      </div>
    </main>
  );
}