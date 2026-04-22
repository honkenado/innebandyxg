import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AddPlayerForm from "@/components/teams/AddPlayerForm";

type PageProps = {
  params: Promise<{
    id: string;
  }>;
};

type Player = {
  id: string;
  display_name: string;
  first_name: string | null;
  last_name: string | null;
  jersey_number: number | null;
  position: string | null;
  handedness: string | null;
  is_active: boolean;
};

export default async function TeamPlayersPage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: team, error: teamError } = await supabase
    .from("teams")
    .select("id, name, club_name")
    .eq("id", id)
    .single();

  if (teamError || !team) {
    notFound();
  }

  const { data: players, error: playersError } = await supabase
    .from("players")
    .select(
      "id, display_name, first_name, last_name, jersey_number, position, handedness, is_active"
    )
    .eq("team_id", id)
    .order("jersey_number", { ascending: true, nullsFirst: false })
    .order("display_name", { ascending: true });

  if (playersError) {
    console.error("Kunde inte hämta spelare:", playersError);
  }

  return (
    <main className="min-h-screen bg-black text-white">
      <div className="mx-auto max-w-6xl px-6 py-10">
        <Link href={`/teams/${team.id}`} className="text-sm text-white/60 hover:text-white">
          ← Tillbaka till laget
        </Link>

        <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-6">
          <h1 className="text-3xl font-semibold">{team.name} – Spelare</h1>
          <p className="mt-2 text-white/60">
            Lägg till och hantera lagets spelare.
          </p>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
            <h2 className="text-xl font-semibold">Trupp</h2>

            {!players || players.length === 0 ? (
              <p className="mt-4 text-white/60">Inga spelare tillagda ännu.</p>
            ) : (
              <div className="mt-5 overflow-hidden rounded-2xl border border-white/10">
                <table className="min-w-full text-sm">
                  <thead className="bg-white/10 text-left text-white/70">
                    <tr>
                      <th className="px-4 py-3">Nr</th>
                      <th className="px-4 py-3">Namn</th>
                      <th className="px-4 py-3">Position</th>
                      <th className="px-4 py-3">Fattning</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {players.map((player: Player) => (
                      <tr key={player.id} className="border-t border-white/10">
                        <td className="px-4 py-3">{player.jersey_number ?? "—"}</td>
                        <td className="px-4 py-3 font-medium text-white">
                          {player.display_name}
                        </td>
                        <td className="px-4 py-3 text-white/70">
                          {formatPosition(player.position)}
                        </td>
                        <td className="px-4 py-3 text-white/70">
                          {player.handedness === "left"
                            ? "Left"
                            : player.handedness === "right"
                            ? "Right"
                            : "—"}
                        </td>
                        <td className="px-4 py-3 text-white/70">
                          {player.is_active ? "Aktiv" : "Inaktiv"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <AddPlayerForm teamId={team.id} />
        </div>
      </div>
    </main>
  );
}

function formatPosition(position: string | null) {
  switch (position) {
    case "goalkeeper":
      return "Målvakt";
    case "defender":
      return "Back";
    case "center":
      return "Center";
    case "forward":
      return "Forward";
    default:
      return "—";
  }
}