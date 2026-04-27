import { createClient } from "@/lib/supabase/server";

export type GlobalRole = "superadmin" | "user";
export type OrganizationRole = "admin" | "coach" | "viewer" | "player";

export type AuthContext = {
  userId: string;
  email: string | null;
  globalRole: GlobalRole;
  isSuperadmin: boolean;
  organization: {
    id: string;
    name: string;
    slug: string | null;
    subscriptionTier: string;
    maxTeams: number;
    maxMatches: number;
    hasUnlimitedTeams: boolean;
    hasUnlimitedMatches: boolean;
  } | null;
  organizationRole: OrganizationRole | null;
};

type ProfileRow = {
  id: string;
  email: string | null;
  global_role: GlobalRole | null;
};

type OrganizationMemberRow = {
  role: OrganizationRole;
  organizations:
    | {
        id: string;
        name: string;
        slug: string | null;
        subscription_tier: string;
        max_teams: number;
        max_matches: number;
        has_unlimited_teams: boolean;
        has_unlimited_matches: boolean;
      }
    | {
        id: string;
        name: string;
        slug: string | null;
        subscription_tier: string;
        max_teams: number;
        max_matches: number;
        has_unlimited_teams: boolean;
        has_unlimited_matches: boolean;
      }[]
    | null;
};

export async function getAuthContext(): Promise<AuthContext | null> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, email, global_role")
    .eq("id", user.id)
    .maybeSingle<ProfileRow>();

  const globalRole: GlobalRole = profile?.global_role ?? "user";

  const { data: membership } = await supabase
    .from("organization_members")
    .select(
      `
      role,
      organizations (
        id,
        name,
        slug,
        subscription_tier,
        max_teams,
        max_matches,
        has_unlimited_teams,
        has_unlimited_matches
      )
    `
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle<OrganizationMemberRow>();

  const organization = normalizeOrganization(membership?.organizations ?? null);

  return {
    userId: user.id,
    email: profile?.email ?? user.email ?? null,
    globalRole,
    isSuperadmin: globalRole === "superadmin",
    organization,
    organizationRole: membership?.role ?? null,
  };
}

function normalizeOrganization(
  organization: OrganizationMemberRow["organizations"]
): AuthContext["organization"] {
  if (!organization) return null;

  const row = Array.isArray(organization) ? organization[0] : organization;

  if (!row) return null;

  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    subscriptionTier: row.subscription_tier,
    maxTeams: row.max_teams,
    maxMatches: row.max_matches,
    hasUnlimitedTeams: row.has_unlimited_teams,
    hasUnlimitedMatches: row.has_unlimited_matches,
  };
}

export function canViewAnalysis(auth: AuthContext | null) {
  if (!auth) return false;
  if (auth.isSuperadmin) return true;

  return (
    auth.organizationRole === "admin" ||
    auth.organizationRole === "coach" ||
    auth.organizationRole === "viewer" ||
    auth.organizationRole === "player"
  );
}

export function canManageTeams(auth: AuthContext | null) {
  if (!auth) return false;
  if (auth.isSuperadmin) return true;

  return auth.organizationRole === "admin";
}

export function canManagePlayers(auth: AuthContext | null) {
  if (!auth) return false;
  if (auth.isSuperadmin) return true;

  return auth.organizationRole === "admin" || auth.organizationRole === "coach";
}

export function canManageMatches(auth: AuthContext | null) {
  if (!auth) return false;
  if (auth.isSuperadmin) return true;

  return auth.organizationRole === "admin" || auth.organizationRole === "coach";
}

export function canManageOrganizationUsers(auth: AuthContext | null) {
  if (!auth) return false;
  if (auth.isSuperadmin) return true;

  return auth.organizationRole === "admin";
}

export function canAccessSuperadmin(auth: AuthContext | null) {
  return auth?.isSuperadmin === true;
}