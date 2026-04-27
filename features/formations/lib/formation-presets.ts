import {
  FormationSlot,
  FormationType,
  StrengthState,
} from "@/features/formations/types/formations";

export const FORMATION_TYPE_OPTIONS: Array<{
  value: FormationType;
  label: string;
  description: string;
}> = [
  {
    value: "standard",
    label: "Standardfemma",
    description: "Fem mot fem, normal uppställning.",
  },
  {
    value: "powerplay",
    label: "Powerplay",
    description: "PP1, PP2 eller annan numerär övervikt.",
  },
  {
    value: "boxplay",
    label: "Boxplay",
    description: "Boxplay-enhet vid numerärt underläge.",
  },
  {
    value: "custom",
    label: "Egen variant",
    description: "Fri uppställning för specialfall.",
  },
];

export const STRENGTH_STATE_OPTIONS: Array<{
  value: StrengthState;
  label: string;
}> = [
  { value: "5v5", label: "5 mot 5" },
  { value: "5v4", label: "5 mot 4" },
  { value: "4v5", label: "4 mot 5" },
  { value: "6v5", label: "6 mot 5" },
  { value: "empty_net", label: "Tom bur" },
];

export function createDefaultFormationSlots(
  type: FormationType = "standard"
): FormationSlot[] {

  if (type === "boxplay") {
  return [
    createSlot("top", "Topp", 50, 24, 0),
    createSlot("left_mid", "Vänster", 34, 50, 1),
    createSlot("right_mid", "Höger", 66, 50, 2),
    createSlot("low", "Låg", 50, 74, 3),
  ];
}

  if (type === "powerplay") {
    return [
      createSlot("net_front", "Framför mål", 50, 18, 0),
      createSlot("left_flank", "Vänster kant", 24, 34, 1),
      createSlot("right_flank", "Höger kant", 76, 34, 2),
      createSlot("bumper", "Bumper", 50, 48, 3),
      createSlot("point", "Point", 50, 75, 4),
    ];
  }

  return [
    createSlot("left_forward", "Vänster forward", 26, 30, 0),
    createSlot("center", "Center", 50, 40, 1),
    createSlot("right_forward", "Höger forward", 74, 30, 2),
    createSlot("left_defender", "Vänster back", 34, 68, 3),
    createSlot("right_defender", "Höger back", 66, 68, 4),
  ];
}
export function getFormationTypeFromStrengthState(
  strengthState: StrengthState | null
): FormationType {
  if (strengthState === "5v4" || strengthState === "6v5") {
    return "powerplay";
  }

  if (strengthState === "4v5") {
    return "boxplay";
  }

  return "standard";
}

function createSlot(
  roleKey: string,
  label: string,
  x: number,
  y: number,
  sortOrder: number
): FormationSlot {
  return {
    id: crypto.randomUUID(),
    roleKey,
    playerId: null,
    x,
    y,
    sortOrder,
  };
}