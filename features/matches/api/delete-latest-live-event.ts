import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  ShotEventRow,
  SituationEventRow,
} from "@/app/matches/[id]/live/lib/live-types";

export async function deleteLatestLiveEvent(
  supabase: SupabaseClient,
  events: SituationEventRow[],
  shots: ShotEventRow[]
) {
  const latest = events[0];

  if (!latest) return;

  const linkedShots = shots
    .filter((shot) => shot.situation_event_id === latest.id)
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
    .eq("id", latest.id);

  if (error) throw error;
}