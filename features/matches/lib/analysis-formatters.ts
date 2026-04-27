export function getAnalysisTeamName(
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
  if (!teams) return "Hemma";
  if (Array.isArray(teams)) return teams[0]?.name ?? "Hemma";
  return teams.name;
}

export function shortenAnalysisLabel(label: string) {
  return label
    .replace("Etablerat anfall", "Etablerat")
    .replace("Spelvändning", "Spelvänd")
    .replace("Frislag", "Frislag")
    .replace("Straffslag", "Straff")
    .trim();
}

export function formatStrengthLabel(
  value: string | null | undefined
) {
  switch (value) {
    case "power_play":
      return "PP";
    case "box_play":
      return "BP";
    default:
      return "5v5";
  }
}