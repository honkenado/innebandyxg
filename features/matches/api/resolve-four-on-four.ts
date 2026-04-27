import type { SupabaseClient } from "@supabase/supabase-js";
import type { MatchStrengthStateRow } from "@/app/matches/[id]/live/lib/live-types";

type Params = {
  supabase: SupabaseClient;
  matchId: string;
  userId: string;
  period: number;
  strengthStates: MatchStrengthStateRow[];
  nextPowerPlaySide: "home" | "away";
};

export async function resolveFourOnFour({
  supabase,
  matchId,
  userId,
  period,
  strengthStates,
  nextPowerPlaySide,
}: Params) {
  const nextBoxPlaySide = nextPowerPlaySide === "home" ? "away" : "home";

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

  const { error: insertError } = await supabase
    .from("match_strength_states")
    .insert([
      {
        match_id: matchId,
        team_side: nextPowerPlaySide,
        state_type: "power_play",
        started_at_period: period,
        started_at_match_second: 0,
        is_active: true,
        created_by: userId,
      },
      {
        match_id: matchId,
        team_side: nextBoxPlaySide,
        state_type: "box_play",
        started_at_period: period,
        started_at_match_second: 0,
        is_active: true,
        created_by: userId,
      },
    ]);

  if (insertError) throw insertError;
}