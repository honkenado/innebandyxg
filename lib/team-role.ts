export type TeamRole = "admin" | "coach" | "viewer" | "player";

export function formatTeamRole(role: TeamRole) {
  if (role === "admin") return "Admin";
  if (role === "coach") return "Tränare";
  if (role === "viewer") return "Läsare";
  return "Spelare";
}

export function getTeamRoleBadgeClass(role: TeamRole) {
  if (role === "admin") return "fb-badge-blue";
  if (role === "coach") return "fb-badge-home";
  if (role === "viewer") return "fb-badge-away";
  return "fb-badge-orange";
}