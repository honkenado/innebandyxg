export type MatchData = {
  id: string;
  home_team: string;
  away_team: string;
  match_date?: string;
};

export type Player = {
  id: string;
  name: string;
  number?: number | null;
};

export type ShotDraft = {
  team: "home" | "away";
  shooter?: string;
  assist?: string;
  x: number;
  y: number;
  result?: "goal" | "saved" | "missed" | "blocked";
  zone?: string;
  strength_state?: string;
  period?: number;
};

export type ShotEventRow = {
  id: string;
  team: "home" | "away";
  xg: number;
  result: string;
  zone?: string | null;
  created_at: string;
};

export type SituationEventRow = {
  id: string;
  team: "home" | "away";
  type: string;
  created_at: string;
};

export type StrengthState =
  | "5v5"
  | "5v4"
  | "4v5"
  | "5v3"
  | "3v5"
  | "4v4";