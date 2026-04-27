import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function DELETE(_req: Request, { params }: RouteContext) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Inte inloggad" }, { status: 401 });
  }

  const tables = [
    "shot_events",
    "situation_events",
    "match_strength_states",
    "match_formation_players",
    "match_formations",
    "match_players",
  ];

  for (const table of tables) {
    const { error } = await supabase.from(table).delete().eq("match_id", id);

    if (error) {
      return NextResponse.json(
        { error: `Kunde inte radera från ${table}: ${error.message}` },
        { status: 500 }
      );
    }
  }

  const { error: matchError } = await supabase
    .from("matches")
    .delete()
    .eq("id", id);

  if (matchError) {
    return NextResponse.json(
      { error: matchError.message },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}