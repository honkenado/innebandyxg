import type { RefObject } from "react";
import type {
  CompactSituationType,
  DesktopShotDraft,
  Player,
  SituationEventRow,
  SituationTypeRow,
  TransitionChoiceState,
} from "@/app/matches/[id]/live/lib/live-types";
export type LiveStrengthState =
  | "even_strength"
  | "power_play"
  | "box_play"
  | "four_on_four";

export type LiveSharedViewProps = {
  matchId: string;
  teamName: string;
  awayName: string;
  homeXg: number;
  awayXg: number;
  homeState: LiveStrengthState;
awayState: LiveStrengthState;
  period: number;
  setPeriod: (period: number) => void;
  strengthUpdating: boolean;
  setEvenStrength: () => void;
  setIsEventLogOpen: (open: boolean) => void;
  deleteLatestEvent: () => void;
  eventsCount: number;
  deletingLatest: boolean;
  homeBaseTypes: CompactSituationType[];
  awayBaseTypes: CompactSituationType[];
  addSituation: (
    teamSide: "home" | "away",
    type: CompactSituationType | SituationTypeRow
  ) => void;
  savingKey: string | null;
  startShotOnlyFlow: (teamSide: "home" | "away", preset?: "goal") => void;
  truncateTeam: (name: string, max?: number) => string;
  livePanelClass: string;
  labelTextClass: string;
};

export type MobileLiveViewProps = LiveSharedViewProps & {
  latest: SituationEventRow | null;
  situationTypes: SituationTypeRow[];
  shortenLabel: (label: string) => string;
  resolveFourOnFour: (nextPowerPlaySide: "home" | "away") => void;
  activateFourOnFour: () => void;
  getSituationLabel: (
    key: string,
    types: Array<{ key: string; label: string }>
  ) => string;
  liveSoftPanelClass: string;
  mutedTextClass: string;
  errorMessage: string;
};

export type DesktopLiveViewProps = LiveSharedViewProps & {
  players: Player[];
  activeFormationPlayerIds: string[];
  transitionChoice: TransitionChoiceState;
  desktopDraft: DesktopShotDraft | null;
  getCurrentStrengthState: (
    teamSide: "home" | "away"
  ) => LiveStrengthState;
  setTransitionChoice: (value: TransitionChoiceState) => void;
  resolveFourOnFour: (nextPowerPlaySide: "home" | "away") => void;
  activateFourOnFour: () => void;
  openShotFlowFromTransition: (choice: NonNullable<TransitionChoiceState>) => void;
  setDesktopGoalDraftFromTransition: (
    choice: NonNullable<TransitionChoiceState>
  ) => void;
  setDesktopDraft: React.Dispatch<React.SetStateAction<DesktopShotDraft | null>>;
  zoneRef: RefObject<HTMLDivElement | null>;
  latest: SituationEventRow | null;
  situationTypes: SituationTypeRow[];
  savingDesktopShot: boolean;
  handleDesktopZoneClick: (clientX: number, clientY: number) => void;
  clearTransientUi: () => void;
  saveDesktopShot: () => void;
};