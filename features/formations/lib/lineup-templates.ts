import type {
  FormationType,
  StrengthState,
} from "@/features/formations/types/formations";

export type LineupTemplate = {
  key: string;
  name: string;
  type: FormationType;
  strengthState: StrengthState | null;
};

export const LINEUP_TEMPLATES: LineupTemplate[] = [
  { key: "f1", name: "Femma 1", type: "standard", strengthState: "5v5" },
  { key: "f2", name: "Femma 2", type: "standard", strengthState: "5v5" },
  { key: "f3", name: "Femma 3", type: "standard", strengthState: "5v5" },

  { key: "pp1", name: "PP1", type: "powerplay", strengthState: "5v4" },
  { key: "pp2", name: "PP2", type: "powerplay", strengthState: "5v4" },

  { key: "bp1", name: "BP1", type: "boxplay", strengthState: "4v5" },
  { key: "bp2", name: "BP2", type: "boxplay", strengthState: "4v5" },

  { key: "44", name: "4v4", type: "custom", strengthState: null },
];