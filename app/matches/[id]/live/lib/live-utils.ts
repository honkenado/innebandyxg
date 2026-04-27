import type { CompactSituationType, SituationTypeRow } from "./live-types";

export function compactTypesForTeam(
  _teamSide: "home" | "away",
  situationTypes: SituationTypeRow[],
  state: "even_strength" | "power_play" | "box_play"
): CompactSituationType[] {
  if (state === "power_play") {
    return [];
  }

  if (state === "box_play") {
    return situationTypes
      .filter((type) => type.key !== "power_play")
      .map((type) => ({
        ...type,
        shortLabel: shortenLabel(type.label),
      }));
  }

  return situationTypes.map((type) => ({
    ...type,
    shortLabel: shortenLabel(type.label),
  }));
}

export function dedupeSituationRows(
  homeTypes: CompactSituationType[],
  awayTypes: CompactSituationType[]
) {
  const map = new Map<
    string,
    {
      key: string;
      label: string;
      xg: number;
      homeType?: CompactSituationType;
      awayType?: CompactSituationType;
    }
  >();

  for (const type of homeTypes) {
    const existing = map.get(type.key);
    map.set(type.key, {
      key: type.key,
      label: existing?.label ?? type.shortLabel,
      xg: existing?.xg ?? type.xg_value,
      homeType: type,
      awayType: existing?.awayType,
    });
  }

  for (const type of awayTypes) {
    const existing = map.get(type.key);
    map.set(type.key, {
      key: type.key,
      label: existing?.label ?? type.shortLabel,
      xg: existing?.xg ?? type.xg_value,
      homeType: existing?.homeType,
      awayType: type,
    });
  }

  return Array.from(map.values());
}


export function shortenLabel(label: string) {
  switch (label.toLowerCase()) {
    case "power play":
    case "pp":
      return "PP";
    case "straff":
      return "Straff";
    case "spelvändning":
    case "omställning":
    case "3v2 kontring":
      return "Omställning";
    case "uppspel / etablerat anfall":
    case "etablerat":
    case "bollhållare i central yta med clear path mot mål":
      return "Central yta";
    case "lågkvalitativ chans":
    case "slask":
    case "skott på mål i situation som aldrig uppfyllde övriga kriterier":
      return "Lågprocentare";
    default:
      return label;
  }
}

export function getSituationLabel(
  key: string,
  types: Array<{
    key: string;
    label: string;
  }>
) {
  const found = types.find((type) => type.key === key);
  return found?.label ?? key;
}

export function isTransitionSituation(type: { key: string; label: string }) {
  const normalized = `${type.key} ${type.label}`.toLowerCase();

  return (
    normalized.includes("spelvänd") ||
    normalized.includes("spelvand") ||
    normalized.includes("omställ") ||
    normalized.includes("omstall") ||
    normalized.includes("transition") ||
    normalized.includes("kontring") ||
    normalized.includes("3v2")
  );
}

export function formatStrengthState(
  state: "even_strength" | "power_play" | "box_play"
) {
  switch (state) {
    case "power_play":
      return "PP";
    case "box_play":
      return "BP";
    default:
      return "5v5";
  }
}