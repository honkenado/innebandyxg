export function getTeamName(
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
  if (!teams) return null;
  if (Array.isArray(teams)) return teams[0]?.name ?? null;
  return teams.name;
}

export function truncateTeam(name: string, max = 12) {
  if (name.length <= max) return name;
  return `${name.slice(0, max)}...`;
}