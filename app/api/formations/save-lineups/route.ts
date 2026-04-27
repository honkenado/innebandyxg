import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Inte inloggad" }, { status: 401 });
  }

  const body = await req.json();
  const teamId = body.teamId as string | undefined;
  const drafts = body.drafts as any[] | undefined;

  if (!teamId || !Array.isArray(drafts)) {
    return NextResponse.json(
      { error: "Saknar teamId eller uppställningar." },
      { status: 400 }
    );
  }

  for (const draft of drafts) {
    const filledSlots = (draft.slots ?? []).filter((slot: any) => slot.playerId);

    if (filledSlots.length === 0) {
      continue;
    }

    const { data: formation, error: formationError } = await supabase
      .from("formations")
      .insert({
        team_id: teamId,
        name: draft.name,
        type: draft.type ?? null,
        strength_state: draft.strengthState ?? null,
        description: null,
        sort_order: 0,
      })
      .select("id")
      .single();

    if (formationError) {
      return NextResponse.json(
        { error: formationError.message },
        { status: 500 }
      );
    }

    const rows = filledSlots.map((slot: any, index: number) => ({
      formation_id: formation.id,
      player_id: slot.playerId,
      role_key: slot.roleKey,
      x: slot.x,
      y: slot.y,
      sort_order: index,
    }));

    const { error: slotsError } = await supabase
      .from("formation_players")
      .insert(rows);

    if (slotsError) {
      return NextResponse.json(
        { error: slotsError.message },
        { status: 500 }
      );
    }
  }

  return NextResponse.json({ ok: true });
}