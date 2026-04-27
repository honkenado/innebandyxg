import {
  FormationPlayer,
  FormationSlot,
  FormationType,
  StrengthState,
} from "@/features/formations/types/formations";

export function getFormationTypeLabel(type: FormationType) {
  switch (type) {
    case "standard":
      return "Standard";
    case "powerplay":
      return "Powerplay";
    case "boxplay":
      return "Boxplay";
    case "custom":
      return "Egen";
    default:
      return "Formation";
  }
}

export function getStrengthStateLabel(strengthState: StrengthState | null) {
  switch (strengthState) {
    case "5v5":
      return "5 mot 5";
    case "5v4":
      return "5 mot 4";
    case "4v5":
      return "4 mot 5";
    case "6v5":
      return "6 mot 5";
    case "empty_net":
      return "Tom bur";
    default:
      return "Ej satt";
  }
}

export function clampFormationCoordinate(value: number) {
  return Math.min(94, Math.max(6, Math.round(value)));
}

export function getPlayerName(
  players: FormationPlayer[],
  playerId: string | null
) {
  if (!playerId) return null;
  return players.find((player) => player.id === playerId)?.display_name ?? null;
}

export function getPlayerNumber(
  players: FormationPlayer[],
  playerId: string | null
) {
  if (!playerId) return null;
  return players.find((player) => player.id === playerId)?.jersey_number ?? null;
}

export function sortFormationSlots(slots: FormationSlot[]) {
  return [...slots].sort((a, b) => a.sortOrder - b.sortOrder);
}
export function getFormationRoleShortLabel(roleKey: string) {
  switch (roleKey) {
    case "left_defender":
      return "VB";
    case "right_defender":
      return "HB";
    case "left_forward":
      return "VF";
    case "center":
      return "C";
    case "right_forward":
      return "HF";
    case "point":
      return "Point";
    case "left_flank":
      return "VK";
    case "right_flank":
      return "HK";
    case "bumper":
      return "Bumper";
    case "net_front":
      return "Mål";
    case "left_top":
      return "VT";
    case "right_top":
      return "HT";
    case "left_low":
      return "VL";
    case "right_low":
      return "HL";
    default:
      return roleKey.replaceAll("_", " ");
  }
}

export function getFormationRoleFullLabel(roleKey: string) {
  switch (roleKey) {
    case "left_defender":
      return "Vänster back";
    case "right_defender":
      return "Höger back";
    case "left_forward":
      return "Vänster forward";
    case "center":
      return "Center";
    case "right_forward":
      return "Höger forward";
    case "point":
      return "Point";
    case "left_flank":
      return "Vänster kant";
    case "right_flank":
      return "Höger kant";
    case "bumper":
      return "Bumper";
    case "net_front":
      return "Framför mål";
    case "left_top":
      return "Vänster topp";
    case "right_top":
      return "Höger topp";
    case "left_low":
      return "Vänster låg";
    case "right_low":
      return "Höger låg";
    default:
      return roleKey.replaceAll("_", " ");
  }
}