import type { SupabaseClient } from "@supabase/supabase-js";

export async function deleteShotEvent(
  supabase: SupabaseClient,
  shotId: string
) {
  const { error } = await supabase
    .from("shot_events")
    .delete()
    .eq("id", shotId);

  if (error) throw error;
}