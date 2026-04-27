export type FormationType = "standard" | "powerplay" | "boxplay" | "custom";

export type StrengthState = "5v5" | "5v4" | "4v5" | "6v5" | "empty_net";

export type FormationPlayer = {
  id: string;
  display_name: string;
  jersey_number: number | null;
  position: string | null;
  is_active: boolean;
};

export type FormationSlot = {
  id: string;
  roleKey: string;
  playerId: string | null;
  x: number;
  y: number;
  sortOrder: number;
};

export type SavedFormation = {
  id: string;
  teamId: string;
  name: string;
  description: string | null;
  type: FormationType;
  strengthState: StrengthState | null;
  sortOrder: number;
  slots: FormationSlot[];
};

export type FormationDraft = {
  id: string | null;
  teamId: string;
  name: string;
  description: string;
  type: FormationType;
  strengthState: StrengthState | null;
  sortOrder: number;
  slots: FormationSlot[];
};