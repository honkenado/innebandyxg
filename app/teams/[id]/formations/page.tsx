import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import FormationEditor from "@/features/formations/components/FormationEditor";
import LineupBuilder from "@/features/formations/components/LineupBuilder";
import {
  FormationPlayer,
  FormationSlot,
  FormationType,
  SavedFormation,
  StrengthState,
} from "@/features/formations/types/formations";

type PageProps = {
  params: Promise<{
    id: string;
  }>;
};

type TeamRow = {
  id: string;
  name: string;
  club_name: string | null;
  owner_user_id: string;
};

type PlayerRow = {
  id: string;
  display_name: string;
  jersey_number: number | null;
  position: string | null;
  is_active: boolean;
};

type FormationRow = {
  id: string;
  team_id: string;
  name: string;
  description: string | null;
  type: string | null;
  strength_state: string | null;
  sort_order: number | null;
};

type FormationPlayerRow = {
  id: string;
  formation_id: string;
  player_id: string;
  role_key: string | null;
  x: number | null;
  y: number | null;
  sort_order: number | null;
};

export default async function TeamFormationsPage({ params }: PageProps) {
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
    .select("id, name, club_name, owner_user_id")
    .eq("id", id)
    .single<TeamRow>();

  if (teamError || !team) {
    notFound();
  }

  const { data: players, error: playersError } = await supabase
    .from("players")
    .select("id, display_name, jersey_number, position, is_active")
    .eq("team_id", id)
    .order("jersey_number", { ascending: true, nullsFirst: false })
    .order("display_name", { ascending: true });

  if (playersError) {
    console.error("Kunde inte hämta spelare:", playersError);
  }

  const { data: formations, error: formationsError } = await supabase
    .from("formations")
    .select("id, team_id, name, description, type, strength_state, sort_order")
    .eq("team_id", id)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (formationsError) {
    console.error("Kunde inte hämta formationer:", formationsError);
  }

  const formationIds = (formations ?? []).map((formation) => formation.id);

  const { data: formationPlayers, error: formationPlayersError } =
    formationIds.length > 0
      ? await supabase
          .from("formation_players")
          .select("id, formation_id, player_id, role_key, x, y, sort_order")
          .in("formation_id", formationIds)
          .order("sort_order", { ascending: true })
      : { data: [], error: null };

  if (formationPlayersError) {
    console.error("Kunde inte hämta formationens spelare:", formationPlayersError);
  }

  const safePlayers = ((players ?? []) as PlayerRow[]).map(
    (player): FormationPlayer => ({
      id: player.id,
      display_name: player.display_name,
      jersey_number: player.jersey_number,
      position: player.position,
      is_active: player.is_active,
    })
  );

  const safeFormationPlayers = (formationPlayers ?? []) as FormationPlayerRow[];

  const safeFormations = ((formations ?? []) as FormationRow[]).map(
    (formation): SavedFormation => ({
      id: formation.id,
      teamId: formation.team_id,
      name: formation.name,
      description: formation.description,
      type: normalizeFormationType(formation.type),
      strengthState: normalizeStrengthState(formation.strength_state),
      sortOrder: formation.sort_order ?? 0,
      slots: safeFormationPlayers
        .filter((slot) => slot.formation_id === formation.id)
        .map(
          (slot, index): FormationSlot => ({
            id: slot.id,
            roleKey: slot.role_key ?? `slot_${index + 1}`,
            playerId: slot.player_id,
            x: Number(slot.x ?? 50),
            y: Number(slot.y ?? 50),
            sortOrder: slot.sort_order ?? index,
          })
        ),
    })
  );

  return (
    <main className="min-h-screen text-white">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Link href={`/teams/${team.id}`} className="fb-link text-sm">
            ← Tillbaka till laget
          </Link>

          <Link href={`/teams/${team.id}/players`} className="fb-link text-sm">
            Hantera spelare →
          </Link>
        </div>

        <section className="fb-card mt-6 p-5 sm:p-6 md:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-white/40">
                Formationscenter
              </p>
              <h1 className="mt-2 text-3xl font-semibold md:text-4xl">
                {team.name} – Formationer
              </h1>
              <p className="mt-3 max-w-2xl text-base fb-muted">
                Skapa standardfemmor, powerplay, boxplay och specialvarianter.
                Detta blir grunden för matchuppställningar, live-byten och
                framtida xG per femma.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <InfoPill label="Spelare" value={String(safePlayers.length)} />
              <InfoPill
                label="Aktiva"
                value={String(safePlayers.filter((player) => player.is_active).length)}
              />
              <InfoPill label="Formationer" value={String(safeFormations.length)} />
            </div>
          </div>
        </section>

        <LineupBuilder
  teamId={team.id}
  players={safePlayers}
  savedFormations={safeFormations}
/>
          
      </div>
    </main>
  );
}

function normalizeFormationType(value: string | null): FormationType {
  if (
    value === "standard" ||
    value === "powerplay" ||
    value === "boxplay" ||
    value === "custom"
  ) {
    return value;
  }

  return "standard";
}

function normalizeStrengthState(value: string | null): StrengthState | null {
  if (
    value === "5v5" ||
    value === "5v4" ||
    value === "4v5" ||
    value === "6v5" ||
    value === "empty_net"
  ) {
    return value;
  }

  return null;
}

function InfoPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="fb-soft px-3 py-3">
      <p className="text-[11px] uppercase tracking-wide text-white/45">
        {label}
      </p>
      <p className="mt-1 truncate text-sm font-semibold text-white">{value}</p>
    </div>
  );
}