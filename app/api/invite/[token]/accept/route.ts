import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/login?next=${encodeURIComponent(`/invite/${token}`)}`);
  }

  const { data: invite, error } = await supabaseAdmin
    .from("team_invites")
    .select("id, team_id, email, role, accepted_at, expires_at")
    .eq("token", token)
    .single();

  if (error || !invite) {
    redirect(`/invite/${token}?error=not-found`);
  }

  if (invite.accepted_at) {
    redirect("/dashboard");
  }

  if (new Date(invite.expires_at).getTime() < Date.now()) {
    redirect(`/invite/${token}?error=expired`);
  }

  const { data: profile } = await supabaseAdmin
    .from("profiles")
    .select("id, email")
    .eq("id", user.id)
    .single();

  if (!profile) {
    redirect(`/invite/${token}?error=no-profile`);
  }

  if (profile.email?.toLowerCase() !== invite.email.toLowerCase()) {
    redirect(`/invite/${token}?error=email-mismatch`);
  }

  await supabaseAdmin.from("team_members").upsert(
    {
      team_id: invite.team_id,
      user_id: user.id,
      role: invite.role,
    },
    {
      onConflict: "team_id,user_id",
    }
  );

  await supabaseAdmin
    .from("team_invites")
    .update({ accepted_at: new Date().toISOString() })
    .eq("id", invite.id);

  redirect(`/teams/${invite.team_id}`);
}