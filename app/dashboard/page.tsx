import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import LogoutButton from "@/components/auth/LogoutButton";
import RecentMatchesList from "@/components/dashboard/RecentMatchesList";
import {
  formatTeamRole,
  getTeamRoleBadgeClass,
  type TeamRole,
} from "@/lib/team-role";
import {
  canManageMatches,
  canManageTeams,
  canViewAnalysis,
  getAuthContext,
  type AuthContext,
} from "@/lib/auth-role";

type Team = {
  id: string;
  name: string;
  club_name: string | null;
  created_at: string;
};
type TeamMembership = {
  role: TeamRole;
  teams:
    | {
        id: string;
        name: string;
        club_name: string | null;
        created_at: string;
      }
    | {
        id: string;
        name: string;
        club_name: string | null;
        created_at: string;
      }[]
    | null;
};

type RecentMatch = {
  id: string;
  team_id: string;
  opponent_name: string;
  match_date: string | null;
  created_at: string;
  logging_mode: "simple" | "full" | null;
  teams:
    | {
        name: string;
      }
    | {
        name: string;
      }[]
    | null;
};

type DashboardPageProps = {
  searchParams: Promise<{
    as?: string;
  }>;
};

export default async function DashboardPage({ searchParams }: DashboardPageProps) {
  const params = await searchParams;
  const realAuth = await getAuthContext();
  const auth = applyRolePreview(realAuth, params.as);

  const canCreateTeams = canManageTeams(auth);
  const canCreateMatches = canManageMatches(auth);
  const canOpenAnalysis = canViewAnalysis(auth);
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  let teamsQuery = supabase
  .from("teams")
  .select("id, name, club_name, created_at, organization_id")
  .order("created_at", { ascending: false });

if (!auth?.isSuperadmin && auth?.organization?.id) {
  teamsQuery = teamsQuery.eq("organization_id", auth.organization.id);
}

const { data: teams, error } = await teamsQuery;

if (error) {
  console.error("Kunde inte hämta lag:", error);
}

  const safeTeams = (teams ?? []) as Team[];
  const { data: memberships } = await supabase
  .from("team_members")
  .select(`
    role,
    teams (
      id,
      name,
      club_name,
      created_at
    )
  `)
  .eq("user_id", user.id);

const safeMemberships = (memberships ?? []) as TeamMembership[];
  const teamIds = safeTeams.map((team) => team.id);

  const { data: recentMatches, error: recentMatchesError } =
    teamIds.length === 0
      ? { data: [], error: null }
      : await supabase
          .from("matches")
          .select(
  `
    id,
    team_id,
    opponent_name,
    match_date,
    created_at,
    logging_mode,
    teams (
      name
    )
  `
)
          .in("team_id", teamIds)
          .order("created_at", { ascending: false })
          .limit(3);

  if (recentMatchesError) {
    console.error("Kunde inte hämta senaste matcher:", recentMatchesError);
  }

  const safeRecentMatches = (recentMatches ?? []) as RecentMatch[];

  return (
    <main className="min-h-screen text-white">
      <div className="mx-auto max-w-6xl px-6 py-10">
        <section className="fb-card p-6 md:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-white/40">
                Dashboard
              </p>
              <h1 className="mt-2 text-3xl font-semibold md:text-4xl">
                Välkommen tillbaka
              </h1>
              <p className="mt-3 text-base fb-muted">Inloggad som {user.email}</p>
              <div className="mt-2 flex flex-wrap gap-2 text-xs">
  <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-white/70">
    Förening: {auth?.organization?.name ?? "Ingen"}
  </span>

  <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-white/70">
    Roll: {auth?.organizationRole ?? "Ingen"}
  </span>

  {auth?.isSuperadmin ? (
    <span className="rounded-full border border-cyan-300/20 bg-cyan-400/10 px-3 py-1 text-cyan-100">
      Superadmin
    </span>
  ) : null}
</div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link href="/teams/new" className="fb-btn fb-btn-primary text-sm">
                Skapa lag
              </Link>
              <LogoutButton />
            </div>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {canCreateTeams ? (
  <QuickCard
    href="/teams/new"
    title="Nytt lag"
    text="Skapa ett lag och börja bygga trupp, matcher och analys."
    badgeClass="fb-badge-blue"
    glowClass="shadow-[var(--fb-shadow-blue)]"
  />
) : null}

            {canCreateMatches ? (
  <QuickCard
    href="/matches/new"
    title="Ny match"
    text="Skapa ny match direkt och förbered live-loggningen."
    badgeClass="fb-badge-orange"
    glowClass="shadow-[var(--fb-shadow-orange)]"
  />
) : null}

            <QuickCard
              href={safeTeams[0] ? `/teams/${safeTeams[0].id}` : "/teams/new"}
              title="Mina lag"
              text="Öppna dina lag och fortsätt där du slutade."
              badgeClass="fb-badge-home"
              glowClass="shadow-[var(--fb-shadow-lime)]"
            />

            {canOpenAnalysis ? (
  <QuickCard
    href="/analysis"
    title="Analyscenter"
    text="Se säsongsdata, xG-trender, shot maps och samlad matchanalys."
    badgeClass="fb-badge-blue"
    glowClass="shadow-[var(--fb-shadow-blue)]"
  />
) : null}
          </div>
        </section>

        <section className="mt-8">
  <div className="mb-4 flex items-center justify-between gap-3">
    <div>
      <h2 className="text-xl font-semibold">Mina lag</h2>
      <p className="mt-1 text-sm fb-muted">
        Alla lag du är kopplad till.
      </p>
    </div>

    <span className="fb-badge fb-badge-blue">
      {safeMemberships.length} lag
    </span>
  </div>

  {safeMemberships.length === 0 ? (
    <div className="fb-card p-6">
      <p className="text-white/75">Du är inte kopplad till något lag ännu.</p>
      <Link href="/join-team" className="fb-btn fb-btn-primary mt-4 text-sm">
        Gå med i lag
      </Link>
    </div>
  ) : (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {safeMemberships.map((membership) => {
        const team = Array.isArray(membership.teams)
          ? membership.teams[0]
          : membership.teams;

        if (!team) return null;

        return (
          <Link
            key={team.id}
            href={`/teams/${team.id}`}
            className="fb-panel block p-5 transition hover:-translate-y-0.5 hover:brightness-105"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold text-white">
                  {team.name}
                </h3>
                <p className="mt-1 text-sm fb-muted">
                  {team.club_name || "Ingen klubb angiven"}
                </p>
              </div>

              <span className={`fb-badge ${getTeamRoleBadgeClass(membership.role)}`}>
  {formatTeamRole(membership.role)}
</span>
            </div>

            <p className="mt-4 text-sm font-semibold text-white/85">
              Öppna lag →
            </p>
          </Link>
        );
      })}
    </div>
  )}
</section>

        <section className="mt-10">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold">Senaste matcher</h2>
              <p className="mt-1 text-sm fb-muted">
                Hoppa direkt tillbaka till match, live eller analys.
              </p>
            </div>

            <span className="fb-badge fb-badge-blue">
              {safeRecentMatches.length} matcher
            </span>
          </div>

          {safeRecentMatches.length === 0 ? (
            <div className="fb-card p-6">
              <p className="text-white/75">Inga matcher skapade ännu.</p>
              <Link
                href="/matches/new"
                className="fb-btn fb-btn-primary mt-4 text-sm"
              >
                Skapa din första match
              </Link>
            </div>
          ) : (
            <RecentMatchesList matches={safeRecentMatches} />
          )}
        </section>
      </div>
    </main>
  );
}

function QuickCard({
  href,
  title,
  text,
  badgeClass,
  glowClass,
}: {
  href: string;
  title: string;
  text: string;
  badgeClass: string;
  glowClass: string;
}) {
  return (
    <Link
      href={href}
      className={`fb-panel block p-5 transition hover:-translate-y-0.5 hover:brightness-105 ${glowClass}`}
    >
      <span className={`fb-badge ${badgeClass}`}>{title}</span>
      <h2 className="mt-4 text-lg font-semibold text-white">{title}</h2>
      <p className="mt-2 text-sm fb-muted">{text}</p>
      <p className="mt-4 text-sm font-semibold text-white/85">Öppna →</p>
    </Link>
  );
}

function getMatchTeamName(
  teams:
    | {
        name: string;
      }
    | {
        name: string;
      }[]
    | null
    | undefined
) {
  if (!teams) return "Lag";
  if (Array.isArray(teams)) return teams[0]?.name ?? "Lag";
  return teams.name;
}

function formatMatchDate(date: string | null | undefined) {
  if (!date) return null;

  try {
    return new Date(date).toLocaleDateString("sv-SE", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return null;
  }
}
function applyRolePreview(
  auth: AuthContext | null,
  role: string | undefined
): AuthContext | null {
  if (!auth) return null;

  // Bara superadmin får använda preview.
  if (!auth.isSuperadmin) return auth;

  if (!role) return auth;

  if (role === "superadmin") {
    return {
      ...auth,
      globalRole: "superadmin",
      isSuperadmin: true,
      organizationRole: auth.organizationRole,
    };
  }

  if (role === "user") {
    return {
      ...auth,
      globalRole: "user",
      isSuperadmin: false,
      organizationRole: null,
    };
  }

  if (
    role === "admin" ||
    role === "coach" ||
    role === "viewer" ||
    role === "player"
  ) {
    return {
      ...auth,
      globalRole: "user",
      isSuperadmin: false,
      organizationRole: role,
    };
  }

  return auth;
}