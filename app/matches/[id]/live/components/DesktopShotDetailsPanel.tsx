import type { Player, DesktopShotDraft, TransitionChoiceState } from "../lib/live-types";
import type { LiveStrengthState } from "@/features/matches/types/live-view.types";
import { formatStrengthState } from "@/features/matches/lib/strength-state";
const DESKTOP_SHOT_RESULTS = [
  { key: "saved", label: "Räddning" },
  { key: "missed", label: "Utanför" },
  { key: "blocked", label: "Blockat" },
  { key: "goal", label: "Mål" },
] as const;

type Props = {
  awayName: string;
  teamName: string;
  players: Player[];
  activeFormationPlayerIds: string[];
  transitionChoice: TransitionChoiceState;
  desktopDraft: DesktopShotDraft | null;
  getCurrentStrengthState: (
    teamSide: "home" | "away"
  ) => LiveStrengthState
  onCloseTransitionChoice: () => void;
  onOpenShotFromTransition: () => void;
  onDirectGoalFromTransition: () => void;
  onSetDesktopDraft: React.Dispatch<React.SetStateAction<DesktopShotDraft | null>>;
};

export default function DesktopShotDetailsPanel({
  awayName,
  teamName,
  players,
activeFormationPlayerIds,
transitionChoice,
  desktopDraft,
  getCurrentStrengthState,
  onCloseTransitionChoice,
  onOpenShotFromTransition,
  onDirectGoalFromTransition,
  onSetDesktopDraft,
}: Props) {
  const activeFormationPlayerIdSet = new Set(activeFormationPlayerIds);

const sortedPlayers = [...players].sort((a, b) => {
  const aIsActive = activeFormationPlayerIdSet.has(a.id);
  const bIsActive = activeFormationPlayerIdSet.has(b.id);

  if (aIsActive !== bIsActive) {
    return aIsActive ? -1 : 1;
  }

  const aNumber = a.jersey_number ?? 999;
  const bNumber = b.jersey_number ?? 999;

  if (aNumber !== bNumber) return aNumber - bNumber;

  return a.display_name.localeCompare(b.display_name, "sv");
});
  return (
    <section className="min-h-0 overflow-hidden rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,rgba(19,31,54,0.92)_0%,rgba(10,18,34,0.92)_100%)] p-5 shadow-[0_18px_60px_rgba(0,0,0,0.35)] backdrop-blur-xl">
      <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#dbe8ff]/42">
            Mittpanel
          </p>
          <h2 className="mt-1 text-lg font-semibold tracking-tight text-white">
            Skottdetaljer
          </h2>
        </div>

        {(transitionChoice || desktopDraft) && (
          <div className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-cyan-200">
            Aktiv
          </div>
        )}
      </div>

      {transitionChoice ? (
        <div className="mt-4 flex h-[calc(100%-4.5rem)] flex-col gap-4">
          <div className="rounded-[24px] border border-cyan-300/15 bg-[linear-gradient(180deg,rgba(0,194,255,0.12)_0%,rgba(255,255,255,0.03)_100%)] p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-cyan-200/75">
              Omställning loggad
            </p>
            <p className="mt-2 text-lg font-semibold text-white">
              {transitionChoice.teamSide === "away" ? awayName : teamName} –{" "}
              {transitionChoice.situationLabel}
            </p>
            <p className="mt-1 text-sm text-[#dbe8ff]/62">
              Generellt xG:{" "}
              <span className="font-semibold text-cyan-100">
                +{transitionChoice.xgValue.toFixed(2)}
              </span>
            </p>
          </div>

          <div className="grid gap-3">
            <button
              onClick={onCloseTransitionChoice}
              className="inline-flex min-h-[48px] items-center justify-center rounded-[22px] border border-white/10 bg-white/[0.04] px-4 py-3 text-sm font-medium text-white transition hover:border-white/20 hover:bg-white/[0.08]"
            >
              Inget skott
            </button>

            <button
              onClick={onOpenShotFromTransition}
              className="inline-flex min-h-[48px] items-center justify-center rounded-[22px] border border-cyan-300/35 bg-[linear-gradient(180deg,rgba(68,214,255,1)_0%,rgba(0,194,255,1)_100%)] px-4 py-3 text-sm font-semibold text-[#04111d] shadow-[0_0_28px_rgba(0,194,255,0.24)] transition hover:brightness-105"
            >
              Logga skott
            </button>

            <button
              onClick={onDirectGoalFromTransition}
              className="inline-flex min-h-[48px] items-center justify-center rounded-[22px] border border-lime-300/35 bg-[linear-gradient(180deg,rgba(210,255,86,1)_0%,rgba(183,255,0,1)_100%)] px-4 py-3 text-sm font-semibold text-[#101900] shadow-[0_0_28px_rgba(183,255,0,0.2)] transition hover:brightness-105"
            >
              Logga mål direkt
            </button>
          </div>

          <div className="rounded-[24px] border border-white/10 bg-black/20 p-5 text-sm leading-6 text-[#dbe8ff]/62">
            Välj <span className="font-semibold text-white">Inget skott</span> om
            omställningen bryts, till exempel av en dålig passning eller tappad
            boll. Välj annars{" "}
            <span className="font-semibold text-white">Logga skott</span>.
          </div>
        </div>
      ) : !desktopDraft ? (
        <div className="mt-4 rounded-[24px] border border-dashed border-white/10 bg-black/15 p-5 text-sm leading-6 text-[#dbe8ff]/58">
          Logga först en situation, eller använd PP-skott/PP-mål när ett lag är i
          power play.
        </div>
      ) : (
        <div className="mt-4 flex h-[calc(100%-4.5rem)] flex-col gap-4">
          <div className="rounded-[24px] border border-white/10 bg-black/20 p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#dbe8ff]/42">
              Aktiv post
            </p>
            <p className="mt-2 text-lg font-semibold text-white">
              {desktopDraft.teamSide === "away" ? awayName : teamName} –{" "}
              {desktopDraft.situationLabel}
            </p>
            <p className="mt-1 text-sm text-[#dbe8ff]/62">
              Aktiv styrka:{" "}
              <span className="font-medium text-white">
                {formatStrengthState(getCurrentStrengthState(desktopDraft.teamSide))}
              </span>
            </p>
          </div>

          <div>
            <label className="mb-2 block text-[13px] font-medium text-[#dbe8ff]/74">
              Resultat
            </label>
            <div className="grid grid-cols-2 gap-2">
              {DESKTOP_SHOT_RESULTS.map((item) => {
                const active = desktopDraft.shotResult === item.key;

                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() =>
                      onSetDesktopDraft((prev) =>
                        prev
                          ? {
                              ...prev,
                              shotResult: item.key,
                            }
                          : prev
                      )
                    }
                    className={`rounded-[20px] border px-3 py-3 text-sm font-medium transition ${
                      active
                        ? item.key === "goal"
                          ? "border-lime-300/35 bg-[linear-gradient(180deg,rgba(210,255,86,1)_0%,rgba(183,255,0,1)_100%)] text-[#101900] shadow-[0_0_24px_rgba(183,255,0,0.2)]"
                          : "border-cyan-300/35 bg-[linear-gradient(180deg,rgba(68,214,255,1)_0%,rgba(0,194,255,1)_100%)] text-[#04111d] shadow-[0_0_24px_rgba(0,194,255,0.22)]"
                        : "border-white/10 bg-white/[0.04] text-white hover:border-white/20 hover:bg-white/[0.08]"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="mb-2 block text-[13px] font-medium text-[#dbe8ff]/74">
              Skytt
            </label>
            <select
              value={desktopDraft.playerId}
              onChange={(e) =>
                onSetDesktopDraft((prev) =>
                  prev
                    ? {
                        ...prev,
                        playerId: e.target.value,
                      }
                    : prev
                )
              }
              className="w-full rounded-[20px] border border-white/10 bg-[linear-gradient(180deg,rgba(27,51,88,0.98)_0%,rgba(17,31,54,0.98)_100%)] px-3 py-3 text-white outline-none transition focus:border-cyan-300/40 focus:shadow-[0_0_0_1px_rgba(0,194,255,0.25)]"
            >
              <option value="">Ingen vald</option>
              {sortedPlayers.map((player) => (
                <option key={player.id} value={player.id}>
                  {player.jersey_number ? `${player.jersey_number} ` : ""}
                  {player.display_name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-[13px] font-medium text-[#dbe8ff]/74">
              Skottyp
            </label>
            <input
              value={desktopDraft.shotType}
              onChange={(e) =>
                onSetDesktopDraft((prev) =>
                  prev
                    ? {
                        ...prev,
                        shotType: e.target.value,
                      }
                    : prev
                )
              }
              className="w-full rounded-[20px] border border-white/10 bg-[linear-gradient(180deg,rgba(27,51,88,0.98)_0%,rgba(17,31,54,0.98)_100%)] px-3 py-3 text-white outline-none transition placeholder:text-[#dbe8ff]/32 focus:border-cyan-300/40 focus:shadow-[0_0_0_1px_rgba(0,194,255,0.25)]"
              placeholder="T.ex. direktskott"
            />
          </div>

          <div className="flex-1">
            <label className="mb-2 block text-[13px] font-medium text-[#dbe8ff]/74">
              Notering
            </label>
            <textarea
              value={desktopDraft.notes}
              onChange={(e) =>
                onSetDesktopDraft((prev) =>
                  prev
                    ? {
                        ...prev,
                        notes: e.target.value,
                      }
                    : prev
                )
              }
              className="min-h-[140px] w-full rounded-[20px] border border-white/10 bg-[linear-gradient(180deg,rgba(27,51,88,0.98)_0%,rgba(17,31,54,0.98)_100%)] px-3 py-3 text-white outline-none transition placeholder:text-[#dbe8ff]/32 focus:border-cyan-300/40 focus:shadow-[0_0_0_1px_rgba(0,194,255,0.25)]"
              placeholder="Valfritt"
            />
          </div>
        </div>
      )}
    </section>
  );
}