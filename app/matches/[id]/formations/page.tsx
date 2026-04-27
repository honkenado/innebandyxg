import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import MatchFormationCreator from "@/features/formations/components/MatchFormationCreator";

type PageProps = {
  params: Promise<{
    id: string;
  }>;
};

type MatchPlayerRow = {
  id: string;
  match_id: string;
  player_id: string | null;
  team_side: "home" | "away";
  player_name: string;
  jersey_number: number | null;
  position: string | null;
};

type PlayerRow = {
  id: string;
  team_id: string;
};

type FormationRow = {
  id: string;
  team_id: string;
  name: string;
  type: string | null;
  strength_state: string | null;
};

type MatchFormationRow = {
  id: string;
  match_id: string;
  formation_id: string | null;
  label: string | null;
  team_side: "home" | "away";
  is_active: boolean;
  sort_order: number | null;
  formations:
    | {
        id: string;
        name: string;
        type: string | null;
        strength_state: string | null;
        team_id: string;
      }
    | {
        id: string;
        name: string;
        type: string | null;
        strength_state: string | null;
        team_id: string;
      }[]
    | null;
};

export default async function MatchFormationsPage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: match, error: matchError } = await supabase
    .from("matches")
    .select("id")
    .eq("id", id)
    .single();

  if (matchError || !match) {
    notFound();
  }

  const { data: matchPlayers } = await supabase
    .from("match_players")
    .select("id, match_id, player_id, team_side, player_name, jersey_number, position")
    .eq("match_id", id)
    .order("team_side", { ascending: true })
    .order("jersey_number", { ascending: true, nullsFirst: false });

  const safeMatchPlayers = (matchPlayers ?? []) as MatchPlayerRow[];

  const playerIds = safeMatchPlayers
    .map((player) => player.player_id)
    .filter(Boolean) as string[];

  const { data: players } =
    playerIds.length > 0
      ? await supabase
          .from("players")
          .select("id, team_id")
          .in("id", playerIds)
      : { data: [] };

  const safePlayers = (players ?? []) as PlayerRow[];

  const homeTeamIds = getTeamIdsForSide(
    safeMatchPlayers,
    safePlayers,
    "home"
  );

  const awayTeamIds = getTeamIdsForSide(
    safeMatchPlayers,
    safePlayers,
    "away"
  );

  const allTeamIds = [...new Set([...homeTeamIds, ...awayTeamIds])];

  const { data: formations } =
    allTeamIds.length > 0
      ? await supabase
          .from("formations")
          .select("id, team_id, name, type, strength_state")
          .in("team_id", allTeamIds)
          .order("sort_order", { ascending: true })
          .order("created_at", { ascending: true })
      : { data: [] };

  const safeFormations = (formations ?? []) as FormationRow[];

  const { data: matchFormations } = await supabase
    .from("match_formations")
    .select(
      `
      id,
      match_id,
      formation_id,
      label,
      team_side,
      is_active,
      sort_order,
      formations (
        id,
        name,
        type,
        strength_state,
        team_id
      )
    `
    )
    .eq("match_id", id)
    .order("team_side", { ascending: true })
    .order("sort_order", { ascending: true });

  const safeMatchFormations = (matchFormations ?? []) as MatchFormationRow[];

  return (
    <main className="min-h-screen text-white">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Link href={`/matches/${id}/live`} className="fb-link text-sm">
            ← Tillbaka till live
          </Link>

          <Link href={`/matches/${id}/analysis`} className="fb-link text-sm">
            Till analys →
          </Link>
        </div>

        <section className="fb-card mt-6 p-5 sm:p-6 md:p-8">
          <p className="text-xs uppercase tracking-[0.2em] text-white/40">
            Matchformationer
          </p>

          <h1 className="mt-2 text-3xl font-semibold md:text-4xl">
            Uppställningar för match
          </h1>

          <p className="mt-3 max-w-2xl text-base fb-muted">
            Välj vilka sparade lagformationer som ska användas i matchen. Nästa
            steg blir att koppla aktiv formation till livehändelser och xG.
          </p>
        </section>

        <div className="mt-6 grid gap-6">
  <MatchFormationCreator
    matchId={id}
    players={safeMatchPlayers}
  />

  <FormationSidePanel
    matchId={id}
    side="home"
    title="Ditt lag"
    teamIds={homeTeamIds}
    formations={safeFormations.filter((formation) =>
      homeTeamIds.includes(formation.team_id)
    )}
    matchFormations={safeMatchFormations.filter(
      (formation) => formation.team_side === "home"
    )}
  />
</div>
      </div>
    </main>
  );
}

function FormationSidePanel({
  matchId,
  side,
  title,
  teamIds,
  formations,
  matchFormations,
}: {
  matchId: string;
  side: "home" | "away";
  title: string;
  teamIds: string[];
  formations: FormationRow[];
  matchFormations: MatchFormationRow[];
}) {
  const selectedFormationIds = new Set(
    matchFormations.map((formation) => formation.formation_id)
  );

  return (
    <section className="fb-card p-4 sm:p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold">{title}</h2>
          <p className="mt-1 text-sm fb-muted">
            {teamIds.length === 0
              ? "Inga lag kunde identifieras från matchtruppen."
              : `${formations.length} sparade formationer hittade.`}
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-5">
        <div>
          <h3 className="text-sm font-semibold text-white/80">
            Valda i matchen
          </h3>

          <div className="mt-3 grid gap-2">
            {matchFormations.length === 0 ? (
              <div className="fb-soft p-3 text-sm fb-muted">
                Inga formationer valda ännu.
              </div>
            ) : (
              matchFormations.map((matchFormation) => (
                <div
                  key={matchFormation.id}
                  className="rounded-2xl border border-white/10 bg-white/[0.04] p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold">
                        {matchFormation.label ||
                          getJoinedFormation(matchFormation.formations)?.name ||
                          "Formation"}
                      </p>

                      <p className="mt-1 text-xs fb-muted">
                        {formatFormationMeta(
                          getJoinedFormation(matchFormation.formations)?.type,
getJoinedFormation(matchFormation.formations)?.strength_state
                        )}
                      </p>
                    </div>

                    {matchFormation.is_active && (
                      <span className="rounded-full bg-emerald-400/15 px-2 py-1 text-xs text-emerald-100">
                        Aktiv
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white/80">
            Lägg till från lagets formationer
          </h3>

          <div className="mt-3 grid gap-2">
            {formations.length === 0 ? (
              <div className="fb-soft p-3 text-sm fb-muted">
                Skapa lagformationer först på lagets formationssida.
              </div>
            ) : (
              formations.map((formation) => {
                const alreadySelected = selectedFormationIds.has(formation.id);

                return (
                  <form
                    key={formation.id}
                    action={async () => {
                      "use server";

                      const supabase = await createClient();

                      const { error } = await supabase
                        .from("match_formations")
                        .insert({
                          match_id: matchId,
                          formation_id: formation.id,
                          label: formation.name,
                          team_side: side,
                          is_active: false,
                          sort_order: matchFormations.length,
                        });

                      if (error) {
                        throw new Error(error.message);
                      }
                    }}
                  >
                    <button
                      type="submit"
                      disabled={alreadySelected}
                      className={`w-full rounded-2xl border p-4 text-left transition disabled:cursor-not-allowed disabled:opacity-50 ${
                        alreadySelected
                          ? "border-white/10 bg-white/[0.03]"
                          : "border-white/10 bg-white/[0.04] hover:border-cyan-300/40 hover:bg-cyan-300/10"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="font-semibold">{formation.name}</p>
                          <p className="mt-1 text-xs fb-muted">
                            {formatFormationMeta(
                              formation.type,
                              formation.strength_state
                            )}
                          </p>
                        </div>

                        <span className="text-xs text-cyan-200">
                          {alreadySelected ? "Vald" : "Lägg till"}
                        </span>
                      </div>
                    </button>
                  </form>
                );
              })
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function getTeamIdsForSide(
  matchPlayers: MatchPlayerRow[],
  players: PlayerRow[],
  side: "home" | "away"
) {
  const playerIdToTeamId = new Map(
    players.map((player) => [player.id, player.team_id])
  );

  return [
    ...new Set(
      matchPlayers
        .filter((player) => player.team_side === side)
        .map((player) =>
          player.player_id ? playerIdToTeamId.get(player.player_id) : null
        )
        .filter(Boolean) as string[]
    ),
  ];
}

function formatFormationMeta(
  type: string | null | undefined,
  state: string | null | undefined
) {
  const typeLabel =
    type === "powerplay"
      ? "Powerplay"
      : type === "boxplay"
      ? "Boxplay"
      : type === "custom"
      ? "Egen"
      : "Standard";

  const stateLabel =
    state === "5v5"
      ? "5 mot 5"
      : state === "5v4"
      ? "5 mot 4"
      : state === "4v5"
      ? "4 mot 5"
      : state === "6v5"
      ? "6 mot 5"
      : state === "empty_net"
      ? "Tom bur"
      : "Ej satt";

  return `${typeLabel} · ${stateLabel}`;
}

function getJoinedFormation(formation: MatchFormationRow["formations"]) {
  if (Array.isArray(formation)) {
    return formation[0] ?? null;
  }

  return formation;
}