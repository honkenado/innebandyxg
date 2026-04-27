import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const formData = await req.formData();
  const teamCode = String(formData.get("teamCode") ?? "").trim();

  if (!teamCode) {
    redirect("/join-team?error=Ange%20en%20lagkod.");
  }

  const { data: team, error: teamError } = await supabase
    .from("teams")
    .select("id, name")
    .eq("team_code", teamCode)
    .single();

  if (teamError || !team) {
    redirect("/join-team?error=Kunde%20inte%20hitta%20något%20lag%20med%20den%20koden.");
  }

  const { error: insertError } = await supabase.from("team_members").insert({
    team_id: team.id,
    user_id: user.id,
    role: "player",
  });

  if (insertError) {
    if (insertError.code === "23505") {
      redirect(`/join-team?success=Du%20är%20redan%20med%20i%20${encodeURIComponent(team.name)}.`);
    }

    redirect(`/join-team?error=${encodeURIComponent(insertError.message)}`);
  }

  redirect(`/teams/${team.id}`);
}