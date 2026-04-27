import type { SupabaseClient } from "@supabase/supabase-js";
import type { ShotEventRow } from "@/app/matches/[id]/live/lib/live-types";

export async function deleteSituationEvent(
  supabase: SupabaseClient,
  eventId: string,
  shots: ShotEventRow[]
) {
  const linkedShots = shots
    .filter((shot) => shot.situation_event_id === eventId)
    .map((shot) => shot.id);

  if (linkedShots.length > 0) {
    const { error: deleteShotsError } = await supabase
      .from("shot_events")
      .delete()
      .in("id", linkedShots);

    if (deleteShotsError) throw deleteShotsError;
  }

  const { error } = await supabase
    .from("situation_events")
    .delete()
    .eq("id", eventId);

  if (error) throw error;
}