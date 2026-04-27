import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  MatchData,
  MatchStrengthStateRow,
  Player,
  ShotEventRow,
  SituationEventRow,
  SituationTypeRow,
} from "@/app/matches/[id]/live/lib/live-types";

type LoadLiveMatchDataResult = {
  match: MatchData;
  events: SituationEventRow[];
  shots: ShotEventRow[];
  situationTypes: SituationTypeRow[];
  players: Player[];
  strengthStates: MatchStrengthStateRow[];
};

export async function loadLiveMatchData(
  supabase: SupabaseClient,
  matchId: string
): Promise<LoadLiveMatchDataResult> {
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

  const { data: eventData, error: eventsError } = await supabase
    .from("situation_events")
    .select(
      "id, team_side, period, match_second, situation_type_key, xg_value, outcome, notes, created_at"
    )
    .eq("match_id", matchId)
    .order("created_at", { ascending: false });

  if (eventsError) throw eventsError;

  const { data: shotData, error: shotsError } = await supabase
    .from("shot_events")
    .select(
      "id, team_side, period, match_second, situation_event_id, shot_result, shot_type, notes, strength_state, shot_zone, x, y, created_at"
    )
    .eq("match_id", matchId)
    .order("created_at", { ascending: false });

  if (shotsError) throw shotsError;

  const { data: typesData, error: typesError } = await supabase
    .from("situation_types")
    .select("key, label, xg_value")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (typesError) throw typesError;

  const { data: playersData, error: playersError } = await supabase
    .from("players")
    .select("id, display_name, jersey_number")
    .eq("team_id", matchData.team_id)
    .eq("is_active", true)
    .order("jersey_number", { ascending: true, nullsFirst: false })
    .order("display_name", { ascending: true });

  if (playersError) throw playersError;

  const { data: statesData, error: statesError } = await supabase
    .from("match_strength_states")
    .select(
      "id, match_id, team_side, state_type, is_active, started_at_period, started_at_match_second"
    )
    .eq("match_id", matchId)
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (statesError) throw statesError;

  return {
    match: matchData as MatchData,
    events: (eventData ?? []) as SituationEventRow[],
    shots: (shotData ?? []) as ShotEventRow[],
    situationTypes: (typesData ?? []) as SituationTypeRow[],
    players: (playersData ?? []) as Player[],
    strengthStates: (statesData ?? []) as MatchStrengthStateRow[],
  };
}