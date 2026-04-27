import type { ReactNode } from "react";
import ActionButton from "./ActionButton";
import MobileSituationRow from "./MobileSituationRow";
import PpActionCard from "./PpActionCard";
import { dedupeSituationRows } from "../lib/live-utils";
import type { CompactSituationType, SituationTypeRow } from "../lib/live-types";
import type { LiveStrengthState } from "@/features/matches/types/live-view.types";

type Props = {
  homeState: LiveStrengthState;
awayState: LiveStrengthState;
  homeTypes: CompactSituationType[];
  awayTypes: CompactSituationType[];
  addSituation: (
    teamSide: "home" | "away",
    type: SituationTypeRow | CompactSituationType
  ) => void;
  savingKey: string | null;
  startShotOnlyFlow: (teamSide: "home" | "away", preset?: "goal") => void;
};

export default function LiveMobileSituationList({
  homeState,
  awayState,
  homeTypes,
  awayTypes,
  addSituation,
  savingKey,
  startShotOnlyFlow,
}: Props) {
  if (homeState === "power_play" || awayState === "power_play") {
    const rows: ReactNode[] = [];

    if (homeState === "power_play") {
      rows.push(
        <PpActionCard
          key="home-pp-card"
          label="Hemma i PP"
          onShot={() => startShotOnlyFlow("home")}
          onGoal={() => startShotOnlyFlow("home", "goal")}
        />
      );
    }

    if (awayState === "power_play") {
      rows.push(
        <PpActionCard
          key="away-pp-card"
          label="Borta i PP"
          onShot={() => startShotOnlyFlow("away")}
          onGoal={() => startShotOnlyFlow("away", "goal")}
        />
      );
    }

    rows.push(
      ...dedupeSituationRows(homeTypes, awayTypes).map((row) => {
        const homeType = row.homeType;
        const awayType = row.awayType;

        return (
          <MobileSituationRow
            key={row.key}
            label={row.label}
            xg={row.xg}
            homeButton={
              homeType ? (
                <ActionButton
                  onClick={() => addSituation("home", homeType)}
                  disabled={!!savingKey}
                  accent="home"
                  loading={savingKey === `home-${homeType.key}`}
                />
              ) : null
            }
            awayButton={
              awayType ? (
                <ActionButton
                  onClick={() => addSituation("away", awayType)}
                  disabled={!!savingKey}
                  accent="away"
                  loading={savingKey === `away-${awayType.key}`}
                />
              ) : null
            }
          />
        );
      })
    );

    return <>{rows}</>;
  }

  return (
    <>
      {dedupeSituationRows(homeTypes, awayTypes).map((row) => {
        const homeType = row.homeType;
        const awayType = row.awayType;

        return (
          <MobileSituationRow
            key={row.key}
            label={row.label}
            xg={row.xg}
            homeButton={
              homeType ? (
                <ActionButton
                  onClick={() => addSituation("home", homeType)}
                  disabled={!!savingKey}
                  accent="home"
                  loading={savingKey === `home-${homeType.key}`}
                />
              ) : null
            }
            awayButton={
              awayType ? (
                <ActionButton
                  onClick={() => addSituation("away", awayType)}
                  disabled={!!savingKey}
                  accent="away"
                  loading={savingKey === `away-${awayType.key}`}
                />
              ) : null
            }
          />
        );
      })}
    </>
  );
}