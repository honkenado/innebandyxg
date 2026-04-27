import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { sendTeamInviteEmail } from "@/lib/email";
import { formatTeamRole } from "@/lib/team-role";

const ALLOWED_ROLES = ["admin", "coach", "viewer", "player"] as const;

export async function POST(req: Request) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Inte inloggad." }, { status: 401 });
  }

  const body = await req.json();

  const teamId = String(body.teamId ?? "");
  const email = String(body.email ?? "").trim().toLowerCase();
  const role = String(body.role ?? "player");

  if (!teamId || !email) {
    return NextResponse.json(
      { error: "Lag och e-post krävs." },
      { status: 400 }
    );
  }

  if (!ALLOWED_ROLES.includes(role as any)) {
    return NextResponse.json({ error: "Ogiltig roll." }, { status: 400 });
  }

  const { data: myMembership } = await supabase
    .from("team_members")
    .select("role")
    .eq("team_id", teamId)
    .eq("user_id", user.id)
    .single();

  if (!myMembership || !["admin", "coach"].includes(myMembership.role)) {
    return NextResponse.json(
      { error: "Du har inte behörighet att lägga till medlemmar." },
      { status: 403 }
    );
  }

  if (myMembership.role === "coach" && role === "admin") {
    return NextResponse.json(
      { error: "Tränare kan inte lägga till admins." },
      { status: 403 }
    );
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, email")
    .eq("email", email)
    .maybeSingle();

  if (profile) {
    const { error: insertError } = await supabase.from("team_members").insert({
      team_id: teamId,
      user_id: profile.id,
      role,
    });

    if (insertError) {
      if (insertError.code === "23505") {
        return NextResponse.json(
          { message: "Användaren är redan kopplad till laget." },
          { status: 200 }
        );
      }

      return NextResponse.json({ error: insertError.message }, { status: 500 });
    }

    return NextResponse.json({ message: "Medlem tillagd." });
  }

  const { data: invite, error: inviteError } = await supabaseAdmin
    .from("team_invites")
    .insert({
      team_id: teamId,
      email,
      role,
      invited_by: user.id,
    })
    .select("token")
    .single();

  if (inviteError) {
    if (inviteError.code === "23505") {
      return NextResponse.json(
        { message: "Det finns redan en inbjudan till den e-posten." },
        { status: 200 }
      );
    }

    return NextResponse.json({ error: inviteError.message }, { status: 500 });
  }
  const { data: team } = await supabaseAdmin
  .from("teams")
  .select("name")
  .eq("id", teamId)
  .single();

const origin = req.headers.get("origin") ?? "http://localhost:3000";
const inviteUrl = `${origin}/invite/${invite.token}`;

await sendTeamInviteEmail({
  to: email,
  inviteUrl,
  teamName: team?.name ?? "ditt lag",
  roleLabel: formatTeamRole(role as any),
});

 return NextResponse.json({
  message: "Inbjudan skapad och skickad via e-post.",
  inviteUrl: `/invite/${invite.token}`,
});
}