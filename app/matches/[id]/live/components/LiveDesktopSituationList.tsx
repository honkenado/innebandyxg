import type { ReactNode } from "react";
import ActionButton from "./ActionButton";
import DesktopPpRow from "./DesktopPpRow";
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

export default function LiveDesktopSituationList({
  homeState,
  awayState,
  homeTypes,
  awayTypes,
  addSituation,
  savingKey,
  startShotOnlyFlow,
}: Props) {
  const rows: ReactNode[] = [];

  if (homeState === "power_play") {
    rows.push(
      <DesktopPpRow
        key="home-pp-shot"
        label="PP-skott"
        homeAction={
          <ActionButton
            onClick={() => startShotOnlyFlow("home")}
            disabled={false}
            accent="home"
            loading={false}
          />
        }
        awayAction={null}
      />
    );
    rows.push(
      <DesktopPpRow
        key="home-pp-goal"
        label="PP-mål"
        homeAction={
          <ActionButton
            onClick={() => startShotOnlyFlow("home", "goal")}
            disabled={false}
            accent="home"
            loading={false}
          />
        }
        awayAction={null}
      />
    );
  }

  if (awayState === "power_play") {
    rows.push(
      <DesktopPpRow
        key="away-pp-shot"
        label="PP-skott"
        homeAction={null}
        awayAction={
          <ActionButton
            onClick={() => startShotOnlyFlow("away")}
            disabled={false}
            accent="away"
            loading={false}
          />
        }
      />
    );
    rows.push(
      <DesktopPpRow
        key="away-pp-goal"
        label="PP-mål"
        homeAction={null}
        awayAction={
          <ActionButton
            onClick={() => startShotOnlyFlow("away", "goal")}
            disabled={false}
            accent="away"
            loading={false}
          />
        }
      />
    );
  }

  rows.push(
    ...dedupeSituationRows(homeTypes, awayTypes).map((row) => {
      const homeType = row.homeType;
      const awayType = row.awayType;

      return (
        <div
          key={row.key}
          className="grid grid-cols-[1fr_auto_auto] items-center gap-3 rounded-[22px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.05)_0%,rgba(255,255,255,0.03)_100%)] px-4 py-3 shadow-[0_10px_24px_rgba(0,0,0,0.18)]"
        >
          <div className="min-w-0">
            <div className="truncate text-base font-semibold text-white">
              {row.label}
            </div>
            <div className="text-sm text-[#dbe8ff]/45">
              {Number(row.xg).toFixed(2)}
            </div>
          </div>

          {homeType ? (
            <ActionButton
              onClick={() => addSituation("home", homeType)}
              disabled={!!savingKey}
              accent="home"
              loading={savingKey === `home-${homeType.key}`}
            />
          ) : (
            <div className="h-12 min-w-[76px]" />
          )}

          {awayType ? (
            <ActionButton
              onClick={() => addSituation("away", awayType)}
              disabled={!!savingKey}
              accent="away"
              loading={savingKey === `away-${awayType.key}`}
            />
          ) : (
            <div className="h-12 min-w-[76px]" />
          )}
        </div>
      );
    })
  );

  return <>{rows}</>;
}