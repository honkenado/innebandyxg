import type { SupabaseClient } from "@supabase/supabase-js";
import type { MatchStrengthStateRow } from "@/app/matches/[id]/live/lib/live-types";

type Params = {
  supabase: SupabaseClient;
  matchId: string;
  userId: string;
  period: number;
  strengthStates: MatchStrengthStateRow[];
};

export async function activateFourOnFour({
  supabase,
  matchId,
  userId,
  period,
  strengthStates,
}: Params) {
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

  if (insertError) throw insertError;
}