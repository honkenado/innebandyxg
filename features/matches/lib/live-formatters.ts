export function formatLiveFormationMeta(
  type: string | null,
  strengthState: string | null
) {
  const typeLabel =
    type === "powerplay"
      ? "PP"
      : type === "boxplay"
      ? "BP"
      : type === "custom"
      ? "Egen"
      : "Standard";

  const stateLabel =
    strengthState === "5v5"
      ? "5 mot 5"
      : strengthState === "5v4"
      ? "5 mot 4"
      : strengthState === "4v5"
      ? "4 mot 5"
      : strengthState === "6v5"
      ? "6 mot 5"
      : strengthState === "empty_net"
      ? "Tom bur"
      : "Ej satt";

  return `${typeLabel} · ${stateLabel}`;
}
export function truncateFormationName(
  value: string,
  max = 14
) {
  if (value.length <= max) return value;
  return `${value.slice(0, max)}...`;
}