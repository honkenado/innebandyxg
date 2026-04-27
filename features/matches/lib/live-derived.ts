import type {
  SituationEventRow,
} from "@/app/matches/[id]/live/lib/live-types";

export function getHomeXg(events: SituationEventRow[]) {
  return events
    .filter((event) => event.team_side === "home")
    .reduce((sum, event) => sum + Number(event.xg_value), 0);
}

export function getAwayXg(events: SituationEventRow[]) {
  return events
    .filter((event) => event.team_side === "away")
    .reduce((sum, event) => sum + Number(event.xg_value), 0);
}

export function getLatestSituationEvent(events: SituationEventRow[]) {
  return events[0] ?? null;
}
import type { MatchStrengthStateRow } from "@/app/matches/[id]/live/lib/live-types";

export function getCurrentStrengthStateForTeam(
  strengthStates: MatchStrengthStateRow[],
  teamSide: "home" | "away"
) {
  const found = strengthStates.find(
    (state) => state.team_side === teamSide && state.is_active
  );

  return found?.state_type ?? "even_strength";
}
import type { MatchData } from "@/app/matches/[id]/live/lib/live-types";

export function getLiveTeamName(match: MatchData | null) {
  if (!match) return "Hemma";

  const teams = match.teams;
  if (!teams) return "Hemma";
  if (Array.isArray(teams)) return teams[0]?.name ?? "Hemma";
  return teams.name;
}

export function getLiveAwayName(match: MatchData | null) {
  return match?.opponent_name ?? "Borta";
}
import { compactTypesForTeam } from "@/app/matches/[id]/live/lib/live-utils";
import type { SituationTypeRow } from "@/app/matches/[id]/live/lib/live-types";

export function getHomeBaseTypes(
  situationTypes: SituationTypeRow[],
  homeState: "even_strength" | "power_play" | "box_play"
) {
  return compactTypesForTeam("home", situationTypes, homeState);
}

export function getAwayBaseTypes(
  situationTypes: SituationTypeRow[],
  awayState: "even_strength" | "power_play" | "box_play"
) {
  return compactTypesForTeam("away", situationTypes, awayState);
}