import type { SupabaseClient } from "@supabase/supabase-js";
import { getDisplayShotZone } from "@/features/matches/lib/shot-zones";
import type {
  DesktopShotDraft,
  MatchData,
} from "@/app/matches/[id]/live/lib/live-types";

type Params = {
  supabase: SupabaseClient;
  match: MatchData;
  userId: string;
  period: number;
  desktopDraft: DesktopShotDraft;
  shooterStrengthState: "even_strength" | "power_play" | "box_play";
};

export async function saveDesktopShot({
  supabase,
  match,
  userId,
  period,
  desktopDraft,
  shooterStrengthState,
}: Params) {
  if (desktopDraft.x === null || desktopDraft.y === null) {
    throw new Error("Välj skottposition i zonen.");
  }

  const { error } = await supabase.from("shot_events").insert({
    match_id: match.id,
    team_id: match.team_id,
    player_id: desktopDraft.playerId || null,
    situation_event_id: desktopDraft.situationId,
    period,
    match_second: 0,
    x: desktopDraft.x,
    y: desktopDraft.y,
    shot_zone: getDisplayShotZone(
      desktopDraft.x,
      desktopDraft.y,
      desktopDraft.shotResult
    ),
    shot_result: desktopDraft.shotResult,
    shot_type: desktopDraft.shotType || null,
    notes: desktopDraft.notes || null,
    created_by: userId,
    team_side: desktopDraft.teamSide,
    strength_state: shooterStrengthState,
  });

  if (error) throw error;
}