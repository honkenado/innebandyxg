export type MatchStrengthStateType =
  | "even_strength"
  | "power_play"
  | "box_play"
  | "four_on_four";

export function formatStrengthState(
  state: MatchStrengthStateType | string | null | undefined
) {
  switch (state) {
    case "power_play":
      return "PP";
    case "box_play":
      return "BP";
    case "four_on_four":
      return "4v4";
    case "even_strength":
    default:
      return "5v5";
  }
}