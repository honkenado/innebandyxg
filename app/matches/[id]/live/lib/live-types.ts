export type MatchData = {
  id: string;
  team_id: string;
  opponent_name: string;
  teams:
    | {
        name: string;
      }
    | {
        name: string;
      }[]
    | null;
};

export type SituationEventRow = {
  id: string;
  team_side: "home" | "away" | null;
  period: number;
  match_second: number;
  situation_type_key: string;
  xg_value: number;
  outcome: string | null;
  notes: string | null;
  created_at: string;
};

export type ShotEventRow = {
  id: string;
  team_side: "home" | "away" | null;
  period: number;
  match_second: number;
  situation_event_id: string | null;
  shot_result: "saved" | "missed" | "blocked" | "goal" | null;
  shot_type: string | null;
  notes: string | null;
  strength_state: "even_strength" | "power_play" | "box_play" | null;
  x: number | null;
  y: number | null;
  created_at: string;
};

export type SituationTypeRow = {
  key: string;
  label: string;
  xg_value: number;
};

export type CompactSituationType = SituationTypeRow & {
  shortLabel: string;
};

export type MatchStrengthStateRow = {
  id: string;
  match_id: string;
  team_side: "home" | "away";
  state_type: "even_strength" | "power_play" | "box_play";
  is_active: boolean;
  started_at_period: number;
  started_at_match_second: number;
};

export type PostSituationState = {
  situationId: string | null;
  teamSide: "home" | "away";
  situationLabel: string;
  xgValue: number;
  shotOnly?: boolean;
  resultPreset?: "goal";
} | null;

export type TransitionChoiceState = {
  situationId: string;
  teamSide: "home" | "away";
  situationLabel: string;
  xgValue: number;
} | null;

export type Player = {
  id: string;
  display_name: string;
  jersey_number: number | null;
};

export type DesktopShotDraft = {
  situationId: string | null;
  teamSide: "home" | "away";
  situationLabel: string;
  shotResult: "saved" | "missed" | "blocked" | "goal";
  playerId: string;
  shotType: string;
  notes: string;
  x: number | null;
  y: number | null;
  shotOnly: boolean;
};