import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AddPlayerForm from "@/components/teams/AddPlayerForm";
import { revalidatePath } from "next/cache";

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

  const safePlayers = (players ?? []) as Player[];
  const activeCount = safePlayers.filter((player) => player.is_active).length;
  async function deletePlayer(formData: FormData) {
  "use server";

  const playerId = String(formData.get("playerId") ?? "");
  if (!playerId) return;

  const supabase = await createClient();

  const { data: matchPlayerRows } = await supabase
    .from("match_players")
    .select("id")
    .or(`player_id.eq.${playerId},created_from_player_id.eq.${playerId}`);

  const matchPlayerIds = (matchPlayerRows ?? []).map((row) => row.id);

  if (matchPlayerIds.length > 0) {
    await supabase
      .from("match_formation_players")
      .delete()
      .in("match_player_id", matchPlayerIds);

    await supabase
      .from("match_players")
      .delete()
      .in("id", matchPlayerIds);
  }

  await supabase
    .from("formation_players")
    .delete()
    .eq("player_id", playerId);

  await supabase
    .from("players")
    .delete()
    .eq("id", playerId);

  revalidatePath(`/teams/${id}/players`);
}

  return (
    <main className="min-h-screen text-white">
      <div className="mx-auto max-w-7xl px-6 py-10">
        <Link href={`/teams/${team.id}`} className="fb-link text-sm">
          ← Tillbaka till laget
        </Link>

        <section className="fb-card mt-6 p-6 md:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-white/40">
                Spelarhantering
              </p>
              <h1 className="mt-2 text-3xl font-semibold md:text-4xl">
                {team.name} – Spelare
              </h1>
              <p className="mt-3 text-base fb-muted">
                Lägg till, importera och hantera lagets trupp.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <InfoPill label="Totalt" value={String(safePlayers.length)} />
              <InfoPill label="Aktiva" value={String(activeCount)} />
              <InfoPill label="Klubb" value={team.club_name || "Ej satt"} />
            </div>
          </div>
        </section>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.12fr_0.88fr]">
          <section className="fb-card p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold">Trupp</h2>
                <p className="mt-1 text-sm fb-muted">
                  Nummer, namn och grundstatus för lagets spelare.
                </p>
              </div>

              <span className="fb-badge fb-badge-blue">
                {safePlayers.length} spelare
              </span>
            </div>

            {safePlayers.length === 0 ? (
              <div className="fb-soft mt-5 p-4 text-sm fb-muted">
                Inga spelare tillagda ännu.
              </div>
            ) : (
              <>
  <div className="mt-5 grid gap-2 sm:hidden">
    {safePlayers.map((player) => (
      <div key={player.id} className="fb-soft p-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="break-words text-sm font-semibold text-white">
              {player.jersey_number ? `#${player.jersey_number} ` : ""}
              {player.first_name && player.last_name
                ? `${player.first_name} ${player.last_name}`
                : player.display_name}
            </p>

            <p className="mt-1 text-xs fb-muted">
              {formatPosition(player.position)}
              {player.handedness
                ? ` · ${player.handedness === "left" ? "Left" : "Right"}`
                : ""}
            </p>
          </div>

          <span
            className={`fb-badge shrink-0 ${
              player.is_active ? "fb-badge-home" : "fb-badge-muted"
            }`}
          >
            {player.is_active ? "Aktiv" : "Inaktiv"}
          </span>
          <div className="mt-2 flex gap-2">
  <Link
    href={`/teams/${team.id}/players/${player.id}`}
    className="rounded-xl border border-cyan-300/25 bg-cyan-400/10 px-3 py-2 text-xs font-semibold text-cyan-100"
  >
    Redigera
  </Link>

  <form action={deletePlayer}>
    <input type="hidden" name="playerId" value={player.id} />
    <button
      type="submit"
      className="rounded-xl border border-red-400/25 bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-100"
    >
      Ta bort
    </button>
  </form>
</div>
        </div>
      </div>
    ))}
  </div>

  <div className="fb-table-wrap mt-5 hidden overflow-x-auto sm:block">
    <table className="fb-table min-w-full text-sm">
      <thead>
        <tr className="border-b border-white/10 text-left">
          <th className="px-4 py-3">Nr</th>
          <th className="px-4 py-3">Namn</th>
          <th className="px-4 py-3">Position</th>
          <th className="px-4 py-3">Fattning</th>
          <th className="px-4 py-3">Status</th>
          <th className="px-4 py-3">Åtgärd</th>
        </tr>
      </thead>
      <tbody>
        {safePlayers.map((player) => (
          <tr key={player.id} className="border-b border-white/5">
            <td className="px-4 py-3 text-white/85">
              {player.jersey_number ?? "—"}
            </td>
            <td className="px-4 py-3 font-medium text-white">
              {player.first_name && player.last_name
                ? `${player.first_name} ${player.last_name}`
                : player.display_name}
            </td>
            <td className="px-4 py-3 text-white/75">
              {formatPosition(player.position)}
            </td>
            <td className="px-4 py-3 text-white/75">
              {player.handedness === "left"
                ? "Left"
                : player.handedness === "right"
                ? "Right"
                : "—"}
            </td>
            <td className="px-4 py-3">
  <div className="flex gap-2">
    <Link
      href={`/teams/${team.id}/players/${player.id}`}
      className="rounded-xl border border-cyan-300/25 bg-cyan-400/10 px-3 py-2 text-xs font-semibold text-cyan-100"
    >
      Redigera
    </Link>

    <form action={deletePlayer}>
      <input type="hidden" name="playerId" value={player.id} />
      <button
        type="submit"
        className="rounded-xl border border-red-400/25 bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-100"
      >
        Ta bort
      </button>
    </form>
  </div>
</td>
            <td className="px-4 py-3">
              <span
                className={`fb-badge ${
                  player.is_active ? "fb-badge-home" : "fb-badge-muted"
                }`}
              >
                {player.is_active ? "Aktiv" : "Inaktiv"}
              </span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
</>
            )}
          </section>

          <AddPlayerForm teamId={team.id} />
        </div>
      </div>
    </main>
  );
}

function formatPosition(position: string | null) {
  switch (position) {
    case "goalkeeper":
    case "Målvakt":
      return "Målvakt";
    case "defender":
    case "Back":
      return "Back";
    case "center":
    case "Center":
      return "Center";
    case "forward":
    case "Forward":
      return "Forward";
    default:
      return "—";
  }
}

function InfoPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="fb-soft px-3 py-3">
      <p className="text-[11px] uppercase tracking-wide text-white/45">{label}</p>
      <p className="mt-1 truncate text-sm font-semibold text-white">{value}</p>
    </div>
  );
}