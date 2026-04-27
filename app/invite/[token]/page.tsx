import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import {
  formatTeamRole,
  getTeamRoleBadgeClass,
  type TeamRole,
} from "@/lib/team-role";

type PageProps = {
  params: Promise<{
    token: string;
  }>;
};

type InviteRow = {
  id: string;
  email: string;
  role: TeamRole;
  accepted_at: string | null;
  expires_at: string;
  teams:
    | {
        id: string;
        name: string;
        club_name: string | null;
      }
    | {
        id: string;
        name: string;
        club_name: string | null;
      }[]
    | null;
};

export default async function InvitePage({ params }: PageProps) {
  const { token } = await params;
  const supabase = await createClient();

  const { data: invite, error } = await supabaseAdmin
    .from("team_invites")
    .select(
      `
      id,
      email,
      role,
      accepted_at,
      expires_at,
      teams (
        id,
        name,
        club_name
      )
    `
    )
    .eq("token", token)
    .single();

  if (error || !invite) {
    return (
      <InviteShell>
        <InviteMessage
          title="Inbjudan hittades inte"
          text="Länken är felaktig eller har tagits bort."
        />
      </InviteShell>
    );
  }

  const safeInvite = invite as InviteRow;
  const team = Array.isArray(safeInvite.teams)
    ? safeInvite.teams[0]
    : safeInvite.teams;

  if (!team) {
    return (
      <InviteShell>
        <InviteMessage
          title="Laget kunde inte hittas"
          text="Inbjudan finns, men laget verkar saknas."
        />
      </InviteShell>
    );
  }

  if (safeInvite.accepted_at) {
    return (
      <InviteShell>
        <InviteMessage
          title="Inbjudan är redan använd"
          text="Den här inbjudan har redan accepterats."
        />
      </InviteShell>
    );
  }

  const isExpired = new Date(safeInvite.expires_at).getTime() < Date.now();

  if (isExpired) {
    return (
      <InviteShell>
        <InviteMessage
          title="Inbjudan har gått ut"
          text="Be en admin eller tränare skapa en ny inbjudan."
        />
      </InviteShell>
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const next = `/invite/${token}`;

  if (!user) {
    return (
      <InviteShell>
        <p className="text-xs uppercase tracking-[0.2em] text-white/40">
          Laginbjudan
        </p>

        <h1 className="mt-2 text-3xl font-semibold text-white">
          Du är inbjuden till {team.name}
        </h1>

        <p className="mt-3 text-sm fb-muted">
          Logga in eller skapa konto med e-postadressen{" "}
          <span className="font-semibold text-white/85">{safeInvite.email}</span>{" "}
          för att acceptera inbjudan.
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          <span className={`fb-badge ${getTeamRoleBadgeClass(safeInvite.role)}`}>
            {formatTeamRole(safeInvite.role)}
          </span>

          {team.club_name ? (
            <span className="fb-badge fb-badge-blue">{team.club_name}</span>
          ) : null}
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href={`/login?next=${encodeURIComponent(next)}`}
            className="fb-btn fb-btn-primary"
          >
            Logga in
          </Link>

          <Link
            href={`/register?next=${encodeURIComponent(next)}`}
            className="fb-btn fb-btn-ghost"
          >
            Skapa konto
          </Link>
        </div>
      </InviteShell>
    );
  }

  return (
    <InviteShell>
      <p className="text-xs uppercase tracking-[0.2em] text-white/40">
        Laginbjudan
      </p>

      <h1 className="mt-2 text-3xl font-semibold text-white">
        Gå med i {team.name}
      </h1>

      <p className="mt-3 text-sm fb-muted">
        Du kommer kopplas till laget som{" "}
        <span className="font-semibold text-white">
          {formatTeamRole(safeInvite.role)}
        </span>
        .
      </p>

      <div className="mt-5 flex flex-wrap gap-2">
        <span className={`fb-badge ${getTeamRoleBadgeClass(safeInvite.role)}`}>
          {formatTeamRole(safeInvite.role)}
        </span>

        {team.club_name ? (
          <span className="fb-badge fb-badge-blue">{team.club_name}</span>
        ) : null}
      </div>

      <form action={`/api/invite/${token}/accept`} method="post" className="mt-8">
        <button type="submit" className="fb-btn fb-btn-primary">
          Acceptera inbjudan
        </button>
      </form>
    </InviteShell>
  );
}

function InviteShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-screen text-white">
      <div className="mx-auto flex min-h-screen max-w-xl items-center px-4 py-10">
        <section className="fb-card w-full p-6 md:p-8">{children}</section>
      </div>
    </main>
  );
}

function InviteMessage({ title, text }: { title: string; text: string }) {
  return (
    <>
      <p className="text-xs uppercase tracking-[0.2em] text-white/40">
        Laginbjudan
      </p>

      <h1 className="mt-2 text-3xl font-semibold text-white">{title}</h1>

      <p className="mt-3 text-sm fb-muted">{text}</p>

      <Link href="/" className="fb-btn fb-btn-primary mt-8">
        Till startsidan
      </Link>
    </>
  );
}