type LiveMatchFormation = {
  id: string;
  label: string | null;
  is_active: boolean;
  formation_id: string | null;
  formation_name: string | null;
  formation_type: string | null;
  strength_state: string | null;
};

export type FormationMode =
  | "standard"
  | "powerplay"
  | "boxplay"
  | "four_vs_four";

export function getLiveFormationMode(
  homeState: string,
  awayState: string
): FormationMode {
  if (homeState === "four_on_four" || awayState === "four_on_four") {
    return "four_vs_four";
  }

  if (homeState === "power_play") {
    return "powerplay";
  }

  if (homeState === "box_play" || awayState === "power_play") {
    return "boxplay";
  }

  return "standard";
}

export function shouldShowFormationForMode(
  formation: LiveMatchFormation,
  mode: FormationMode
) {
  if (mode === "powerplay") {
    return (
      formation.formation_type === "powerplay" ||
      formation.strength_state === "5v4"
    );
  }

  if (mode === "boxplay") {
    return (
      formation.formation_type === "boxplay" ||
      formation.strength_state === "4v5"
    );
  }

  if (mode === "four_vs_four") {
    return (
      formation.formation_type === "standard" ||
      formation.formation_type === "custom" ||
      formation.strength_state === "5v5"
    );
  }

  return (
    formation.formation_type === "standard" ||
    formation.formation_type === "custom" ||
    formation.strength_state === "5v5"
  );
}
export function getFirstFormationForMode(
  formations: LiveMatchFormation[],
  homeState: string,
  awayState: string
) {
  const mode = getLiveFormationMode(homeState, awayState);

  return formations.find((formation) =>
    shouldShowFormationForMode(formation, mode)
  );
}