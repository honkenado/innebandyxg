"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type MatchData = {
  id: string;
  team_id: string;
  opponent_name: string;
  teams:
    | {
        name: string;
      }
    | {
        name: string;
      }[]
    | null;
};

type Player = {
  id: string;
  display_name: string;
  first_name?: string | null;
  last_name?: string | null;
  jersey_number: number | null;
  position: string | null;
  is_active?: boolean | null;
};

type MatchPlayer = {
  id: string;
  match_id: string;
  player_id: string | null;
  created_from_player_id: string | null;
  team_side: "home" | "away";
  player_name: string;
  jersey_number: number | null;
  position: string | null;
  is_captain: boolean;
  is_goalie: boolean;
  is_temporary: boolean;
  created_at: string;
};

type Props = {
  matchId: string;
};

const POSITION_OPTIONS = [
  { value: "Back", label: "Back" },
  { value: "Center", label: "Center" },
  { value: "Forward", label: "Forward" },
  { value: "Målvakt", label: "Målvakt" },
] as const;

export default function MatchSquadManager({ matchId }: Props) {
  const supabase = createClient();

  const [match, setMatch] = useState<MatchData | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  const [matchPlayers, setMatchPlayers] = useState<MatchPlayer[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [manualFirstName, setManualFirstName] = useState("");
  const [manualLastName, setManualLastName] = useState("");
  const [manualNumber, setManualNumber] = useState("");
  const [manualPosition, setManualPosition] = useState("");
  const [manualCaptain, setManualCaptain] = useState(false);
  const [manualGoalie, setManualGoalie] = useState(false);
  const [saveToRoster, setSaveToRoster] = useState(false);

  useEffect(() => {
    void loadData();
  }, [matchId]);

  async function loadData() {
    setLoading(true);
    setErrorMessage("");

    try {
      const { data: matchData, error: matchError } = await supabase
        .from("matches")
        .select(
          `
            id,
            team_id,
            opponent_name,
            teams (
              name
            )
          `
        )
        .eq("id", matchId)
        .single();

      if (matchError) throw matchError;

      const { data: playersData, error: playersError } = await supabase
        .from("players")
        .select(
          "id, display_name, first_name, last_name, jersey_number, position, is_active"
        )
        .eq("team_id", matchData.team_id)
        .eq("is_active", true)
        .order("jersey_number", { ascending: true, nullsFirst: false })
        .order("display_name", { ascending: true });

      if (playersError) throw playersError;

      const { data: matchPlayersData, error: matchPlayersError } =
        await supabase
          .from("match_players")
          .select(
            "id, match_id, player_id, created_from_player_id, team_side, player_name, jersey_number, position, is_captain, is_goalie, is_temporary, created_at"
          )
          .eq("match_id", matchId)
          .eq("team_side", "home")
          .order("jersey_number", { ascending: true, nullsFirst: false })
          .order("player_name", { ascending: true });

      if (matchPlayersError) throw matchPlayersError;

      setMatch(matchData as MatchData);
      setPlayers((playersData ?? []) as Player[]);
      setMatchPlayers((matchPlayersData ?? []) as MatchPlayer[]);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Kunde inte ladda matchtruppen."
      );
    } finally {
      setLoading(false);
    }
  }

  async function importWholeRosterToMatch() {
    if (!match) return;

    setActionLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const existingPlayerIds = new Set(
        matchPlayers.map((player) => player.player_id).filter(Boolean)
      );

      const rowsToInsert = players
        .filter((player) => !existingPlayerIds.has(player.id))
        .map((player) => ({
          match_id: match.id,
          player_id: player.id,
          created_from_player_id: player.id,
          team_side: "home" as const,
          player_name: player.display_name,
          jersey_number: player.jersey_number,
          position: player.position,
          is_captain: false,
          is_goalie:
            (player.position ?? "").toLowerCase().includes("målvakt") ||
            (player.position ?? "").toLowerCase().includes("malvakt"),
          is_temporary: false,
        }));

      if (rowsToInsert.length === 0) {
        setSuccessMessage(
          "Alla spelare från lagtruppen finns redan i matchtruppen."
        );
        return;
      }

      const { error } = await supabase.from("match_players").insert(rowsToInsert);

      if (error) throw error;

      setSuccessMessage(
        `${rowsToInsert.length} spelare lades till i matchtruppen.`
      );
      await loadData();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Kunde inte hämta lagtruppen."
      );
    } finally {
      setActionLoading(false);
    }
  }

  async function addManualPlayer() {
    if (!match) return;
    if (!manualFirstName.trim()) {
      setErrorMessage("Du måste ange förnamn.");
      return;
    }
    if (!manualLastName.trim()) {
      setErrorMessage("Du måste ange efternamn.");
      return;
    }

    setActionLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const fullName = `${manualFirstName.trim()} ${manualLastName.trim()}`
        .replace(/\s+/g, " ")
        .trim();

      let permanentPlayerId: string | null = null;

      if (saveToRoster) {
        const { data: createdPlayer, error: createPlayerError } = await supabase
          .from("players")
          .insert({
            team_id: match.team_id,
            display_name: fullName,
            first_name: manualFirstName.trim(),
            last_name: manualLastName.trim(),
            jersey_number: manualNumber ? Number(manualNumber) : null,
            position: manualPosition.trim() || null,
            is_active: true,
          })
          .select("id")
          .single();

        if (createPlayerError) throw createPlayerError;
        permanentPlayerId = createdPlayer.id;
      }

      const { error: createMatchPlayerError } = await supabase
        .from("match_players")
        .insert({
          match_id: match.id,
          player_id: permanentPlayerId,
          created_from_player_id: permanentPlayerId,
          team_side: "home",
          player_name: fullName,
          jersey_number: manualNumber ? Number(manualNumber) : null,
          position: manualPosition.trim() || null,
          is_captain: manualCaptain,
          is_goalie: manualGoalie,
          is_temporary: !saveToRoster,
        });

      if (createMatchPlayerError) throw createMatchPlayerError;

      setManualFirstName("");
      setManualLastName("");
      setManualNumber("");
      setManualPosition("");
      setManualCaptain(false);
      setManualGoalie(false);
      setSaveToRoster(false);

      setSuccessMessage(
        saveToRoster
          ? "Spelaren lades till i lagtruppen och matchtruppen."
          : "Spelaren lades till tillfälligt i denna match."
      );

      await loadData();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Kunde inte lägga till spelaren."
      );
    } finally {
      setActionLoading(false);
    }
  }

  async function removeFromMatchSquad(matchPlayerId: string) {
    setActionLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const { error } = await supabase
        .from("match_players")
        .delete()
        .eq("id", matchPlayerId);

      if (error) throw error;

      setSuccessMessage("Spelaren togs bort från matchtruppen.");
      await loadData();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Kunde inte ta bort spelaren."
      );
    } finally {
      setActionLoading(false);
    }
  }

  const permanentCount = useMemo(
    () => matchPlayers.filter((player) => !player.is_temporary).length,
    [matchPlayers]
  );

  const temporaryCount = useMemo(
    () => matchPlayers.filter((player) => player.is_temporary).length,
    [matchPlayers]
  );

  const teamName = getTeamName(match?.teams) ?? "Eget lag";

  if (loading) {
    return (
      <section className="fb-card p-5 text-white">Laddar matchtrupp...</section>
    );
  }

  return (
    <section className="fb-card p-5 text-white">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-white/40">
            Matchtrupp
          </p>
          <h2 className="mt-1 text-2xl font-semibold">{teamName}</h2>
          <p className="mt-1 text-sm fb-muted">
            Permanent lagtrupp återanvänds mellan matcher. Tillfälliga spelare
            gäller bara denna match.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <StatPill label="I matchtrupp" value={String(matchPlayers.length)} />
          <StatPill label="Permanent" value={String(permanentCount)} />
          <StatPill label="Tillfällig" value={String(temporaryCount)} />
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={importWholeRosterToMatch}
          disabled={actionLoading}
          className="fb-btn fb-btn-primary text-sm disabled:opacity-60"
        >
          {actionLoading ? "Arbetar..." : "Hämta hela lagtruppen"}
        </button>
      </div>

      {(errorMessage || successMessage) && (
        <div className="mt-4 grid gap-2">
          {errorMessage && (
            <div className="fb-soft px-4 py-3 text-sm text-red-300">
              {errorMessage}
            </div>
          )}
          {successMessage && (
            <div className="fb-soft px-4 py-3 text-sm text-emerald-300">
              {successMessage}
            </div>
          )}
        </div>
      )}

      <div className="mt-6 grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="fb-panel p-4">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-lg font-semibold">Nuvarande matchtrupp</h3>
            <span className="text-sm fb-muted">
              {matchPlayers.length} spelare
            </span>
          </div>

          {matchPlayers.length === 0 ? (
            <div className="fb-soft mt-4 p-4 text-sm fb-muted">
              Ingen matchtrupp ännu. Hämta lagtruppen eller lägg till spelare
              manuellt.
            </div>
          ) : (
            <div className="mt-4 grid gap-3">
              {matchPlayers.map((player) => (
  <div
    key={player.id}
    className="fb-soft flex flex-col gap-3 p-3 sm:flex-row sm:items-start sm:justify-between"
  >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="break-words text-sm font-semibold text-white">
                        {player.jersey_number ? `${player.jersey_number} ` : ""}
                        {player.player_name}
                      </p>

                      <span
                        className={`fb-badge ${
                          player.is_temporary
                            ? "fb-badge-away"
                            : "fb-badge-home"
                        }`}
                      >
                        {player.is_temporary ? "Tillfällig" : "Permanent"}
                      </span>

                      {player.is_captain && (
                        <span className="fb-badge fb-badge-blue">Kapten</span>
                      )}

                      {player.is_goalie && (
                        <span className="fb-badge fb-badge-pink">Målvakt</span>
                      )}
                    </div>

                    <p className="mt-1 text-sm fb-muted">
                      {player.position || "Ingen position"}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeFromMatchSquad(player.id)}
                    disabled={actionLoading}
                    className="fb-btn fb-btn-danger min-h-0 w-full px-3 py-2 text-xs sm:w-auto disabled:opacity-50"
                  >
                    Ta bort
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="fb-panel p-4">
          <h3 className="text-lg font-semibold">Lägg till spelare manuellt</h3>
          <p className="mt-1 text-sm fb-muted">
            Välj om spelaren bara ska gälla denna match eller även sparas i
            lagtruppen.
          </p>

          <div className="mt-4 grid gap-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Förnamn">
                <input
                  value={manualFirstName}
                  onChange={(e) => setManualFirstName(e.target.value)}
                  className="fb-input"
                />
              </Field>

              <Field label="Efternamn">
                <input
                  value={manualLastName}
                  onChange={(e) => setManualLastName(e.target.value)}
                  className="fb-input"
                />
              </Field>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Tröjnummer">
                <input
                  value={manualNumber}
                  onChange={(e) => setManualNumber(e.target.value)}
                  className="fb-input"
                  inputMode="numeric"
                  placeholder="T.ex. 17"
                />
              </Field>

              <Field label="Position">
                <select
                  value={manualPosition}
                  onChange={(e) => setManualPosition(e.target.value)}
                  className="fb-select"
                >
                  <option value="">Välj position</option>
                  {POSITION_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            <div className="grid gap-2">
              <label className="fb-soft flex items-center gap-3 px-3 py-3 text-sm text-white">
                <input
                  type="checkbox"
                  checked={manualCaptain}
                  onChange={(e) => setManualCaptain(e.target.checked)}
                />
                Kapten
              </label>

              <label className="fb-soft flex items-center gap-3 px-3 py-3 text-sm text-white">
                <input
                  type="checkbox"
                  checked={manualGoalie}
                  onChange={(e) => setManualGoalie(e.target.checked)}
                />
                Målvakt
              </label>

              <label className="fb-soft flex items-center gap-3 px-3 py-3 text-sm text-white">
                <input
                  type="checkbox"
                  checked={saveToRoster}
                  onChange={(e) => setSaveToRoster(e.target.checked)}
                />
                Lägg även till i lagets ordinarie trupp
              </label>
            </div>

            <button
              type="button"
              onClick={addManualPlayer}
              disabled={actionLoading}
              className="fb-btn fb-btn-away text-sm disabled:opacity-60"
            >
              {actionLoading ? "Sparar..." : "Lägg till spelare"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function getTeamName(
  teams:
    | {
        name: string;
      }
    | {
        name: string;
      }[]
    | null
    | undefined
) {
  if (!teams) return null;
  if (Array.isArray(teams)) return teams[0]?.name ?? null;
  return teams.name;
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-white/75">{label}</span>
      {children}
    </label>
  );
}

function StatPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="fb-soft px-3 py-2">
      <p className="text-[11px] uppercase tracking-wide text-white/45">{label}</p>
      <p className="mt-1 text-sm font-semibold text-white">{value}</p>
    </div>
  );
}