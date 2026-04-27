import type { SupabaseClient } from "@supabase/supabase-js";
import type { MatchStrengthStateRow } from "@/app/matches/[id]/live/lib/live-types";

type Params = {
  supabase: SupabaseClient;
  matchId: string;
  userId: string;
  teamSide: "home" | "away";
  period: number;
  strengthStates: MatchStrengthStateRow[];
};

export async function activatePowerPlay({
  supabase,
  matchId,
  userId,
  teamSide,
  period,
  strengthStates,
}: Params) {
  const opponentSide = teamSide === "home" ? "away" : "home";

  const activeHomeState = strengthStates.find(
    (state) => state.team_side === "home" && state.is_active
  );

  const activeAwayState = strengthStates.find(
    (state) => state.team_side === "away" && state.is_active
  );

  const isCurrentlyPowerPlay =
    activeHomeState?.state_type === "power_play" ||
    activeAwayState?.state_type === "power_play";

  const activeIds = strengthStates.filter((s) => s.is_active).map((s) => s.id);

  if (activeIds.length > 0) {
    const { error: closeError } = await supabase
      .from("match_strength_states")
      .update({
        is_active: false,
        ended_at_period: period,
        ended_at_match_second: 0,
      })
      .in("id", activeIds);

    if (closeError) throw closeError;
  }

  if (isCurrentlyPowerPlay) {
    const { error: insertFourOnFourError } = await supabase
      .from("match_strength_states")
      .insert([
        {
          match_id: matchId,
          team_side: "home",
          state_type: "four_on_four",
          started_at_period: period,
          started_at_match_second: 0,
          is_active: true,
          created_by: userId,
        },
        {
          match_id: matchId,
          team_side: "away",
          state_type: "four_on_four",
          started_at_period: period,
          started_at_match_second: 0,
          is_active: true,
          created_by: userId,
        },
      ]);

    if (insertFourOnFourError) throw insertFourOnFourError;
    return;
  }

  const { error: insertError } = await supabase
    .from("match_strength_states")
    .insert([
      {
        match_id: matchId,
        team_side: teamSide,
        state_type: "power_play",
        started_at_period: period,
        started_at_match_second: 0,
        is_active: true,
        created_by: userId,
      },
      {
        match_id: matchId,
        team_side: opponentSide,
        state_type: "box_play",
        started_at_period: period,
        started_at_match_second: 0,
        is_active: true,
        created_by: userId,
      },
    ]);

  if (insertError) throw insertError;
}