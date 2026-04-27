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

export function shortenLabel(label: string) {
  const normalized = label.toLowerCase().trim();

  if (normalized.includes("power play") || normalized === "pp") {
    return "PP";
  }

  if (normalized.includes("straff")) {
    return "Straff";
  }

  if (
    normalized.includes("spelvänd") ||
    normalized.includes("spelvand") ||
    normalized.includes("omställ") ||
    normalized.includes("omstall") ||
    normalized.includes("kontring") ||
    normalized.includes("3v2")
  ) {
    return "Omställning";
  }

  if (
    normalized.includes("uppspel") ||
    normalized.includes("etablerat") ||
    normalized.includes("central yta") ||
    normalized.includes("clear path")
  ) {
    return "Central yta";
  }

  if (
    normalized.includes("lågkvalitativ") ||
    normalized.includes("lagkvalitativ") ||
    normalized.includes("slask") ||
    normalized.includes("utsida") ||
    normalized.includes("dålig vinkel") ||
    normalized.includes("dalig vinkel")
  ) {
    return "Lågprocentare";
  }

  return label;
}