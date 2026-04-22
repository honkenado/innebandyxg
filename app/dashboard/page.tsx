import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import LogoutButton from "@/components/auth/LogoutButton";

type Team = {
  id: string;
  name: string;
  club_name: string | null;
  created_at: string;
};

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: teams, error } = await supabase
    .from("teams")
    .select("id, name, club_name, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Kunde inte hämta lag:", error);
  }

  return (
    <main className="min-h-screen bg-black text-white">
      <div className="mx-auto max-w-5xl px-6 py-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold">Dashboard</h1>
            <p className="mt-2 text-sm text-white/60">Inloggad som {user.email}</p>
          </div>

          <div className="flex gap-3">
            <Link
              href="/teams/new"
              className="rounded-xl bg-white px-4 py-2 text-sm font-medium text-black"
            >
              Skapa lag
            </Link>
            <LogoutButton />
          </div>
        </div>

        <section className="mt-10">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-semibold">Mina lag</h2>
          </div>

          {!teams || teams.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <p className="text-white/70">Du har inga lag ännu.</p>
              <Link
                href="/teams/new"
                className="mt-4 inline-flex rounded-xl bg-white px-4 py-2 text-sm font-medium text-black"
              >
                Skapa ditt första lag
              </Link>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {teams.map((team: Team) => (
                <Link
                  key={team.id}
                  href={`/teams/${team.id}`}
                  className="rounded-2xl border border-white/10 bg-white/5 p-5 transition hover:bg-white/10"
                >
                  <h3 className="text-lg font-semibold">{team.name}</h3>
                  <p className="mt-1 text-sm text-white/60">
                    {team.club_name || "Ingen klubb angiven"}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}