import { createClient } from "@/lib/supabase/server";
import {
  formatTeamRole,
  getTeamRoleBadgeClass,
  type TeamRole,
} from "@/lib/team-role";
import AddTeamMemberForm from "@/components/teams/AddTeamMemberForm";

type TeamMemberRow = {
  role: TeamRole;
  created_at: string;
  profiles:
    | {
        email: string | null;
        full_name: string | null;
      }
    | {
        email: string | null;
        full_name: string | null;
      }[]
    | null;
};

type Props = {
  teamId: string;
};

export default async function TeamMembersPanel({ teamId }: Props) {
  const supabase = await createClient();

  const { data: members, error } = await supabase
    .from("team_members")
    .select(
      `
      role,
      created_at,
      profiles (
        email,
        full_name
      )
    `
    )
    .eq("team_id", teamId)
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Kunde inte hämta lagmedlemmar:", error);
  }

  const safeMembers = (members ?? []) as TeamMemberRow[];

  return (
    <section className="fb-card p-5 md:p-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-white/40">
            Medlemmar
          </p>
          <h2 className="mt-2 text-xl font-semibold text-white">
            Lagets användare
          </h2>
        </div>

        <span className="fb-badge fb-badge-blue">
          {safeMembers.length} st
        </span>
      </div>

      {safeMembers.length === 0 ? (
        <div className="mt-5 rounded-[20px] border border-white/10 bg-white/[0.035] p-4">
          <p className="text-sm text-white/70">
            Inga användare är kopplade till laget ännu.
          </p>
        </div>
      ) : (
        <div className="mt-5 grid gap-3">
          {safeMembers.map((member) => {
            const profile = Array.isArray(member.profiles)
              ? member.profiles[0]
              : member.profiles;

            const displayName =
              profile?.full_name || profile?.email || "Okänd användare";

            return (
              <div
                key={`${displayName}-${member.created_at}`}
                className="flex items-center justify-between gap-3 rounded-[20px] border border-white/10 bg-white/[0.035] px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-white">
                    {displayName}
                  </p>

                  {profile?.email ? (
                    <p className="mt-0.5 truncate text-xs text-white/45">
                      {profile.email}
                    </p>
                  ) : null}
                </div>

                <span
                  className={`fb-badge shrink-0 ${getTeamRoleBadgeClass(
                    member.role
                  )}`}
                >
                  {formatTeamRole(member.role)}
                </span>
              </div>
            );
          })}
        </div>
      )}
      <AddTeamMemberForm teamId={teamId} />
    </section>
  );
}